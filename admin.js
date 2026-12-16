/* =========================================================
   Panel de administración del portfolio de Ignacio Caillon.
   Los permisos reales están en la base (supabase/schema.sql): este archivo
   solo muestra la interfaz. Aunque alguien lo modifique, no puede escribir sin ser admin.
   ========================================================= */
(() => {
  "use strict";

  const BUCKET = "project-media";
  const CV_BUCKET = "site-files";
  const DEFAULT_TAGS = ["Institucional", "Redes & Contenido", "Audiovisual", "Estrategia"]; // solo hasta ejecutar actualizacion-1.sql
  const MAX_TAGS = 3;
  const MAX_COVER = 3;
  const MAX_GALLERY = 30;
  const MAX_SOURCE_MB = 40;  // foto original, antes de achicarla
  const MAX_UPLOAD_MB = 10;  // tope de las carpetas de Supabase
  const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
  const SWATCHES = ["#111111", "#2e2e31", "#16335f", "#2c64b5", "#1b3a40", "#6fae7f", "#b8541f", "#dfeef5", "#f3f1ec"];
  const TEXT_FIELDS = ["title_es", "title_en", "kind_es", "kind_en", "role_es", "role_en", "summary_es", "summary_en",
    "description_es", "description_en", "year", "client", "external_url", "external_label_es", "external_label_en"];

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const svg = (d) => `<svg class="ico" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="${d}"/></svg>`;
  const ICON = { up: svg("M8 13V3M4 7l4-4 4 4"), down: svg("M8 3v10M4 9l4 4 4-4"), left: svg("M13 8H3M7 4 3 8l4 4"), right: svg("M3 8h10M9 4l4 4-4 4"), remove: svg("M4 4l8 8M12 4l-8 8"), grip: svg("M3 5.5h10M3 10.5h10") };

  // Error con un texto pensado para mostrar tal cual
  class UserError extends Error {}

  function explain(err) {
    if (err instanceof UserError) return err.message;
    const msg = String(err?.message || err || "");
    const code = String(err?.code || err?.statusCode || err?.status || "");
    const used = msg.match(/category_in_use: (.+)/);
    if (used) return `No se puede eliminar “${used[1]}” porque hay proyectos que la usan. Cambiales la categoría primero.`;
    if (/category_repeated|categories_name_key/.test(msg)) return "Hay dos categorías con el mismo nombre.";
    if (/category_missing/.test(msg)) return "Una de las categorías elegidas ya no existe. Recargá la página y elegila de nuevo.";
    if (/invalid login credentials/i.test(msg)) return "El email o la contraseña no son correctos.";
    if (/email not confirmed/i.test(msg)) return "Falta confirmar el email de esta cuenta en Supabase.";
    if (/rate limit|too many/i.test(msg) || code === "429") return "Hubo demasiados intentos seguidos. Esperá unos minutos y probá de nuevo.";
    if (/failed to fetch|networkerror|load failed|network request/i.test(msg)) return "No se pudo conectar. Revisá tu internet. Si anda bien, puede que el proyecto de Supabase esté en pausa: se reactiva desde supabase.com.";
    if (/jwt|session.*(missing|expired)/i.test(msg) || code === "401") return "La sesión venció. Volvé a ingresar.";
    if (/row-level security|permission denied/i.test(msg) || code === "42501" || code === "403") return "Esta cuenta no tiene permiso para hacer ese cambio.";
    if (/maximum allowed size|too large/i.test(msg) || code === "413") return `El archivo pesa demasiado (máximo ${MAX_UPLOAD_MB} MB).`;
    if (/should be different from the old/i.test(msg)) return "La contraseña nueva tiene que ser distinta de la anterior.";
    if (/password/i.test(msg) && /weak|characters|least/i.test(msg)) return "Esa contraseña es muy débil. Probá con una más larga.";
    if (code === "42P01" || code === "PGRST205" || code === "PGRST202") return "Falta crear o actualizar la base de datos: ejecutá los archivos de la carpeta supabase.";
    return `No se pudo completar. Detalle: ${msg || "error desconocido"}`;
  }

  const check = ({ data, error }) => { if (error) throw error; return data; };

  /* ---------- Pantallas y avisos ---------- */
  let noticeTimer;
  function notify(text, isError = false) {
    const el = $("#notice");
    clearTimeout(noticeTimer);
    el.textContent = text;
    el.classList.toggle("is-error", isError);
    el.hidden = !text;
    if (text && !isError) noticeTimer = setTimeout(() => { el.hidden = true; }, 6000);
  }

  const PAGES = ["list", "profile", "categories", "backup"];
  let view = "loading";
  function show(next) {
    view = next;
    $$("[data-view]").forEach((s) => { s.hidden = s.dataset.view !== view; });
    $("#logout").hidden = ![...PAGES, "form", "denied", "password"].includes(view);
    $("#tabs").hidden = !PAGES.includes(view);
    $$(".tab").forEach((b) => { if (b.dataset.go === view) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current"); });
  }

  // Confirmación: devuelve true solo si se toca el botón de aceptar
  const dlg = $("#confirm");
  let answer = null;
  function reply(value) {
    const resolve = answer;
    answer = null;
    if (dlg.open) dlg.close();
    if (resolve) resolve(value);
  }
  function ask({ title, text, yes }) {
    reply(false); // si había otra abierta, queda cancelada
    $("#confirm-title").textContent = title;
    $("#confirm-text").textContent = text;
    $("#confirm-yes").textContent = yes;
    dlg.showModal();
    $("#confirm-no").focus();
    return new Promise((resolve) => { answer = resolve; });
  }
  $("#confirm-yes").addEventListener("click", () => reply(true));
  $("#confirm-no").addEventListener("click", () => reply(false));
  dlg.addEventListener("close", () => { if (!dlg.open) reply(false); }); // tecla Escape o "atrás" en Android

  /* ---------- Conexión ---------- */
  const configured = typeof SUPABASE_URL === "string" && typeof SUPABASE_ANON_KEY === "string"
    && /^https:\/\/\S+$/.test(SUPABASE_URL) && SUPABASE_ANON_KEY.length > 20 && !/PEGAR/.test(SUPABASE_URL + SUPABASE_ANON_KEY);
  if (!configured) { show("setup"); return; }
  if (!window.supabase) {
    show("login");
    $("#login-form").hidden = true;
    notify("No se pudo cargar el panel. Revisá tu internet y recargá la página.", true);
    return;
  }

  // El mail de "olvidé mi contraseña" vuelve acá con estos datos en la dirección
  const hash = new URLSearchParams(location.hash.slice(1));
  let recovering = hash.get("type") === "recovery";
  if (hash.get("error")) {
    notify("El enlace venció o ya se usó. Pedí uno nuevo con “Olvidé mi contraseña”.", true);
    history.replaceState(null, "", location.pathname);
  }

  const db = window.supabase.createClient(SUPABASE_URL.replace(/\/+$/, ""), SUPABASE_ANON_KEY);
  const media = db.storage.from(BUCKET);
  let userId = null;
  let projects = [];
  let categories = [];
  let profile = null;
  let needsUpdate = false; // la base todavía no tiene las tablas de actualizacion-1.sql
  const drafts = { profile: null, categories: null }; // cambios sin guardar de cada sección: { dirty, saving, … }

  // Supabase pide no llamar a la base adentro de este aviso: por eso el setTimeout
  db.auth.onAuthStateChange((event, session) => {
    if (event === "PASSWORD_RECOVERY") recovering = true;
    setTimeout(() => enter(session), 0);
  });

  async function enter(session) {
    if (!session) {
      if (userId) closeForm({ silent: true });
      closePreview();
      userId = null; projects = []; profile = null; drafts.profile = drafts.categories = null;
      show("login");
      return;
    }
    if (recovering) { show("password"); return; }
    if (session.user.id === userId) return; // ya estaba adentro (pasa al volver a la pestaña)
    userId = session.user.id;
    show("loading");
    try {
      if (!check(await db.rpc("is_admin"))) {
        $("#denied-email").textContent = session.user.email;
        show("denied");
        return;
      }
      await Promise.all([loadList(), loadExtras()]);
      show("list");
    } catch (err) {
      userId = null;
      show("login");
      notify(explain(err), true);
    }
  }

  /* ---------- Ingreso ---------- */
  async function busy(btn, label, task) {
    const before = btn.textContent;
    btn.disabled = true;
    btn.textContent = label;
    try { return await task(); } finally { btn.disabled = false; btn.textContent = before; }
  }

  $("#login-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const email = $("#login-email").value.trim();
    const password = $("#login-password").value;
    const error = $("#login-error");
    error.textContent = "";
    if (!email || !password) { error.textContent = "Completá el email y la contraseña."; $(email ? "#login-password" : "#login-email").focus(); return; }
    notify("");
    busy($("button[type=submit]", e.target), "Ingresando…", async () => {
      try {
        check(await db.auth.signInWithPassword({ email, password }));
        $("#login-password").value = "";
      } catch (err) { error.textContent = explain(err); }
    });
  });

  $("#forgot").addEventListener("click", (e) => {
    const email = $("#login-email").value.trim();
    const error = $("#login-error");
    error.textContent = "";
    if (!email) { error.textContent = "Escribí tu email y volvé a tocar “Olvidé mi contraseña”."; $("#login-email").focus(); return; }
    busy(e.currentTarget, "Enviando…", async () => {
      try {
        check(await db.auth.resetPasswordForEmail(email, { redirectTo: new URL("./admin.html", location.href).href.split("#")[0] }));
        notify("Si ese email tiene una cuenta, te va a llegar un enlace para elegir una contraseña nueva.");
      } catch (err) { error.textContent = explain(err); }
    });
  });

  $("#password-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const password = $("#new-password").value;
    const error = $("#password-error");
    error.textContent = "";
    if (password.length < 10) { error.textContent = "Tiene que tener al menos 10 caracteres."; $("#new-password").focus(); return; }
    busy($("button", e.target), "Guardando…", async () => {
      try {
        check(await db.auth.updateUser({ password }));
        $("#new-password").value = "";
        recovering = false;
        notify("Contraseña actualizada.");
        enter((await db.auth.getSession()).data.session);
      } catch (err) { error.textContent = explain(err); }
    });
  });

  $("#logout").addEventListener("click", async () => {
    if (!(await canLeave())) return;
    recovering = false;
    const { error } = await db.auth.signOut({ scope: "local" });
    if (error) notify(explain(error), true);
    else notify("Cerraste la sesión.");
  });

  /* ---------- Secciones ---------- */
  async function loadExtras() {
    const [c, p] = await Promise.all([
      db.from("categories").select("id,name_es,name_en").order("display_order"),
      db.from("site_profile").select("data").maybeSingle()
    ]);
    needsUpdate = [c, p].some((r) => ["42P01", "PGRST205"].includes(r.error?.code));
    if (!needsUpdate) { check(c); check(p); needsUpdate = !p.data; }
    categories = c.data?.length ? c.data : DEFAULT_TAGS.map((name) => ({ id: name, name_es: name, name_en: null }));
    profile = p.data?.data || null;
  }

  $("#tabs").addEventListener("click", async (e) => {
    const go = e.target.closest("[data-go]")?.dataset.go;
    if (!go || go === view || !(await canLeave())) return;
    if (needsUpdate && (go === "profile" || go === "categories")) {
      notify("Para usar esta sección falta actualizar la base: ejecutá supabase/actualizacion-1.sql en Supabase.", true);
      return;
    }
    notify("");
    if (go === "profile") openProfile();
    if (go === "categories") openCategories();
    show(go);
    scrollTo({ top: 0, behavior: "instant" });
  });

  // Índice al costado de los formularios largos (en pantallas anchas)
  $$("[data-index]").forEach((nav) => {
    const blocks = $$(".block", document.getElementById(nav.dataset.index));
    nav.innerHTML = blocks.map((b, i) => `<button type="button" class="index__btn" data-i="${i}">${$("legend", b).innerHTML}</button>`).join("");
    const btns = $$("button", nav);
    const mark = (i) => btns.forEach((b, k) => { if (k === i) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current"); });
    nav.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (b) blocks[b.dataset.i].scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    });
    const io = new IntersectionObserver((list) => list.forEach((x) => { if (x.isIntersecting) mark(blocks.indexOf(x.target)); }), { rootMargin: "-18% 0px -72% 0px" });
    blocks.forEach((b) => io.observe(b));
    mark(0);
  });

  /* ---------- Listado ---------- */
  async function loadList() {
    projects = check(await db.from("projects").select("*").order("display_order").order("created_at", { ascending: false }));
    renderList();
  }

  const coverUrls = (p) => [p.cover_url, ...(p.cover_extra_urls || [])].filter(Boolean);
  const boardHTML = (urls, color) => `<div class="board board--${urls.length}" style="--board-bg: ${/^#[0-9a-f]{6}$/i.test(color) ? color : "#2e2e31"}">${urls.map((u) => `<img src="${esc(u)}" alt="">`).join("")}</div>`;

  function renderList() {
    endDrag(false); // si la lista se redibuja a mitad de un arrastre, se suelta
    $("#list-count").textContent = `(${String(projects.length).padStart(2, "0")})`;
    $("#rows").innerHTML = projects.length ? projects.map((p, i) => `
      <li class="item${p.is_visible ? "" : " is-hidden"}" data-id="${esc(p.id)}">
        <span class="item__grip" data-grip aria-hidden="true" title="Arrastrá para cambiar el orden">${ICON.grip}</span>
        <span class="item__num">${String(i + 1).padStart(2, "0")}</span>
        <div class="card__media item__thumb">${boardHTML(coverUrls(p), p.bg_color)}</div>
        <div class="item__text">
          <h2 class="item__title">${esc(p.title_es)}</h2>
          <div class="item__meta">
            ${p.is_visible ? "" : `<span class="state">Oculto</span>`}
            <span class="item__tags">${esc(p.tags.join(", "))}</span>
          </div>
        </div>
        <div class="item__actions">
          <button type="button" class="btn btn--dark btn--sm" data-act="edit" aria-label="Editar ${esc(p.title_es)}">Editar</button>
          <button type="button" class="quiet-btn" data-act="toggle" aria-label="${p.is_visible ? "Ocultar" : "Publicar"} ${esc(p.title_es)}">${p.is_visible ? "Ocultar" : "Publicar"}</button>
          <button type="button" class="quiet-btn quiet-btn--danger" data-act="delete" aria-label="Eliminar ${esc(p.title_es)}">Eliminar</button>
        </div>
        <div class="item__order">
          <button type="button" class="quiet-btn" data-act="up" aria-label="Subir ${esc(p.title_es)}" ${i === 0 ? "disabled" : ""}>${ICON.up}</button>
          <button type="button" class="quiet-btn" data-act="down" aria-label="Bajar ${esc(p.title_es)}" ${i === projects.length - 1 ? "disabled" : ""}>${ICON.down}</button>
        </div>
      </li>`).join("") : `<li class="empty"><strong>Todavía no hay proyectos.</strong><span class="hint">Creá el primero con “Nuevo proyecto”. Para traer los 10 de la web, ejecutá seed.sql en Supabase.</span></li>`;
  }

  function focusAction(id, ...acts) {
    for (const act of acts) {
      const b = $(`.item[data-id="${CSS.escape(id)}"] [data-act="${act}"]`);
      if (b && !b.disabled) { b.focus(); return; }
    }
  }

  $("#rows").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-act]");
    if (!btn) return;
    const id = btn.closest(".item").dataset.id;
    const p = projects.find((x) => x.id === id);
    ({ up: () => move(id, -1), down: () => move(id, 1), edit: () => openForm(p), toggle: () => toggle(p, btn), delete: () => remove(p) })[btn.dataset.act]();
  });

  // Orden: se ve al instante y se guarda junto, un momento después del último toque
  let orderTimer = null;
  let orderSaving = Promise.resolve();
  function move(id, dir) {
    const from = projects.findIndex((p) => p.id === id);
    if (from < 0 || !moveTo(from, from + dir)) return;
    focusAction(id, dir < 0 ? "up" : "down", dir < 0 ? "down" : "up");
  }
  function moveTo(from, to) {
    if (from === to || to < 0 || to >= projects.length) return false;
    projects.splice(to, 0, projects.splice(from, 1)[0]);
    renderList();
    notify(`“${projects[to].title_es}” pasó al lugar ${to + 1}. Guardando el orden…`);
    clearTimeout(orderTimer);
    orderTimer = setTimeout(flushOrder, 600);
    return true;
  }

  /* Arrastrar para ordenar. Funciona igual con mouse y con el dedo, desde la manija de la izquierda.
     Las flechas hacen lo mismo para quien usa teclado o lector de pantalla. */
  let drag = null;
  const rowsEl = $("#rows");
  rowsEl.addEventListener("pointerdown", (e) => {
    if (drag || e.button !== 0 || !e.target.closest("[data-grip]")) return;
    const el = e.target.closest(".item");
    const els = $$(".item", rowsEl);
    if (els.length < 2) return;
    e.preventDefault();
    // Posiciones al empezar, medidas sobre la página para que sigan valiendo al desplazarse
    const boxes = els.map((x) => { const r = x.getBoundingClientRect(); return { top: r.top + scrollY, height: r.height }; });
    const from = els.indexOf(el);
    drag = { el, els, boxes, from, to: from, id: e.pointerId, y: e.clientY, startY: e.clientY + scrollY, raf: 0 };
    el.setPointerCapture(e.pointerId);
    el.classList.add("is-dragging");
    rowsEl.classList.add("is-sorting");
    drag.raf = requestAnimationFrame(edgeScroll);
  });
  function placeDrag() {
    const { el, els, boxes, from } = drag;
    const last = boxes[boxes.length - 1];
    const own = boxes[from];
    // No se sale de la lista
    const dy = Math.max(boxes[0].top - own.top, Math.min(last.top + last.height - own.height - own.top, drag.y + scrollY - drag.startY));
    el.style.transform = `translateY(${dy}px)`;
    let to = from;
    boxes.forEach((b, i) => {
      const middle = b.top + b.height / 2;
      if (i < from && own.top + dy < middle) to = Math.min(to, i);
      if (i > from && own.top + own.height + dy > middle) to = Math.max(to, i);
    });
    if (to === drag.to) return;
    drag.to = to;
    els.forEach((x, i) => {
      if (i === from) return;
      const shift = i > from && i <= to ? -own.height : i < from && i >= to ? own.height : 0;
      x.style.transform = shift ? `translateY(${shift}px)` : "";
    });
  }
  // Cerca del borde de la pantalla, la lista se desplaza sola
  function edgeScroll() {
    if (!drag) return;
    const zone = 90;
    const speed = drag.y < zone + 60 ? (drag.y - zone - 60) / 8 : drag.y > innerHeight - zone ? (drag.y - innerHeight + zone) / 8 : 0;
    if (speed && drag.moved) { scrollBy({ top: Math.max(-16, Math.min(16, speed)), behavior: "instant" }); placeDrag(); }
    drag.raf = requestAnimationFrame(edgeScroll);
  }
  rowsEl.addEventListener("pointermove", (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    drag.y = e.clientY;
    drag.moved = true;
    placeDrag();
  });
  function endDrag(commit) {
    if (!drag) return;
    const { el, els, from, to, raf } = drag;
    cancelAnimationFrame(raf);
    drag = null;
    rowsEl.classList.remove("is-sorting");
    el.classList.remove("is-dragging");
    els.forEach((x) => { x.style.transform = ""; });
    if (commit) moveTo(from, to);
  }
  rowsEl.addEventListener("pointerup", (e) => { if (drag?.id === e.pointerId) endDrag(true); });
  rowsEl.addEventListener("pointercancel", (e) => { if (drag?.id === e.pointerId) endDrag(false); });
  addEventListener("keydown", (e) => { if (e.key === "Escape") endDrag(false); });
  function flushOrder() {
    if (!orderTimer) return orderSaving;
    clearTimeout(orderTimer);
    orderTimer = null;
    const ids = projects.map((p) => p.id);
    orderSaving = orderSaving.then(async () => {
      try {
        const changed = check(await db.rpc("reorder_projects", { ids }));
        if (changed !== ids.length) throw new UserError("El listado cambió en otra pestaña. Lo actualicé: revisá el orden.");
        projects.forEach((p) => { const i = ids.indexOf(p.id); if (i >= 0) p.display_order = i + 1; });
        if (!orderTimer) notify("Orden guardado.");
      } catch (err) {
        notify(err instanceof UserError ? err.message : `No se guardó el orden. ${explain(err)}`, true);
        if (err instanceof UserError) { await loadList().catch(() => {}); return; }
        // Vuelve a mostrar el último orden guardado
        projects.sort((a, b) => a.display_order - b.display_order || (a.created_at < b.created_at ? 1 : -1));
        renderList();
      }
    });
    return orderSaving;
  }

  async function toggle(p, btn) {
    if (!p.is_visible && !p.cover_url) { notify(`“${p.title_es}” no tiene portada. Agregale una para poder publicarlo.`, true); return; }
    btn.disabled = true;
    try {
      const row = check(await db.from("projects").update({ is_visible: !p.is_visible }).eq("id", p.id).select().single());
      projects = projects.map((x) => (x.id === row.id ? row : x));
      notify(row.is_visible ? `“${p.title_es}” ya se ve en la web.` : `“${p.title_es}” quedó oculto. No se ve en la web.`);
    } catch (err) { notify(explain(err), true); }
    renderList();
    focusAction(p.id, "toggle");
  }

  async function remove(p) {
    const ok = await ask({
      title: `Eliminar “${p.title_es}”`,
      text: "Se borran el proyecto y las imágenes que subiste para él. No se puede deshacer. Si solo querés que no se vea en la web, usá “Ocultar”.",
      yes: "Eliminar"
    });
    if (!ok) return;
    try {
      await flushOrder();
      const gone = check(await db.from("projects").delete().eq("id", p.id).select("id"));
      if (!gone.length) throw new UserError("No se pudo eliminar: el proyecto ya no existe o tu cuenta no tiene permiso.");
      projects = projects.filter((x) => x.id !== p.id);
      renderList();
      notify(`Eliminaste “${p.title_es}”.`);
      $("#new-project").focus();
      await removeFiles(unusedUrls(allUrls(p)));
    } catch (err) { notify(explain(err), true); }
  }

  /* ---------- Archivos en Supabase ---------- */
  const allUrls = (p) => [...coverUrls(p), ...(p.gallery_urls || [])];
  const unusedUrls = (urls) => { const used = new Set(projects.flatMap(allUrls)); return [...new Set(urls)].filter((u) => !used.has(u)); };
  // Solo los archivos de nuestro bucket: los de assets/ son parte de la web y no se tocan
  function pathOf(url, bucket = BUCKET) {
    const mark = `/storage/v1/object/public/${bucket}/`;
    const i = url.indexOf(mark);
    return i > 0 && url.startsWith(SUPABASE_URL.replace(/\/+$/, "")) ? decodeURIComponent(url.slice(i + mark.length)) : null;
  }
  async function removeFiles(urls) {
    const paths = urls.map(pathOf).filter(Boolean);
    if (!paths.length) return;
    const { error } = await media.remove(paths);
    if (error) console.warn("Quedaron imágenes sin usar en Supabase:", paths, error);
  }

  /* Achica las fotos antes de subirlas: una foto de celular de 8 MB queda en unos cientos de KB.
     Con transparencia (logos) queda en PNG: la web usa esa extensión para mostrarlos sin recortar. */
  async function prepare(file) {
    if (!IMAGE_TYPES.includes(file.type)) throw new UserError(`“${file.name}” no se puede usar. Tiene que ser JPG, PNG o WebP.`);
    if (file.size > MAX_SOURCE_MB * 1048576) throw new UserError(`“${file.name}” pesa más de ${MAX_SOURCE_MB} MB.`);
    let blob = file;
    if (file.type !== "image/gif") {
      let bmp;
      try { bmp = await createImageBitmap(file); } catch (_) { throw new UserError(`“${file.name}” está dañada o no es una imagen.`); }
      const alpha = file.type !== "image/jpeg" && hasAlpha(bmp);
      const scale = Math.min(1, (alpha ? 1400 : 2000) / Math.max(bmp.width, bmp.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(bmp.width * scale));
      canvas.height = Math.max(1, Math.round(bmp.height * scale));
      const ctx = canvas.getContext("2d");
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(bmp, 0, 0, canvas.width, canvas.height);
      bmp.close();
      const encode = (type) => new Promise((r) => canvas.toBlob(r, type, 0.86));
      let out = await encode(alpha ? "image/png" : "image/webp");
      if (!alpha && out?.type !== "image/webp") out = await encode("image/jpeg"); // Safari no genera WebP
      if (!out) throw new UserError(`No se pudo procesar “${file.name}”.`);
      // Si ya era liviana y con el formato correcto, queda la original
      const sameFormat = alpha ? file.type === "image/png" : file.type !== "image/png";
      blob = scale === 1 && sameFormat && file.size <= out.size ? file : out;
    }
    if (blob.size > MAX_UPLOAD_MB * 1048576) throw new UserError(`“${file.name}” sigue pesando más de ${MAX_UPLOAD_MB} MB. Probá con una versión más liviana.`);
    return blob;
  }
  function hasAlpha(bmp) {
    const c = document.createElement("canvas");
    c.width = c.height = 64;
    const ctx = c.getContext("2d", { willReadFrequently: true });
    ctx.drawImage(bmp, 0, 0, 64, 64);
    const d = ctx.getImageData(0, 0, 64, 64).data;
    for (let i = 3; i < d.length; i += 4) if (d[i] < 250) return true;
    return false;
  }

  /* ---------- Formulario ---------- */
  // form.cover y form.gallery guardan imágenes: { url } si ya está subida, { blob, preview, name } si todavía no
  let form = null;
  const pform = $("#project-form");
  const src = (img) => img.preview || img.url;

  const renderTagChecks = () => { $("#tags").innerHTML = categories.map(({ name_es: name }) => `<label class="check"><input type="checkbox" name="tags" value="${esc(name)}"><span>${esc(name)}</span></label>`).join(""); };
  $("#swatches").innerHTML = SWATCHES.map((c) => `<button type="button" class="swatch" data-color="${c}" style="background: ${c}" aria-label="Usar ${c}"></button>`).join("");

  function openForm(p) {
    flushOrder();
    notify("");
    const byUrl = new Map(); // la misma imagen en portada y galería es un solo objeto
    const item = (url) => { if (!byUrl.has(url)) byUrl.set(url, { url }); return byUrl.get(url); };
    form = {
      id: p ? p.id : crypto.randomUUID(), isNew: !p, original: p || null, dirty: false, saving: false,
      cover: p ? coverUrls(p).map(item) : [], gallery: p ? (p.gallery_urls || []).map(item) : [],
      tags: p ? [...p.tags] : [], uploaded: []
    };
    renderTagChecks();
    pform.reset();
    TEXT_FIELDS.forEach((k) => { pform.elements[k].value = p?.[k] ?? ""; });
    $("#bg_color").value = p?.bg_color || "#2e2e31";
    $("#is_visible").checked = p ? p.is_visible : true;
    clearErrors();
    setStatus("");
    $("#form-title").textContent = p ? p.title_es : "Nuevo proyecto";
    syncTags(); syncVisible(); renderImages();
    show("form");
    history.pushState({ form: true }, "");
    scrollTo({ top: 0, behavior: "instant" });
    $("#main").focus({ preventScroll: true });
  }

  function closeForm({ silent = false } = {}) {
    if (!form) return;
    const { id, isNew } = form;
    removeFiles(form.uploaded); // subidas que no se llegaron a guardar
    [...form.cover, ...form.gallery].forEach((img) => { if (img.preview) URL.revokeObjectURL(img.preview); });
    form = null;
    if (history.state?.form) history.replaceState(null, "");
    if (silent) return;
    show("list");
    if (isNew && !projects.some((p) => p.id === id)) $("#new-project").focus();
    else focusAction(id, "edit");
  }

  async function canLeave() {
    const current = form || drafts[view];
    if (!form) await flushOrder();
    if (!current) return true;
    if (current.saving) return false;
    if (!current.dirty) return true;
    const ok = await ask({ title: "Hay cambios sin guardar", text: "Si salís ahora, se pierden.", yes: "Salir sin guardar" });
    if (ok) current.dirty = false;
    return ok;
  }
  const leaveForm = async () => { if (await canLeave()) closeForm(); };

  $("#new-project").addEventListener("click", () => openForm(null));
  $("#form-back").addEventListener("click", leaveForm);
  $("#form-cancel").addEventListener("click", leaveForm);
  // Botón "atrás" del navegador: vuelve al listado, avisando si hay cambios
  addEventListener("popstate", () => {
    if (!form) return;
    if (!form.dirty && !form.saving) { closeForm(); return; }
    history.pushState({ form: true }, "");
    if (!$("#confirm").open) leaveForm();
  });
  addEventListener("beforeunload", (e) => { if (form?.dirty || drafts.profile?.dirty || drafts.categories?.dirty || orderTimer) e.preventDefault(); });

  const touch = () => { if (form) { form.dirty = true; if ($("#save-status").classList.contains("is-error")) setStatus(""); } };
  pform.addEventListener("input", (e) => {
    if (!form || e.target.type === "file") return;
    touch();
    const name = e.target.name;
    if (name === "tags") {
      // Se guardan en el orden en que se eligen: la primera es la principal
      if (e.target.checked) form.tags.push(e.target.value);
      else form.tags = form.tags.filter((x) => x !== e.target.value);
      syncTags(); fieldError("tags", "");
    }
    if (name === "bg_color") renderPreview();
    if (name === "is_visible") syncVisible();
    if (name === "title_es") fieldError("title", "");
    if (name === "external_url") fieldError("link", "");
  });
  function syncTags() {
    $$("input[name=tags]").forEach((c) => { c.checked = form.tags.includes(c.value); c.disabled = !c.checked && form.tags.length >= MAX_TAGS; });
  }
  const syncVisible = () => { $("#visible-label").textContent = $("#is_visible").checked ? "Publicado" : "Borrador oculto"; };
  $("#swatches").addEventListener("click", (e) => {
    const b = e.target.closest(".swatch");
    if (!b) return;
    $("#bg_color").value = b.dataset.color;
    touch(); renderPreview();
  });

  /* Imágenes del formulario */
  function renderPreview() {
    const color = $("#bg_color").value;
    $("#cover-preview").innerHTML = boardHTML(form.cover.map(src), color);
    $$(".swatch").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.color === color.toLowerCase())));
  }
  function renderImages() {
    renderPreview();
    ["cover", "gallery"].forEach((key) => {
      const list = form[key];
      $(`#${key}-list`).innerHTML = list.map((img, i) => {
        const n = `imagen ${i + 1}`;
        return `
        <li class="thumb-item" data-list="${key}" data-i="${i}">
          <div class="thumb-item__img"><img src="${esc(src(img))}" alt="${key === "cover" ? "Portada" : "Galería"}, ${n}" loading="lazy"></div>
          <div class="thumb-item__btns">
            <button type="button" class="icon-btn" data-img="-1" aria-label="Mover antes la ${n}" ${i === 0 ? "disabled" : ""}>${ICON.left}</button>
            <button type="button" class="icon-btn" data-img="1" aria-label="Mover después la ${n}" ${i === list.length - 1 ? "disabled" : ""}>${ICON.right}</button>
            <button type="button" class="icon-btn" data-img="remove" aria-label="Quitar la ${n}">${ICON.remove}</button>
          </div>
          ${key === "gallery" && !form.cover.includes(img) && form.cover.length < MAX_COVER ? `<button type="button" class="text-btn" data-img="cover">Usar en portada</button>` : ""}
        </li>`;
      }).join("");
    });
  }
  pform.addEventListener("click", (e) => {
    const b = e.target.closest("[data-img]");
    if (!b || form.saving) return;
    const li = b.closest(".thumb-item");
    const key = li.dataset.list;
    const i = Number(li.dataset.i);
    const list = form[key];
    const act = b.dataset.img;
    let focusAt = i;
    if (act === "remove") { list.splice(i, 1); focusAt = Math.min(i, list.length - 1); }
    else if (act === "cover") { form.cover.push(list[i]); fieldError("cover", ""); }
    else { focusAt = i + Number(act); list.splice(focusAt, 0, list.splice(i, 1)[0]); }
    touch(); renderImages();
    const next = $(`.thumb-item[data-list="${key}"][data-i="${focusAt}"]`);
    const target = next && ([$(`[data-img="${act}"]:not(:disabled)`, next), ...$$("button:not(:disabled)", next)].find(Boolean));
    (target || $(`#${key}-input`)).focus();
  });

  async function addFiles(key, files) {
    if (!form || !files.length) return;
    const current = form;
    const max = key === "cover" ? MAX_COVER : MAX_GALLERY;
    const problems = [];
    fieldError(key, "");
    setStatus("Preparando imágenes…");
    for (const file of files) {
      if (current[key].length >= max) { problems.push(key === "cover" ? "La portada lleva hasta 3 imágenes: las demás no se agregaron." : `La galería lleva hasta ${max} imágenes.`); break; }
      try {
        const blob = await prepare(file);
        if (form !== current) return; // cerró el formulario mientras tanto
        current[key].push({ blob, name: file.name, preview: URL.createObjectURL(blob) });
        touch(); renderImages();
      } catch (err) { problems.push(explain(err)); }
    }
    if (form !== current) return;
    setStatus("");
    fieldError(key, problems.join(" "));
  }
  ["cover", "gallery"].forEach((key) => {
    const input = $(`#${key}-input`);
    const drop = $(`label[for="${key}-input"]`);
    input.addEventListener("change", () => { const files = [...input.files]; input.value = ""; addFiles(key, files); });
    ["dragover", "dragenter"].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.add("is-over"); }));
    ["dragleave", "drop"].forEach((ev) => drop.addEventListener(ev, () => drop.classList.remove("is-over")));
    drop.addEventListener("drop", (e) => { e.preventDefault(); addFiles(key, [...e.dataTransfer.files]); });
  });

  // Vista previa con lo que hay en el formulario, sin guardar nada
  $("#form-preview").addEventListener("click", () => {
    if (!form || form.saving) return;
    const { data, errors } = readForm();
    if (errors.some(([name]) => name === "link")) data.external_url = null;
    const covers = form.cover.map(src);
    const row = { ...data, id: form.id, title_es: data.title_es || "Sin título", cover_url: covers[0] || null, cover_extra_urls: covers.slice(1), gallery_urls: form.gallery.map(src) };
    const list = projects.filter((p) => p.is_visible || p.id === form.id).map((p) => (p.id === form.id ? row : p));
    if (form.isNew) list.unshift(row);
    openPreview({ projects: list, categories, profile, open: form.id });
  });

  /* Errores y guardado */
  const FIELD = { title: "#title_es", link: "#external_url", tags: "#tags input", cover: "#cover-input", gallery: "#gallery-input" };
  function fieldError(name, text) {
    $(`#${name}-error`).textContent = text;
    const el = $(FIELD[name]);
    if (text) el.setAttribute("aria-invalid", "true"); else el.removeAttribute("aria-invalid");
  }
  const clearErrors = () => Object.keys(FIELD).forEach((k) => fieldError(k, ""));
  function setStatus(text, isError = false) {
    const el = $("#save-status");
    el.textContent = text;
    el.classList.toggle("is-error", isError);
  }

  function readForm() {
    const data = {};
    TEXT_FIELDS.forEach((k) => { data[k] = pform.elements[k].value.trim() || null; });
    data.tags = form.tags;
    data.bg_color = $("#bg_color").value;
    data.is_visible = $("#is_visible").checked;
    const errors = [];
    if (data.external_url) {
      if (!/^[a-z][a-z0-9+.-]*:/i.test(data.external_url)) data.external_url = `https://${data.external_url}`;
      let ok = false;
      try { const u = new URL(data.external_url); ok = /^https?:$/.test(u.protocol) && u.hostname.includes("."); } catch (_) { /* no es un link */ }
      if (!ok) errors.push(["link", "Ese link no es válido. Ejemplo: https://ejemplo.com"]);
    }
    if (data.is_visible && !form.cover.length) errors.push(["cover", "Para publicarlo hace falta al menos una imagen de portada. Si todavía no la tenés, guardalo como borrador."]);
    if (!data.title_es) errors.push(["title", "Falta el título en español."]);
    if (!data.tags.length) errors.push(["tags", "Elegí al menos una categoría."]);
    return { data, errors };
  }

  async function uploadPending() {
    const pending = [...new Set([...form.cover, ...form.gallery])].filter((img) => !img.url);
    for (const [i, img] of pending.entries()) {
      setStatus(`Subiendo imagen ${i + 1} de ${pending.length}…`);
      const ext = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/gif": "gif" }[img.blob.type];
      const path = `${form.id}/${crypto.randomUUID()}.${ext}`;
      const { error } = await media.upload(path, img.blob, { contentType: img.blob.type, cacheControl: "31536000" });
      if (error) throw new UserError(`No se pudo subir “${img.name}”. ${explain(error)} Lo demás sigue acá: tocá Guardar para reintentar.`);
      img.url = media.getPublicUrl(path).data.publicUrl; // si falla otra, esta ya no se vuelve a subir
      form.uploaded.push(img.url);
    }
  }

  pform.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!form || form.saving) return;
    clearErrors();
    const { data, errors } = readForm();
    if (errors.length) {
      errors.forEach(([name, text]) => fieldError(name, text));
      setStatus(errors.length === 1 ? errors[0][1] : "Faltan completar algunos datos.", true);
      const order = ["cover", "title", "tags", "link"];
      const first = order.find((n) => errors.some(([x]) => x === n));
      $(FIELD[first]).focus({ preventScroll: true });
      $(`#${first}-error`).scrollIntoView({ block: "center" });
      return;
    }
    const save = $("#form-save");
    const lock = (on) => { form.saving = on; save.disabled = on; $("#form-cancel").disabled = on; $("#form-back").disabled = on; $$("fieldset", pform).forEach((f) => { f.disabled = on; }); $("#is_visible").disabled = on; };
    lock(true);
    try {
      await flushOrder();
      await uploadPending();
      setStatus("Guardando…");
      const urls = form.cover.map((img) => img.url);
      data.cover_url = urls[0] || null;
      data.cover_extra_urls = urls.slice(1);
      data.gallery_urls = form.gallery.map((img) => img.url);
      let row;
      if (form.isNew) {
        // Los nuevos entran primeros; después se acomodan con las flechas
        const order = projects.length ? Math.min(...projects.map((p) => p.display_order)) - 1 : 1;
        row = check(await db.from("projects").insert({ ...data, id: form.id, display_order: order }).select().single());
        projects.unshift(row);
      } else {
        row = check(await db.from("projects").update(data).eq("id", form.id).select().single());
        projects = projects.map((p) => (p.id === row.id ? row : p));
      }
      // Limpieza: lo que se reemplazó y lo que se subió pero después se quitó
      const leftovers = unusedUrls([...(form.original ? allUrls(form.original) : []), ...form.uploaded]);
      form.uploaded = [];
      form.dirty = false;
      lock(false);
      removeFiles(leftovers);
      setStatus("");
      renderList();
      closeForm();
      notify(row.is_visible ? `“${row.title_es}” está guardado y publicado en la web.` : `“${row.title_es}” quedó guardado como borrador. No se ve en la web.`);
      scrollTo({ top: 0, behavior: "instant" });
    } catch (err) {
      if (!form) return; // la sesión venció y se cerró el formulario
      lock(false);
      setStatus(err?.code === "PGRST116" ? "Este proyecto ya no existe: puede que lo hayas eliminado en otra pestaña." : explain(err), true);
      $("#form-save").focus();
    }
  });

  /* ---------- Vista previa ----------
     Abre la web de verdad adentro de un recuadro y le pasa los datos sin guardar (showPreview, en script.js). */
  const previewDlg = $("#preview");
  const stage = $("#preview-stage");
  let previewSize = "desktop";
  let previewData = null;
  function openPreview(payload) {
    previewData = payload;
    const frame = document.createElement("iframe");
    frame.title = "Vista previa de la web";
    frame.addEventListener("load", () => frame.contentWindow.showPreview?.(payload));
    frame.src = "./index.html?vista=1&lang=es";
    stage.replaceChildren(frame);
    previewDlg.showModal();
    document.body.classList.add("modal-open");
    previewSize = innerWidth < 860 ? "mobile" : "desktop";
    fitPreview();
  }
  // "Compu" muestra la web a 1280 px de ancho, achicada si hace falta para que entre
  function fitPreview() {
    const frame = $("iframe", stage);
    if (!frame) return;
    $$("[data-size]", previewDlg).forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.size === previewSize)));
    const { clientWidth: w, clientHeight: h } = stage;
    const width = previewSize === "desktop" ? Math.max(1280, w) : Math.min(390, w);
    const scale = Math.min(1, w / width);
    frame.style.width = `${width}px`;
    frame.style.height = `${(previewSize === "desktop" ? h : Math.min(844, h)) / scale}px`;
    frame.style.transform = scale < 1 ? `scale(${scale})` : "";
    frame.style.left = `${Math.max(0, (w - width) / 2)}px`;
  }
  function closePreview() { if (previewDlg.open) previewDlg.close(); }
  previewDlg.addEventListener("close", () => { stage.replaceChildren(); document.body.classList.remove("modal-open"); });
  $("#preview-close").addEventListener("click", closePreview);
  previewDlg.addEventListener("click", (e) => { const b = e.target.closest("[data-size]"); if (!b || b.dataset.size === previewSize) return;
    previewSize = b.dataset.size;
    fitPreview();
    $("iframe", stage)?.contentWindow.showPreview?.(previewData); // al cambiar el ancho vuelve al mismo lugar
  });
  addEventListener("resize", fitPreview);

  /* ---------- Listas editables ----------
     Se usan en experiencia, habilidades, herramientas, idiomas y categorías.
     fields: [{ key, label, en, placeholder, max, required }] · lock(fila): texto que explica por qué no se puede quitar */
  function listEditor(root, { fields, noun, add, max, visibleLabels = false, lock = () => "", onChange }) {
    let rows = [];
    const hasEn = fields.some((f) => f.en);
    root.classList.add("lines");
    root.innerHTML = `
      ${hasEn && !visibleLabels ? `<div class="lines__head" aria-hidden="true"><span>Español</span><span>Inglés</span></div>` : ""}
      <ul class="lines__list" role="list"></ul>
      <button type="button" class="text-btn" data-add>${add}</button>`;
    const ul = $("ul", root);
    const addBtn = $("[data-add]", root);

    function render() {
      ul.innerHTML = rows.map((row, i) => {
        const note = lock(row);
        return `
        <li class="line" data-i="${i}">
          <div class="line__fields${hasEn ? " line__fields--two" : ""}">
            ${fields.map((f) => {
              const id = `${root.id}-${i}-${f.key}`;
              return `<div class="field"${f.en ? ' lang="en"' : ""}>
                <label for="${id}"${f.en ? ' lang="es"' : ""}${visibleLabels ? "" : ' class="sr-only"'}>${f.label}${visibleLabels ? "" : ` ${i + 1}`}</label>
                <input id="${id}" type="text" data-key="${f.key}" maxlength="${f.max}" value="${esc(row[f.key])}" placeholder="${esc(f.placeholder || "")}">
              </div>`;
            }).join("")}
          </div>
          <div class="line__btns">
            <button type="button" class="quiet-btn" data-line="-1" aria-label="Subir ${noun} ${i + 1}" ${i === 0 ? "disabled" : ""}>${ICON.up}</button>
            <button type="button" class="quiet-btn" data-line="1" aria-label="Bajar ${noun} ${i + 1}" ${i === rows.length - 1 ? "disabled" : ""}>${ICON.down}</button>
            <button type="button" class="quiet-btn quiet-btn--danger" data-line="remove" aria-label="Quitar ${noun} ${i + 1}" ${note ? "disabled" : ""}>${ICON.remove}</button>
          </div>
          ${note ? `<p class="hint line__note">${esc(note)}</p>` : ""}
        </li>`;
      }).join("");
      addBtn.hidden = rows.length >= max;
    }
    const input = (i, key = fields[0].key) => $(`.line[data-i="${i}"] [data-key="${key}"]`, ul);
    function addRow() {
      if (rows.length >= max) return;
      rows.push({});
      render(); onChange();
      input(rows.length - 1).focus();
    }
    addBtn.addEventListener("click", addRow);
    ul.addEventListener("input", (e) => {
      rows[e.target.closest(".line").dataset.i][e.target.dataset.key] = e.target.value;
      e.target.removeAttribute("aria-invalid");
      onChange();
    });
    // Enter pasa al renglón siguiente en vez de guardar todo
    ul.addEventListener("keydown", (e) => {
      if (e.key !== "Enter" || e.target.tagName !== "INPUT") return;
      e.preventDefault();
      const i = Number(e.target.closest(".line").dataset.i);
      if (i < rows.length - 1) input(i + 1).focus(); else if (rows[i][fields[0].key]?.trim()) addRow();
    });
    ul.addEventListener("click", (e) => {
      const b = e.target.closest("[data-line]");
      if (!b) return;
      const i = Number(b.closest(".line").dataset.i);
      const act = b.dataset.line;
      if (act === "remove") {
        rows.splice(i, 1);
        render();
        (rows.length ? input(Math.min(i, rows.length - 1)) : addBtn).focus();
      } else {
        const to = i + Number(act);
        rows.splice(to, 0, rows.splice(i, 1)[0]);
        render();
        const li = $(`.line[data-i="${to}"]`, ul);
        ($(`[data-line="${act}"]:not(:disabled)`, li) || $("[data-line]:not(:disabled)", li)).focus();
      }
      onChange();
    });
    return {
      set(next) { rows = next.map((r) => ({ ...r })); render(); },
      // Los renglones vacíos se ignoran
      get: () => rows.map((r) => Object.fromEntries(Object.entries(r).map(([k, v]) => [k, typeof v === "string" ? v.trim() : v])))
        .filter((r) => fields.some((f) => r[f.key])),
      // Primer renglón con algo escrito pero sin el dato obligatorio
      invalid() {
        const key = fields.find((f) => f.required).key;
        const i = rows.findIndex((r) => fields.some((f) => r[f.key]?.trim()) && !r[key]?.trim());
        if (i < 0) return null;
        const el = input(i, key);
        el.setAttribute("aria-invalid", "true");
        return el;
      }
    };
  }

  const status = (id, text, isError = false) => { const el = $(id); el.textContent = text; el.classList.toggle("is-error", isError); };

  /* ---------- Perfil y CV ---------- */
  const prof = $("#profile-form");
  const PROFILE_TEXTS = ["status_es", "status_en", "contact_es", "contact_en", "about1_es", "about1_en", "about2_es", "about2_en"];
  const touchProfile = () => { if (drafts.profile) { drafts.profile.dirty = true; status("#profile-status", ""); } };
  const pairFields = (label, max, es, en) => [
    { key: "es", label: `${label} en español`, max, required: true, placeholder: es },
    { key: "en", label: `${label} en inglés`, max, en: true, placeholder: en }
  ];
  const lists = {
    experience: listEditor($("#edit-experience"), {
      noun: "experiencia", add: "Agregar experiencia", max: 12, visibleLabels: true, onChange: touchProfile,
      fields: [
        { key: "role_es", label: "Puesto o título", max: 90, required: true },
        { key: "role_en", label: "Puesto, en inglés", max: 90, en: true },
        { key: "org_es", label: "Lugar", max: 90 },
        { key: "org_en", label: "Lugar, en inglés", max: 90, en: true },
        { key: "date_es", label: "Fecha", max: 40, placeholder: "Ej.: Abr 2026 — Hoy" },
        { key: "date_en", label: "Fecha, en inglés", max: 40, en: true, placeholder: "E.g. Apr 2026 — Present" }
      ]
    }),
    skills: listEditor($("#edit-skills"), { noun: "habilidad", add: "Agregar habilidad", max: 20, onChange: touchProfile, fields: pairFields("Habilidad", 40) }),
    tools: listEditor($("#edit-tools"), { noun: "herramienta", add: "Agregar herramienta", max: 24, onChange: touchProfile, fields: [{ key: "es", label: "Herramienta", max: 40, required: true }] }),
    languages: listEditor($("#edit-languages"), { noun: "idioma", add: "Agregar idioma", max: 8, onChange: touchProfile, fields: pairFields("Idioma", 60) })
  };
  const profileError = (id, field, text) => {
    $(id).textContent = text;
    if (text) $(field).setAttribute("aria-invalid", "true"); else $(field).removeAttribute("aria-invalid");
  };

  function openProfile() {
    drafts.profile = { dirty: false, saving: false, cv: null, cvUrl: null };
    PROFILE_TEXTS.forEach((k) => { prof.elements[k].value = profile[k] || ""; });
    $("#status_visible").checked = profile.status_visible !== false;
    Object.entries(lists).forEach(([k, ed]) => ed.set(profile[k] || []));
    profileError("#status-error", "#status_es", ""); profileError("#about-error", "#about1_es", ""); profileError("#cv-error", "#cv-input", "");
    status("#profile-status", "");
    renderCv();
  }
  function renderCv() {
    const file = drafts.profile.cv;
    $("#cv-now").innerHTML = file
      ? `<span>Nuevo: <strong>${esc(file.name)}</strong>. Se publica al guardar.</span> <button type="button" class="text-btn" id="cv-undo">Dejar el anterior</button>`
      : `<span>CV publicado: <a href="${esc(profile.cv_url || "./assets/cv/CV_IgnacioCaillon.pdf")}" target="_blank" rel="noopener">${esc(profile.cv_name || "CV_IgnacioCaillon.pdf")}</a></span>`;
  }
  prof.addEventListener("input", (e) => {
    if (e.target.type === "file") return;
    touchProfile();
    if (e.target.name === "status_es" || e.target.name === "status_visible") profileError("#status-error", "#status_es", "");
    if (e.target.name === "about1_es") profileError("#about-error", "#about1_es", "");
  });
  $("#cv-now").addEventListener("click", (e) => {
    if (!e.target.closest("#cv-undo") || drafts.profile.saving) return;
    drafts.profile.cv = null;
    renderCv();
    $("#cv-input").focus();
  });

  async function pickCv(file) {
    if (!file || !drafts.profile || drafts.profile.saving) return;
    const head = new TextDecoder("latin1").decode(await file.slice(0, 1024).arrayBuffer());
    const problem = !head.includes("%PDF-") ? `“${file.name}” no es un PDF.`
      : file.size > MAX_UPLOAD_MB * 1048576 ? `“${file.name}” pesa más de ${MAX_UPLOAD_MB} MB. Exportalo en menor calidad y volvé a probar.` : "";
    profileError("#cv-error", "#cv-input", problem);
    if (problem) return;
    drafts.profile.cv = file;
    drafts.profile.cvUrl = null;
    touchProfile();
    renderCv();
  }
  const cvInput = $("#cv-input");
  const cvDrop = $('label[for="cv-input"]');
  cvInput.addEventListener("change", () => { const f = cvInput.files[0]; cvInput.value = ""; pickCv(f); });
  ["dragover", "dragenter"].forEach((ev) => cvDrop.addEventListener(ev, (e) => { e.preventDefault(); cvDrop.classList.add("is-over"); }));
  ["dragleave", "drop"].forEach((ev) => cvDrop.addEventListener(ev, () => cvDrop.classList.remove("is-over")));
  cvDrop.addEventListener("drop", (e) => { e.preventDefault(); pickCv(e.dataTransfer.files[0]); });

  function readProfile() {
    const data = { ...profile, status_visible: $("#status_visible").checked };
    PROFILE_TEXTS.forEach((k) => { data[k] = prof.elements[k].value.trim(); });
    Object.entries(lists).forEach(([k, ed]) => { data[k] = ed.get(); });
    return data;
  }
  $("#profile-preview").addEventListener("click", () => {
    openPreview({ projects: projects.filter((p) => p.is_visible), categories, profile: readProfile(), section: "#sobre-mi" });
  });

  prof.addEventListener("submit", async (e) => {
    e.preventDefault();
    const draft = drafts.profile;
    if (!draft || draft.saving) return;
    const data = readProfile();
    const fail = (el, text) => { status("#profile-status", text, true); el.focus({ preventScroll: true }); el.scrollIntoView({ block: "center" }); };
    if (data.status_visible && !data.status_es) { const t = "Escribí el texto del aviso o apagá la opción."; profileError("#status-error", "#status_es", t); return fail($("#status_es"), t); }
    if (!data.about1_es) { const t = "Falta el párrafo principal en español."; profileError("#about-error", "#about1_es", t); return fail($("#about1_es"), t); }
    for (const ed of Object.values(lists)) {
      const el = ed.invalid();
      if (el) return fail(el, "Hay un renglón sin completar en español.");
    }
    const lock = (on) => { draft.saving = on; $("#profile-save").disabled = on; $$("fieldset", prof).forEach((f) => { f.disabled = on; }); };
    const oldCv = profile.cv_url;
    lock(true);
    try {
      if (draft.cv && !draft.cvUrl) {
        status("#profile-status", "Subiendo el CV…");
        const files = db.storage.from(CV_BUCKET);
        const path = `cv/${crypto.randomUUID()}.pdf`;
        const { error } = await files.upload(path, draft.cv, { contentType: "application/pdf", cacheControl: "31536000" });
        if (error) throw new UserError(`No se pudo subir el CV. ${explain(error)} Lo demás sigue acá: tocá Guardar para reintentar.`);
        draft.cvUrl = files.getPublicUrl(path).data.publicUrl;
      }
      if (draft.cvUrl) { data.cv_url = draft.cvUrl; data.cv_name = draft.cv.name; }
      status("#profile-status", "Guardando…");
      profile = check(await db.from("site_profile").update({ data }).eq("id", true).select("data").single()).data;
      lock(false);
      openProfile();
      notify("Perfil guardado. Los cambios ya se ven en la web.");
      scrollTo({ top: 0, behavior: "instant" });
      const old = oldCv && oldCv !== profile.cv_url && pathOf(oldCv, CV_BUCKET);
      if (old) {
        const { error } = await db.storage.from(CV_BUCKET).remove([old]);
        if (error) console.warn("Quedó un CV anterior sin usar en Supabase:", old, error);
      }
    } catch (err) {
      if (drafts.profile !== draft) return; // la sesión venció mientras tanto
      lock(false);
      status("#profile-status", explain(err), true);
      $("#profile-save").focus();
    }
  });

  /* ---------- Categorías ---------- */
  const usedBy = (name) => projects.filter((p) => p.tags.includes(name)).length;
  const catEditor = listEditor($("#edit-categories"), {
    noun: "categoría", add: "Agregar categoría", max: 20, fields: pairFields("Categoría", 40),
    lock: (row) => { const n = row.saved ? usedBy(row.saved) : 0; return n ? `En ${n} ${n === 1 ? "proyecto" : "proyectos"}` : ""; },
    onChange: () => { if (drafts.categories) { drafts.categories.dirty = true; status("#categories-status", ""); } }
  });
  function openCategories() {
    drafts.categories = { dirty: false, saving: false };
    catEditor.set(categories.map((c) => ({ id: c.id, es: c.name_es, en: c.name_en || "", saved: c.name_es })));
    status("#categories-status", "");
  }
  $("#categories-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const draft = drafts.categories;
    if (!draft || draft.saving) return;
    const bad = catEditor.invalid();
    if (bad) { status("#categories-status", "Falta el nombre en español.", true); bad.focus(); return; }
    const items = catEditor.get().map((r) => ({ id: r.id || null, name_es: r.es, name_en: r.en || null }));
    const names = items.map((x) => x.name_es.toLowerCase());
    const error = !items.length ? "Tiene que quedar al menos una categoría." : new Set(names).size < names.length ? "Hay dos categorías con el mismo nombre." : "";
    if (error) { status("#categories-status", error, true); return; }
    draft.saving = true;
    const lock = (on) => { draft.saving = on; $$("button, input", e.target).forEach((x) => { x.disabled = on; }); };
    lock(true);
    status("#categories-status", "Guardando…");
    try {
      categories = check(await db.rpc("save_categories", { items }));
      await loadList(); // los nombres cambian también en los proyectos
      lock(false);
      openCategories();
      notify("Categorías guardadas.");
      scrollTo({ top: 0, behavior: "instant" });
    } catch (err) {
      if (drafts.categories !== draft) return;
      const rows = catEditor.get();
      lock(false);
      catEditor.set(rows); // vuelve a bloquear las que están en uso
      status("#categories-status", explain(err), true);
    }
  });

  /* ---------- Copia de seguridad ---------- */
  const CRC = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? (n >>> 1) ^ 0xedb88320 : n >>> 1; return n >>> 0; });
  // ZIP sin compresión (las fotos ya vienen comprimidas): alcanza con los encabezados del formato
  function makeZip(files) {
    const enc = new TextEncoder();
    const now = new Date();
    const time = (now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1);
    const date = ((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate();
    const body = [], central = [];
    let offset = 0;
    for (const { name, data } of files) {
      const n = enc.encode(name);
      let crc = 0xffffffff;
      for (let i = 0; i < data.length; i++) crc = CRC[(crc ^ data[i]) & 255] ^ (crc >>> 8);
      crc = (crc ^ 0xffffffff) >>> 0;
      const common = [[2, 20], [2, 0x0800], [2, 0], [2, time], [2, date], [4, crc], [4, data.length], [4, data.length], [2, n.length], [2, 0]];
      const local = bytes([[4, 0x04034b50], ...common]);
      central.push(bytes([[4, 0x02014b50], [2, 20], ...common, [2, 0], [2, 0], [2, 0], [4, 0], [4, offset]]), n);
      body.push(local, n, data);
      offset += local.length + n.length + data.length;
    }
    const size = central.reduce((a, b) => a + b.length, 0);
    const end = bytes([[4, 0x06054b50], [2, 0], [2, 0], [2, files.length], [2, files.length], [4, size], [4, offset], [2, 0]]);
    return new Blob([...body, ...central, end], { type: "application/zip" });
  }
  function bytes(parts) {
    const v = new DataView(new ArrayBuffer(parts.reduce((a, [n]) => a + n, 0)));
    let at = 0;
    parts.forEach(([n, x]) => { if (n === 2) v.setUint16(at, x, true); else v.setUint32(at, x, true); at += n; });
    return new Uint8Array(v.buffer);
  }
  const safeName = (s) => s.normalize("NFC").replace(/[\\/:*?"<>|\u0000-\u001f]/g, "-").slice(0, 60).replace(/[. ]+$/, "") || "Proyecto";

  $("#backup-btn").addEventListener("click", (e) => busy(e.currentTarget, "Preparando…", async () => {
    const say = (text, isError) => status("#backup-status", text, isError);
    say("Leyendo los datos…");
    try {
      await Promise.all([loadList(), loadExtras()]);
      const jobs = [];
      const listed = projects.map((p, i) => {
        const dir = `proyectos/${String(i + 1).padStart(2, "0")} - ${safeName(p.title_es)}`;
        const names = new Map();
        [...new Set(allUrls(p))].forEach((url, k) => {
          const ext = (url.split(/[?#]/)[0].match(/\.([a-z0-9]{2,4})$/i) || [, "jpg"])[1].toLowerCase();
          names.set(url, `${dir}/imagen-${String(k + 1).padStart(2, "0")}.${ext}`);
          jobs.push({ url, name: names.get(url) });
        });
        return { ...p, archivos: { portada: coverUrls(p).map((u) => names.get(u)), galeria: (p.gallery_urls || []).map((u) => names.get(u)) } };
      });
      jobs.push({ url: profile?.cv_url || "assets/cv/CV_IgnacioCaillon.pdf", name: "CV_IgnacioCaillon.pdf" });

      const files = [], missing = [];
      for (const [i, job] of jobs.entries()) {
        say(`Descargando archivo ${i + 1} de ${jobs.length}…`);
        try {
          const res = await fetch(new URL(job.url, location.href), { cache: "no-store" });
          if (!res.ok) throw new Error(res.status);
          files.push({ name: job.name, data: new Uint8Array(await res.arrayBuffer()) });
        } catch (_) { missing.push(job.name); }
      }

      const line = (label, v) => (v ? `${label}: ${v}\n` : "");
      const texts = projects.map((p, i) => `${i + 1}. ${p.title_es}${p.is_visible ? "" : " (oculto)"}\n`
        + line("Categorías", p.tags.join(", ")) + line("Tipo", p.kind_es) + line("Rol", p.role_es) + line("Año", p.year) + line("Cliente", p.client) + line("Link", p.external_url)
        + line("Resumen", p.summary_es) + line("Descripción", p.description_es)
        + line("Título en inglés", p.title_en) + line("Tipo en inglés", p.kind_en) + line("Rol en inglés", p.role_en) + line("Resumen en inglés", p.summary_en) + line("Descripción en inglés", p.description_en)).join("\n");
      const stamp = new Date().toLocaleDateString("sv-SE"); // AAAA-MM-DD
      const text = (name, content) => files.unshift({ name, data: new TextEncoder().encode(content) });
      text("textos de los proyectos.txt", texts.replace(/\n/g, "\r\n"));
      text("datos.json", JSON.stringify({ fecha: stamp, categorias: categories, perfil: profile, proyectos: listed }, null, 2));
      text("LEEME.txt", [`Copia del portfolio de Ignacio Caillon, ${stamp}.`, "",
        "- textos de los proyectos.txt: para leer o copiar.", "- datos.json: todo lo cargado en el panel, por si hay que reconstruir la base.",
        "- proyectos: las imágenes de cada uno, en orden.", ...(missing.length ? ["", "No se pudieron descargar:", ...missing.map((m) => `- ${m}`)] : [])].join("\r\n"));

      const blob = makeZip(files);
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `portfolio-copia-${stamp}.zip`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 60000);
      const mb = (blob.size / 1048576).toFixed(1).replace(".", ",");
      if (missing.length) say(`La copia se descargó (${mb} MB), pero faltan ${missing.length} archivos. Están anotados en LEEME.txt. Probá de nuevo en un rato.`, true);
      else say(`Lista: ${projects.length} proyectos y ${jobs.length} archivos (${mb} MB).`);
    } catch (err) { say(explain(err), true); }
  }));
})();
