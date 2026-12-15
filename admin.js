/* =========================================================
   Panel de administración del portfolio de Ignacio Caillon.
   Los permisos reales están en la base (supabase/schema.sql): este archivo
   solo muestra la interfaz. Aunque alguien lo modifique, no puede escribir sin ser admin.
   ========================================================= */
(() => {
  "use strict";

  const BUCKET = "project-media";
  const TAGS = ["Institucional", "Redes & Contenido", "Audiovisual", "Estrategia"]; // las mismas de schema.sql y script.js
  const MAX_TAGS = 3;
  const MAX_COVER = 3;
  const MAX_GALLERY = 30;
  const MAX_SOURCE_MB = 40;  // foto original, antes de achicarla
  const MAX_UPLOAD_MB = 10;  // tope del bucket
  const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
  const SWATCHES = ["#111111", "#2e2e31", "#16335f", "#2c64b5", "#1b3a40", "#6fae7f", "#b8541f", "#dfeef5", "#f3f1ec"];
  const TEXT_FIELDS = ["title_es", "title_en", "kind_es", "kind_en", "role_es", "role_en", "summary_es", "summary_en",
    "description_es", "description_en", "year", "client", "external_url", "external_label_es", "external_label_en"];

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const svg = (d) => `<svg class="ico" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="${d}"/></svg>`;
  const ICON = { up: svg("M8 13V3M4 7l4-4 4 4"), down: svg("M8 3v10M4 9l4 4 4-4"), left: svg("M13 8H3M7 4 3 8l4 4"), right: svg("M3 8h10M9 4l4 4-4 4"), remove: svg("M4 4l8 8M12 4l-8 8") };

  // Error con un texto pensado para mostrar tal cual
  class UserError extends Error {}

  function explain(err) {
    if (err instanceof UserError) return err.message;
    const msg = String(err?.message || err || "");
    const code = String(err?.code || err?.statusCode || err?.status || "");
    if (/invalid login credentials/i.test(msg)) return "El email o la contraseña no son correctos.";
    if (/email not confirmed/i.test(msg)) return "Falta confirmar el email de esta cuenta en Supabase.";
    if (/rate limit|too many/i.test(msg) || code === "429") return "Hubo demasiados intentos seguidos. Esperá unos minutos y probá de nuevo.";
    if (/failed to fetch|networkerror|load failed|network request/i.test(msg)) return "No se pudo conectar. Revisá tu internet. Si anda bien, puede que el proyecto de Supabase esté en pausa: se reactiva desde supabase.com.";
    if (/jwt|session.*(missing|expired)/i.test(msg) || code === "401") return "La sesión venció. Volvé a ingresar.";
    if (/row-level security|permission denied/i.test(msg) || code === "42501" || code === "403") return "Esta cuenta no tiene permiso para hacer ese cambio.";
    if (/maximum allowed size|too large/i.test(msg) || code === "413") return `La imagen pesa demasiado (máximo ${MAX_UPLOAD_MB} MB).`;
    if (/should be different from the old/i.test(msg)) return "La contraseña nueva tiene que ser distinta de la anterior.";
    if (/password/i.test(msg) && /weak|characters|least/i.test(msg)) return "Esa contraseña es muy débil. Probá con una más larga.";
    if (code === "42P01" || code === "PGRST205" || code === "PGRST202") return "Falta crear la base de datos: ejecutá schema.sql en Supabase.";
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

  function show(view) {
    $$("[data-view]").forEach((s) => { s.hidden = s.dataset.view !== view; });
    $("#logout").hidden = !["list", "form", "denied", "password"].includes(view);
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

  // Supabase pide no llamar a la base adentro de este aviso: por eso el setTimeout
  db.auth.onAuthStateChange((event, session) => {
    if (event === "PASSWORD_RECOVERY") recovering = true;
    setTimeout(() => enter(session), 0);
  });

  async function enter(session) {
    if (!session) {
      if (userId) closeForm({ silent: true });
      userId = null; projects = [];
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
      await loadList();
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

  /* ---------- Listado ---------- */
  async function loadList() {
    projects = check(await db.from("projects").select("*").order("display_order").order("created_at", { ascending: false }));
    renderList();
  }

  const coverUrls = (p) => [p.cover_url, ...(p.cover_extra_urls || [])].filter(Boolean);
  const boardHTML = (urls, color) => `<div class="board board--${urls.length}" style="--board-bg: ${/^#[0-9a-f]{6}$/i.test(color) ? color : "#2e2e31"}">${urls.map((u) => `<img src="${esc(u)}" alt="">`).join("")}</div>`;

  function renderList() {
    $("#list-count").textContent = `(${String(projects.length).padStart(2, "0")})`;
    $("#rows").innerHTML = projects.length ? projects.map((p, i) => `
      <li class="item${p.is_visible ? "" : " is-hidden"}" data-id="${esc(p.id)}">
        <div class="item__order">
          <span class="item__num">${String(i + 1).padStart(2, "0")}</span>
          <button type="button" class="icon-btn" data-act="up" aria-label="Subir ${esc(p.title_es)}" ${i === 0 ? "disabled" : ""}>${ICON.up}</button>
          <button type="button" class="icon-btn" data-act="down" aria-label="Bajar ${esc(p.title_es)}" ${i === projects.length - 1 ? "disabled" : ""}>${ICON.down}</button>
        </div>
        <div class="card__media item__thumb">${boardHTML(coverUrls(p), p.bg_color)}</div>
        <div>
          <h2 class="item__title">${esc(p.title_es)}</h2>
          <div class="item__meta">
            <span class="state">${p.is_visible ? "Visible" : "Oculto"}</span>
            <span class="item__tags">${esc(p.tags.join(", "))}</span>
          </div>
        </div>
        <div class="item__actions">
          <button type="button" class="btn btn--dark btn--sm" data-act="edit" aria-label="Editar ${esc(p.title_es)}">Editar</button>
          <button type="button" class="btn btn--outline btn--sm" data-act="toggle" aria-label="${p.is_visible ? "Ocultar" : "Publicar"} ${esc(p.title_es)}">${p.is_visible ? "Ocultar" : "Publicar"}</button>
          <button type="button" class="btn btn--outline btn--sm" data-act="delete" aria-label="Eliminar ${esc(p.title_es)}">Eliminar</button>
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
    const to = from + dir;
    if (from < 0 || to < 0 || to >= projects.length) return;
    projects.splice(to, 0, projects.splice(from, 1)[0]);
    renderList();
    focusAction(id, dir < 0 ? "up" : "down", dir < 0 ? "down" : "up");
    notify(`“${projects[to].title_es}” pasó al lugar ${to + 1}. Guardando el orden…`);
    clearTimeout(orderTimer);
    orderTimer = setTimeout(flushOrder, 600);
  }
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
  function pathOf(url) {
    const mark = `/storage/v1/object/public/${BUCKET}/`;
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

  $("#tags").innerHTML = TAGS.map((name) => `<label class="check"><input type="checkbox" name="tags" value="${esc(name)}"><span>${esc(name)}</span></label>`).join("");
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
    scrollTo(0, 0);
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
    if (!form) { await flushOrder(); return true; }
    if (form.saving) return false;
    if (!form.dirty) return true;
    return ask({ title: "Hay cambios sin guardar", text: "Si salís ahora, se pierden.", yes: "Salir sin guardar" });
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
  addEventListener("beforeunload", (e) => { if (form?.dirty || orderTimer) e.preventDefault(); });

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
      scrollTo(0, 0);
    } catch (err) {
      if (!form) return; // la sesión venció y se cerró el formulario
      lock(false);
      setStatus(err?.code === "PGRST116" ? "Este proyecto ya no existe: puede que lo hayas eliminado en otra pestaña." : explain(err), true);
      $("#form-save").focus();
    }
  });
})();
