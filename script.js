/* =========================================================
   Ignacio Caillon — Portfolio
   Todo el contenido editable está arriba: PROJECTS, SKILLS e I18N.
   ========================================================= */

/* ---------------------------------------------------------
   PROYECTOS
   - Se muestran en la grilla en este mismo orden.
   - tags: claves de TAGS (abajo). Con esas mismas se arma el filtro.
   - board:   2 o 3 piezas que arman la portada de la tarjeta (sobre el color "bg")
   - gallery: piezas que se ven en el carrusel al abrir el proyecto
   - link (opcional): botón externo en el detalle, ej. el podcast en Spotify
   Las imágenes están en /assets/img/work. Sin extensión se asume .jpg.
   --------------------------------------------------------- */
const W = (name) => `assets/img/work/${name}${name.includes(".") ? "" : ".jpg"}`;

// Íconos de flecha en SVG (no usar caracteres como ↗: en celulares se ven como emoji)
const ICON = {
  out: '<svg class="ico" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M5 11 11 5M6 5h5v5"/></svg>',
  down: '<svg class="ico" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M8 3v10M4 9l4 4 4-4"/></svg>',
  right: '<svg class="ico" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M3 8h10M9 4l4 4-4 4"/></svg>',
  left: '<svg class="ico" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M13 8H3M7 4 3 8l4 4"/></svg>',
  up: '<svg class="ico" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M8 13V3M4 7l4-4 4 4"/></svg>',
  pause: '<svg class="ico" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M5.5 3.5v9M10.5 3.5v9"/></svg>',
  play: '<svg class="ico" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M5 3.5 12 8l-7 4.5z"/></svg>',
};

const PROJECTS = [
  {
    id: "facm",
    title: "FACM UCA",
    year: "2024 — 2025",
    bg: "#0f0f10",
    board: ["facm-coral", "facm-linder", "facm-goldsmith"],
    gallery: ["facm-linder", "facm-goldsmith", "facm-coral", "facm-orquesta", "facm-logo-uca.png"],
    kind: { es: "Experiencia profesional", en: "Professional experience" },
    role: { es: "Pasante de Redes · Facultad de Artes y Ciencias Musicales", en: "Social Media Intern · Faculty of Arts and Musical Sciences" },
    desc: {
      es: "Gestioné las cuentas de Instagram y Facebook de la facultad con una identidad visual renovada: piezas para conciertos y eventos, efemérides y cobertura en foto y video, cuidando la coherencia institucional en cada publicación.",
      en: "I ran the faculty's Instagram and Facebook accounts under a refreshed visual identity: concert and event graphics, cultural dates, and photo and video coverage — keeping every post consistent with the institution's voice."
    },
    tags: ["institutional", "social", "audiovisual"]
  },
  {
    id: "youth",
    title: "Youth Ambassadors",
    year: "2024",
    bg: "#16335f",
    board: ["youth-post-4", "youth-argusa-1", "youth-post-3"],
    gallery: ["youth-post-1", "youth-post-2", "youth-post-3", "youth-post-4", "youth-argusa-1", "youth-argusa-2", "youth-argusa-3", "youth-argusa-4", "youth-argusa-5"],
    kind: { es: "Prueba técnica · Press intern", en: "Press intern assessment" },
    role: { es: "Contenido y estrategia · Programa Jóvenes Embajadores", en: "Content & strategy · Youth Ambassadors Program" },
    desc: {
      es: "Propuesta de comunicación para difundir la convocatoria 2025 entre estudiantes de 15 a 17 años: posteos de campaña, estrategia con influencers y una serie de contenidos en inglés sobre la relación Argentina–EE.UU.",
      en: "A communication proposal to promote the 2025 call among 15–17-year-old students: campaign posts, an influencer strategy and an English-language content series on Argentina–U.S. relations."
    },
    tags: ["institutional", "social", "strategy"]
  },
  {
    id: "redlaco",
    title: "Red LAco",
    bg: "#6fae7f",
    board: ["redlaco-unete"],
    gallery: ["redlaco-que-es", "redlaco-ods", "redlaco-comunicacion", "redlaco-unete", "redlaco-logo.png"],
    kind: { es: "Contenido para redes", en: "Social content" },
    role: { es: "Confección de carrusel", en: "Carousel design" },
    desc: {
      es: "Carrusel sobre la Agenda 2030 y el aporte de la comunicación a los ODS.",
      en: "Carousel on the 2030 Agenda and how communication supports the SDGs."
    },
    tags: ["institutional", "social"]
  },
  {
    id: "ludiq",
    title: "LUDIQ",
    year: "",
    bg: "#1b3a40",
    board: ["ludiq-flyer-1", "ludiq-quaridor", "ludiq-flyer-2"],
    gallery: ["ludiq-flyer-1", "ludiq-flyer-2", "ludiq-quaridor", "ludiq-tablero"],
    kind: { es: "Proyecto académico", en: "Academic project" },
    role: { es: "Plan de marketing y gestión de redes", en: "Marketing plan & social media management" },
    desc: {
      es: "Del diagnóstico a la ejecución para una marca de juegos de madera: misión y valores, benchmark, FODA, modelo de negocio y funnel; después, objetivos, calendario de contenidos, KPIs y análisis de métricas. Incluye logo y flyers.",
      en: "From diagnosis to execution for a wooden games brand: mission and values, benchmark, SWOT, business model and funnel — then goals, content calendar, KPIs and metrics analysis. Logo and flyers included."
    },
    tags: ["strategy", "social"]
  },
  {
    id: "estacion",
    title: "Estación PR",
    year: "",
    bg: "#b8541f",
    board: ["estacion-logo", "estacion-spotify"],
    gallery: ["estacion-spotify", "estacion-logo"],
    link: { url: "https://open.spotify.com/show/0YOZR9tdhhnXLmursXyz26", label: { es: "Escuchar en Spotify", en: "Listen on Spotify" } },
    kind: { es: "Proyecto académico · Podcast", en: "Academic project · Podcast" },
    role: { es: "Guion, grabación y edición", en: "Scriptwriting, recording & editing" },
    desc: {
      es: "Un podcast de debate y aprendizaje sobre relaciones públicas: temas de agenda, profesionales referentes y tendencias del sector. Me ocupé del guion, la grabación y la edición.",
      en: "A podcast for discussion and learning about public relations: current topics, leading professionals and industry trends. I handled scriptwriting, recording and editing."
    },
    tags: ["audiovisual", "social"]
  },
  {
    id: "bienvenido",
    title: "Bienvenido",
    bg: "#2c64b5",
    board: ["bienvenido-kv"],
    gallery: ["bienvenido-kv", "bienvenido-logo.png"],
    kind: { es: "Proyecto académico", en: "Academic project" },
    role: { es: "Plan de comunicación", en: "Communication plan" },
    desc: {
      es: "Onboarding con realidad aumentada: insights, buyer persona, mensaje, medios y cronograma.",
      en: "AR-based onboarding: insights, buyer persona, messaging, media and timeline."
    },
    tags: ["strategy"]
  },
  {
    id: "poolcare",
    title: "PoolCare",
    bg: "#dfeef5",
    board: ["poolcare-post"],
    gallery: ["poolcare-post", "poolcare-story", "poolcare-logo.png"],
    kind: { es: "Proyecto académico", en: "Academic project" },
    role: { es: "Plan de comunicación", en: "Communication plan" },
    desc: {
      es: "Plan de comunicación para un servicio de piscinas: público, plataformas, KPIs, presupuesto y cronograma.",
      en: "Communication plan for a pool service: audience, platforms, KPIs, budget and timeline."
    },
    tags: ["strategy"]
  },
  {
    id: "trovami",
    title: "Trovami",
    year: "",
    bg: "#e9e7e2",
    board: ["trovami-logo.png", "trovami-prototipo"],
    gallery: ["trovami-prototipo", "trovami-paleta", "trovami-tipografia", "trovami-logo.png"],
    kind: { es: "Proyecto académico", en: "Academic project" },
    role: { es: "Identidad de marca y prototipo en Figma", en: "Brand identity & Figma prototype" },
    desc: {
      es: "App para ubicar a la familia en tiempo real. Moodboard, paleta, tipografías y manual de marca, más un prototipo navegable con mapa, perfiles, soporte y ajustes.",
      en: "An app to locate family members in real time. Moodboard, palette, typography and brand guidelines, plus a clickable prototype with map, profiles, support and settings."
    },
    tags: ["strategy"]
  },
  {
    id: "berryz",
    title: "Berryz",
    bg: "#f3f1ec",
    board: ["berryz-logo.png"],
    gallery: ["berryz-ingresar", "berryz-inicio", "berryz-mapa", "berryz-paleta", "berryz-tipografias", "berryz-logo.png"],
    kind: { es: "Proyecto académico", en: "Academic project" },
    role: { es: "Marca y prototipo en Figma", en: "Branding & Figma prototype" },
    desc: {
      es: "App de descuentos y beneficios: moodboard, manual de marca y prototipo.",
      en: "Deals and rewards app: moodboard, brand guidelines and prototype."
    },
    tags: ["strategy"]
  },
  {
    id: "tarima",
    title: "Tarima",
    bg: "#111111",
    board: ["tarima-isotipo.png"],
    gallery: ["tarima-logo.png", "tarima-isotipo.png"],
    kind: { es: "Proyecto académico", en: "Academic project" },
    role: { es: "Plan de diseño", en: "Design plan" },
    desc: {
      es: "Informe de mercado, user personas, mapas de empatía, roadmap, prototipo y manual de estilo.",
      en: "Market report, user personas, empathy maps, roadmap, prototype and style guide."
    },
    tags: ["strategy"]
  }
];

/* ---------------------------------------------------------
   TAGS: pocos y consistentes. Cada proyecto usa 1 a 3.
   El filtro de la sección Proyectos se arma solo a partir de esta lista.
   --------------------------------------------------------- */
const TAGS = {
  institutional: { es: "Institucional",     en: "Institutional" },
  social:        { es: "Redes & Contenido", en: "Social & Content" },
  audiovisual:   { es: "Audiovisual",       en: "Audiovisual" },
  strategy:      { es: "Estrategia",        en: "Strategy" }
};
// Con el filtro "Todos" se ven primero estos proyectos (los primeros de PROJECTS) y un botón para ver el resto
const FEATURED = 6;
const tagLabel = (k) => (TAGS[k] ? TAGS[k][lang] : k);

/* ---------------------------------------------------------
   TIRAS DEL CONTACTO (arriba y abajo de "¿Hablamos?")
   Cada ítem: [id del proyecto, imagen de /assets/img/work, proporción ancho/alto].
   Tocar una imagen abre ese proyecto.
   --------------------------------------------------------- */
const STRIP = {
  top: [
    ["facm", "facm-coral", 1], ["youth", "youth-post-3", 1], ["berryz", "berryz-inicio", 0.46],
    ["ludiq", "ludiq-flyer-1", 0.71], ["redlaco", "redlaco-que-es", 1], ["bienvenido", "bienvenido-kv", 1.35],
    ["estacion", "estacion-spotify", 1.78]
  ],
  bottom: [
    ["poolcare", "poolcare-story", 0.56], ["youth", "youth-argusa-1", 0.56], ["trovami", "trovami-prototipo", 1.05],
    ["facm", "facm-linder", 0.8], ["tarima", "tarima-isotipo.png", 1.27], ["redlaco", "redlaco-unete", 1],
    ["berryz", "berryz-paleta", 1]
  ]
};

const SKILLS = {
  es: ["Estrategia de comunicación", "Gestión de redes", "Storytelling", "Producción audiovisual", "Diseño gráfico", "Métricas y reportes", "Redacción"],
  en: ["Communication strategy", "Social media management", "Storytelling", "Audiovisual production", "Graphic design", "Metrics & reporting", "Copywriting"]
};

/* ---------------------------------------------------------
   TEXTOS DE LA INTERFAZ (ES / EN)
   Cada clave corresponde a un data-i18n del HTML.
   --------------------------------------------------------- */
const I18N = {
  es: {
    "meta.title": "Ignacio Caillon — Comunicación & Contenido",
    "a11y.skip": "Saltar al contenido",
    "nav.work": "Proyectos",
    "nav.about": "Sobre mí",
    "nav.contact": "Contacto",
    "nav.cv": "Descargar CV",
    "nav.menu": "Menú",
    "hero.tag1": "Comunicación institucional",
    "hero.tag2": "Redes sociales",
    "hero.tag3": "Producción audiovisual",
    "hero.status": "Abierto a nuevas oportunidades",
    "hero.cred": "Lic. en Comunicación Digital · UCA · Buenos Aires",
    "hero.role1": "Comunicación",
    "hero.role2": "contenido",
    "hero.lead": "Transformo objetivos institucionales en contenido que se ve, se entiende y se mide: estrategia, redes y producción audiovisual, de la idea al reporte.",
    "hero.ctaWork": "Ver proyectos",
    "hero.ctaContact": "Contactar",
    "work.label": "Proyectos seleccionados",
    "work.title": "Proyectos",
    "work.intro": "Comunicación institucional, redes y contenido, audiovisual y estrategia. Filtrá por categoría o tocá un proyecto para ver las piezas.",
    "work.more": "Ver los {n} proyectos",
    "work.less": "Ver menos",
    "work.filterLabel": "Filtrar proyectos por tipo de trabajo",
    "work.filterAll": "Todos",
    "work.showing": "Mostrando {n} proyectos",
    "work.open": "Ver proyecto",
    "about.label": "Sobre mí",
    "about.title": "Sobre mí",
    "about.p1": "Soy Licenciado en Comunicación Digital e Interactiva por la UCA. Hoy trabajo como Analista Jr. de Comunicación en Fundación Manos Verdes, donde llevo las redes, el sitio web y los newsletters del proyecto Sinergia Circular, sobre economía circular y medio ambiente.",
    "about.p2": "Me muevo cómodo entre la estrategia y la producción: planifico, escribo, diseño, filmo y edito, y después mido qué funcionó para mejorar lo que sigue. Me interesa especialmente la comunicación institucional y el contenido audiovisual con propósito.",
    "about.expTitle": "Experiencia",
    "about.skillsTitle": "Habilidades",
    "about.toolsTitle": "Herramientas",
    "about.langTitle": "Idiomas",
    "about.lang1": "Español — nativo",
    "about.lang2": "Inglés — Cambridge IGCSE y AS Level",
    "exp.1.date": "Abr 2026 — Hoy",
    "exp.1.role": "Analista Jr. de Comunicación",
    "exp.2.date": "Dic 2024 — Dic 2025",
    "exp.2.role": "Pasante de Redes",
    "exp.2.org": "Facultad de Artes y Ciencias Musicales · UCA",
    "exp.3.role": "Lic. en Comunicación Digital e Interactiva",
    "exp.3.org": "Universidad Católica Argentina (UCA)",
    "contact.label": "Contacto",
    "contact.pause": "Pausar",
    "contact.play": "Reanudar",
    "contact.motion": "movimiento de las imágenes",
    "contact.title": "¿Hablamos?",
    "contact.text": "Busco sumarme a un equipo de comunicación. Si mi perfil encaja con lo que necesitan, escribime.",
    "contact.copy": "Copiar mail",
    "contact.copied": "¡Mail copiado!",
    "contact.copyFail": "No se pudo copiar: seleccioná el mail a mano.",
    "contact.cv": "Descargar CV",
    "contact.portfolio": "Portfolio completo",
    "footer.top": "Volver arriba",
    "modal.close": "Cerrar"
  },
  en: {
    "meta.title": "Ignacio Caillon — Communication & Content",
    "a11y.skip": "Skip to content",
    "nav.work": "Work",
    "nav.about": "About",
    "nav.contact": "Contact",
    "nav.cv": "Download CV",
    "nav.menu": "Menu",
    "hero.tag1": "Institutional communication",
    "hero.tag2": "Social media",
    "hero.tag3": "Audiovisual production",
    "hero.status": "Open to new opportunities",
    "hero.cred": "B.A. Digital Communication · UCA · Buenos Aires",
    "hero.role1": "Communication",
    "hero.role2": "content",
    "hero.lead": "I turn institutional goals into content that gets seen, understood and measured: strategy, social media and audiovisual production, from first idea to final report.",
    "hero.ctaWork": "See my work",
    "hero.ctaContact": "Get in touch",
    "work.label": "Selected work",
    "work.title": "Selected work",
    "work.intro": "Institutional communication, social media and content, audiovisual and strategy. Filter by category or open a project to see the pieces.",
    "work.more": "See all {n} projects",
    "work.less": "Show less",
    "work.filterLabel": "Filter projects by type of work",
    "work.filterAll": "All",
    "work.showing": "Showing {n} projects",
    "work.open": "View project",
    "about.label": "About me",
    "about.title": "About me",
    "about.p1": "I hold a degree in Digital and Interactive Communication from UCA (Pontifical Catholic University of Argentina). I currently work as a Junior Communications Analyst at Fundación Manos Verdes, managing social media, the website and newsletters for Sinergia Circular, a project on circular economy and the environment.",
    "about.p2": "I'm comfortable moving between strategy and production: I plan, write, design, shoot and edit — then measure what worked to improve what comes next. I'm especially drawn to institutional communication and purpose-driven audiovisual content.",
    "about.expTitle": "Experience",
    "about.skillsTitle": "Skills",
    "about.toolsTitle": "Tools",
    "about.langTitle": "Languages",
    "about.lang1": "Spanish — native",
    "about.lang2": "English — Cambridge IGCSE & AS Level",
    "exp.1.date": "Apr 2026 — Present",
    "exp.1.role": "Junior Communications Analyst",
    "exp.2.date": "Dec 2024 — Dec 2025",
    "exp.2.role": "Social Media Intern",
    "exp.2.org": "Faculty of Arts and Musical Sciences · UCA",
    "exp.3.role": "B.A. in Digital and Interactive Communication",
    "exp.3.org": "Pontifical Catholic University of Argentina (UCA)",
    "contact.label": "Contact",
    "contact.pause": "Pause",
    "contact.play": "Play",
    "contact.motion": "image motion",
    "contact.title": "Let's talk",
    "contact.text": "I'm looking to join a communications team. If my profile fits what you need, drop me a line.",
    "contact.copy": "Copy email",
    "contact.copied": "Email copied!",
    "contact.copyFail": "Couldn't copy — please select the email manually.",
    "contact.cv": "Download CV (Spanish)",
    "contact.portfolio": "Full portfolio",
    "footer.top": "Back to top",
    "modal.close": "Close"
  }
};

/* =========================================================
   Lógica (no hace falta tocar nada de acá para editar contenido)
   ========================================================= */
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

let lang = getInitialLang();

function getInitialLang() {
  const fromUrl = new URLSearchParams(location.search).get("lang");
  if (fromUrl === "es" || fromUrl === "en") return fromUrl;
  try {
    const saved = localStorage.getItem("lang");
    if (saved === "es" || saved === "en") return saved;
  } catch (_) { /* almacenamiento bloqueado */ }
  return "es";
}

const t = (key) => I18N[lang][key] ?? I18N.es[key] ?? key;
const escapeHTML = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

/* ---------- Render ---------- */
let activeFilter = "all";
let showAll = false; // solo cuenta con "Todos": con un tag elegido se ven todos los que coinciden
function applyFilter(key, animate = true) {
  activeFilter = key;
  let matches = 0, shown = 0;
  $$("#work-grid .card").forEach((card) => {
    const match = key === "all" || card.dataset.tags.split(" ").includes(key);
    if (match) matches++;
    const visible = match && (key !== "all" || showAll || matches <= FEATURED);
    const wasHidden = card.hidden;
    card.hidden = !visible;
    card.classList.remove("is-entering");
    if (visible) {
      if (animate && (wasHidden || key !== "all")) { void card.offsetWidth; card.style.setProperty("--d", `${(shown % FEATURED) * 60}ms`); card.classList.add("is-entering"); }
      shown++;
    }
  });
  $$("#work-filters .filter").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.filter === key)));
  $("#work-count").textContent = `(${String(matches).padStart(2, "0")})`;
  $("#work-status").textContent = t("work.showing").replace("{n}", shown);
  // Botón "Ver los 10 proyectos" / "Ver menos": solo con "Todos" y si hay más de FEATURED
  const more = $("#work-more");
  more.hidden = key !== "all" || PROJECTS.length <= FEATURED;
  more.setAttribute("aria-expanded", String(showAll));
  more.innerHTML = `<span>${escapeHTML(showAll ? t("work.less") : t("work.more").replace("{n}", PROJECTS.length))}</span> ${showAll ? ICON.up : ICON.down}`;
}
document.addEventListener("click", (e) => {
  const b = e.target.closest("#work-filters .filter");
  if (b && b.dataset.filter !== activeFilter) { showAll = false; applyFilter(b.dataset.filter); }
  if (e.target.closest("#work-more")) {
    showAll = !showAll;
    applyFilter("all");
    // Al cerrar, volver a la altura del botón para no quedar perdido más abajo
    if (!showAll) $("#work-more").scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }
});

function renderProjects() {
  // Barra de filtros: "Todos" + un botón por tag (con la cantidad de proyectos)
  const count = (k) => PROJECTS.filter((p) => p.tags.includes(k)).length;
  $("#work-filters").setAttribute("aria-label", t("work.filterLabel"));
  $("#work-filters").innerHTML = [["all", t("work.filterAll"), PROJECTS.length], ...Object.keys(TAGS).map((k) => [k, tagLabel(k), count(k)])]
    .map(([k, label, n]) => `<button type="button" class="filter" data-filter="${k}" aria-pressed="${k === activeFilter}">${escapeHTML(label)}<sup>${n}</sup></button>`)
    .join("");

  $("#work-grid").innerHTML = PROJECTS.map((p, i) => `
    <article class="card" data-tags="${p.tags.join(" ")}">
      <div class="card__media" style="--board-bg: ${p.bg}">
        <div class="board board--${p.board.length}">
          ${p.board.map((n) => `<img src="${W(n)}" alt="" loading="lazy" decoding="async">`).join("")}
        </div>
        <span class="card__num">${String(i + 1).padStart(2, "0")}</span>
      </div>
      <div class="card__body">
        <p class="card__meta"><span>${escapeHTML(p.kind[lang])}</span>${p.year ? `<span>${p.year}</span>` : ""}</p>
        <h3 class="card__title"><button type="button" class="card__btn" data-project="${p.id}">${escapeHTML(p.title)}</button></h3>
        <p class="card__role">${escapeHTML(p.role[lang])}</p>
        <p class="card__desc">${escapeHTML(p.desc[lang])}</p>
        <ul class="chips" role="list">${p.tags.map((k) => `<li>${escapeHTML(tagLabel(k))}</li>`).join("")}</ul>
        <span class="card__cta" aria-hidden="true">${escapeHTML(t("work.open"))} ${ICON.right}</span>
      </div>
    </article>`).join("");
  applyFilter(activeFilter, false);

  // Tiras de trabajos alrededor del contacto
  const tile = ([id, img, r], withCap) => {
    const p = PROJECTS.find((x) => x.id === id);
    return `
    <button type="button" class="strip__item" data-project="${p.id}" data-tip="${escapeHTML(p.title)}"
      aria-label="${escapeHTML(t("work.open"))}: ${escapeHTML(p.title)}" style="--r: ${r}; --board-bg: ${p.bg}">
      <span class="strip__media"><img src="${W(img)}" alt="" loading="lazy" decoding="async"></span>
      ${withCap ? `<span class="strip__cap">${escapeHTML(p.title)}</span>` : ""}
    </button>`;
  };
  // 3 copias: la primera es la "real"; las otras dos solo completan el loop (ocultas para lectores de pantalla)
  const track = (list, withCap) => {
    const set = list.map((x) => tile(x, withCap)).join("");
    const copy = set.replaceAll('class="strip__item"', 'class="strip__item" aria-hidden="true" tabindex="-1"');
    return `<div class="strip__track">${set}${copy}${copy}</div>`;
  };
  $("#strip-top").innerHTML = track(STRIP.top, false);
  $("#strip-bottom").innerHTML = track(STRIP.bottom, true);
  startStrips();

  observeReveals();
}

/* Movimiento de las tiras: se anima cada pieza por separado (no la tira entera).
   Una tira de ~3000px animada como una sola capa no se dibuja en iPhone (Safari). */
const STRIP_SPEED = 75; // segundos que tarda en pasar un juego completo de piezas
let stripsPaused = false; // pausa fija con el botón (en el celular no hay mouse para frenarlas)
function startStrips() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  syncStripToggle();
  ["#strip-top", "#strip-bottom"].forEach((sel, i) => {
    const strip = $(sel);
    const items = $$(".strip__item", strip);
    const perSet = items.length / 3;
    items.forEach((it) => it.getAnimations().forEach((a) => a.cancel()));
    const shift = items[perSet].offsetLeft - items[0].offsetLeft; // ancho de un juego, con los espacios
    if (!shift) return;
    items.forEach((it) => it.animate(
      [{ transform: "translateX(0)" }, { transform: `translateX(${-shift}px)` }],
      { duration: (STRIP_SPEED + i * 10) * 1000, iterations: Infinity, direction: i ? "reverse" : "normal" }
    ));
    if (stripsPaused) toggleStrip(strip, false);
  });
}
function syncStripToggle() {
  const btn = $("#strip-toggle");
  btn.hidden = false;
  btn.innerHTML = `${stripsPaused ? ICON.play : ICON.pause} <span>${t(stripsPaused ? "contact.play" : "contact.pause")}<span class="sr-only"> ${t("contact.motion")}</span></span>`;
}
$("#strip-toggle").addEventListener("click", () => {
  stripsPaused = !stripsPaused;
  ["#strip-top", "#strip-bottom"].forEach((sel) => toggleStrip($(sel), !stripsPaused));
  syncStripToggle();
});
// Pausa al pasar el mouse o con foco (teclado)
const toggleStrip = (strip, play) => $$(".strip__item", strip).forEach((it) => it.getAnimations().forEach((a) => (play ? a.play() : a.pause())));
["mouseover", "focusin"].forEach((ev) => document.addEventListener(ev, (e) => { const s = e.target.closest?.(".strip"); if (s) toggleStrip(s, false); }));
["mouseout", "focusout"].forEach((ev) => document.addEventListener(ev, (e) => {
  const s = e.target.closest?.(".strip");
  if (s && !stripsPaused && !s.contains(e.relatedTarget)) toggleStrip(s, true);
}));
// Al cambiar el ancho de la pantalla cambian los tamaños: recalcular
// (solo si cambia el ancho: en iPhone el alto cambia al scrollear por la barra del navegador)
let stripTimer, stripW = innerWidth;
addEventListener("resize", () => {
  if (innerWidth === stripW) return;
  stripW = innerWidth;
  clearTimeout(stripTimer); stripTimer = setTimeout(startStrips, 200);
});

function renderSkills() {
  $("#skills-list").innerHTML = SKILLS[lang].map((s) => `<li>${escapeHTML(s)}</li>`).join("");
}

/* ---------- Idioma ---------- */
function applyLang(next) {
  lang = next;
  document.documentElement.lang = lang;
  document.title = t("meta.title");
  try { localStorage.setItem("lang", lang); } catch (_) { /* nada */ }

  $$("[data-i18n]").forEach((el) => { el.textContent = t(el.dataset.i18n); });
  $$(".lang__btn").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));

  renderProjects();
  renderSkills();
  toast.classList.remove("is-visible");
  fitHero();
}

/* ---------- Título del hero: se ajusta para que cada línea entre en el ancho ---------- */
// Ajusta el tamaño del nombre para que ocupe todo el ancho (achica o agranda, con tope)
function fitHero() {
  const title = $(".hero__title");
  const line = $(".line--name", title);
  title.style.fontSize = "";
  const base = parseFloat(getComputedStyle(title).fontSize);
  const isMobile = matchMedia("(max-width: 640px)").matches;
  const items = [...line.children].filter((el) => getComputedStyle(el).display !== "none");
  const widths = items.map((el) => el.getBoundingClientRect().width);
  const gap = parseFloat(getComputedStyle(line).columnGap) || 0;
  const need = isMobile ? Math.max(...widths) : widths.reduce((a, b) => a + b, 0) + gap * (items.length - 1);
  if (!need) return;
  const ratio = Math.min(1.6, line.clientWidth / need);
  title.style.fontSize = `${Math.floor(base * ratio * 0.985)}px`;
}
let fitTimer;
window.addEventListener("resize", () => { clearTimeout(fitTimer); fitTimer = setTimeout(fitHero, 120); });
if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitHero);

$$(".lang__btn").forEach((btn) => btn.addEventListener("click", () => {
  if (btn.dataset.lang !== lang) applyLang(btn.dataset.lang);
}));

/* ---------- Carrusel con clip-path (dentro del modal) ---------- */
const carousel = {
  root: null, track: null, slides: [], index: 0,

  build(p) {
    const n = p.gallery.length;
    $("#modal-media").innerHTML = `
      <div class="carousel${n === 1 ? " carousel--single" : ""}" aria-roledescription="carousel" style="--board-bg: ${p.bg}">
        <div class="carousel__viewport">
          <div class="carousel__track">
            ${p.gallery.map((name, i) => `
              <button type="button" class="carousel__slide" data-slide="${i}" aria-label="${i + 1} / ${n}">
                <img src="${W(name)}" alt="${escapeHTML(p.title)} — ${i + 1}/${n}" ${i > 1 ? 'loading="lazy"' : ""} decoding="async">
              </button>`).join("")}
          </div>
        </div>
        <div class="carousel__controls">
          <button type="button" class="carousel__btn" data-dir="-1" aria-label="${lang === "en" ? "Previous" : "Anterior"}">${ICON.left}</button>
          <span class="carousel__count" aria-live="polite"></span>
          <button type="button" class="carousel__btn" data-dir="1" aria-label="${lang === "en" ? "Next" : "Siguiente"}">${ICON.right}</button>
        </div>
      </div>`;
    this.root = $(".carousel", modal);
    this.track = $(".carousel__track", this.root);
    this.slides = $$(".carousel__slide", this.root);
    this.index = 0;

    $$(".carousel__btn", this.root).forEach((b) => b.addEventListener("click", () => this.go(this.index + Number(b.dataset.dir))));
    this.slides.forEach((s) => s.addEventListener("click", () => this.go(Number(s.dataset.slide))));

    // Swipe / arrastre
    const vp = $(".carousel__viewport", this.root);
    let startX = null;
    vp.addEventListener("pointerdown", (e) => { startX = e.clientX; });
    vp.addEventListener("pointerup", (e) => {
      if (startX === null) return;
      const dx = e.clientX - startX;
      startX = null;
      if (Math.abs(dx) > 40) this.go(this.index + (dx < 0 ? 1 : -1));
    });
    this.update(false);
  },

  go(i) {
    const max = this.slides.length - 1;
    this.index = Math.max(0, Math.min(max, i));
    this.update(true);
  },

  update(animate) {
    if (!this.root) return;
    const vp = $(".carousel__viewport", this.root);
    const slide = this.slides[0];
    const gap = parseFloat(getComputedStyle(this.track).columnGap) || 0;
    const w = slide.getBoundingClientRect().width;
    const offset = (vp.clientWidth - w) / 2 - this.index * (w + gap);
    if (!animate) this.track.style.transition = "none";
    this.track.style.transform = `translateX(${offset}px)`;
    if (!animate) { this.track.offsetHeight; this.track.style.transition = ""; }
    this.slides.forEach((s, i) => {
      const active = i === this.index;
      s.classList.toggle("is-active", active);
      s.tabIndex = active ? -1 : 0;
    });
    $(".carousel__count", this.root).textContent = `${String(this.index + 1).padStart(2, "0")} / ${String(this.slides.length).padStart(2, "0")}`;
    const [prev, next] = $$(".carousel__btn", this.root);
    prev.disabled = this.index === 0;
    next.disabled = this.index === this.slides.length - 1;
  }
};

window.addEventListener("resize", () => carousel.update(false));
document.addEventListener("keydown", (e) => {
  if (!modal.open) return;
  if (e.key === "ArrowRight") carousel.go(carousel.index + 1);
  if (e.key === "ArrowLeft") carousel.go(carousel.index - 1);
});

/* ---------- Modal ---------- */
const modal = $("#project-modal");
let lastTrigger = null;

function openProject(id) {
  const p = PROJECTS.find((x) => x.id === id);
  if (!p) return;
  carousel.build(p);
  $("#modal-kind").textContent = p.kind[lang] + (p.year ? ` · ${p.year}` : "");
  $("#modal-title").textContent = p.title;
  $("#modal-role").textContent = p.role[lang];
  $("#modal-desc").textContent = p.desc[lang];
  $("#modal-tags").innerHTML = p.tags.map((k) => `<li>${escapeHTML(tagLabel(k))}</li>`).join("");
  const link = $("#modal-link");
  link.hidden = !p.link;
  if (p.link) {
    link.href = p.link.url;
    link.innerHTML = `${escapeHTML(p.link.label[lang])} ${ICON.out}`;
  }

  if (typeof modal.showModal === "function") modal.showModal();
  else modal.setAttribute("open", "");
  carousel.update(false); // medir recién cuando el modal es visible
  $(".modal__inner", modal).scrollTop = 0;
  document.body.classList.add("modal-open");
}

function closeModal() {
  if (modal.open) modal.close();
}

modal.addEventListener("close", () => {
  document.body.classList.remove("modal-open");
  if (lastTrigger) lastTrigger.focus();
});
$("#modal-close").addEventListener("click", closeModal);
modal.addEventListener("click", (e) => { if (e.target === modal) closeModal(); });

document.addEventListener("click", (e) => {
  const trigger = e.target.closest("[data-project]");
  if (!trigger) return;
  lastTrigger = trigger;
  openProject(trigger.dataset.project);
});

/* ---------- Copiar mail ---------- */
const copyBtn = $("#copy-mail");
const toast = $("#copy-toast");
let toastTimer;

copyBtn.addEventListener("click", async () => {
  const email = copyBtn.dataset.email;
  let ok = false;
  try {
    await navigator.clipboard.writeText(email);
    ok = true;
  } catch (_) {
    // Alternativa para navegadores sin Clipboard API
    const ta = document.createElement("textarea");
    ta.value = email; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0";
    document.body.appendChild(ta); ta.select();
    try { ok = document.execCommand("copy"); } catch (__) { ok = false; }
    ta.remove();
  }
  toast.textContent = ok ? t("contact.copied") : t("contact.copyFail");
  toast.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 2400);
});

/* ---------- Menú mobile ---------- */
const menuBtn = $(".menu-btn");
const nav = $("#nav");
function setMenu(open) {
  menuBtn.setAttribute("aria-expanded", String(open));
  nav.classList.toggle("is-open", open);
}
menuBtn.addEventListener("click", () => setMenu(menuBtn.getAttribute("aria-expanded") !== "true"));
$$("a", nav).forEach((a) => a.addEventListener("click", () => setMenu(false)));
document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });

/* ---------- Header al hacer scroll ---------- */
const header = $(".header");
const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 8);
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

/* ---------- Aparición al hacer scroll ---------- */
const io = "IntersectionObserver" in window
  ? new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 })
  : null;

function observeReveals() {
  $$(".reveal:not(.is-in)").forEach((el) => (io ? io.observe(el) : el.classList.add("is-in")));
}


/* ---------- Volver al inicio (nombre del header y "Volver arriba") ---------- */
document.addEventListener("click", (e) => {
  const a = e.target.closest('a[href="#top"]');
  if (!a) return;
  e.preventDefault();
  const smooth = !matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({ top: 0, behavior: smooth ? "smooth" : "auto" });
  history.replaceState(null, "", location.pathname + location.search);
});

/* ---------- Tooltip flotante ---------- */
const tip = $("#tip");
let tipTarget = null;
let tipHideTimer;
function showTip(el) {
  clearTimeout(tipHideTimer);
  const wasVisible = tip.classList.contains("is-visible");
  tip.innerHTML = `${escapeHTML(el.dataset.tip)} ${ICON.out}`;
  const r = el.getBoundingClientRect();
  const tw = tip.offsetWidth;
  const th = tip.offsetHeight;
  let x = r.left + r.width / 2 - tw / 2;
  x = Math.max(8, Math.min(window.innerWidth - tw - 8, x));
  let y = r.top - th - 10;
  if (y < 8) y = r.bottom + 10;
  // si estaba oculto aparece en el lugar; si ya se veía, se desliza al nuevo elemento
  tip.classList.toggle("no-move", !wasVisible);
  tip.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
  tip.classList.add("is-visible");
  tipTarget = el;
}
function hideTip() {
  tipHideTimer = setTimeout(() => { tip.classList.remove("is-visible"); tipTarget = null; }, 120);
}
const canHover = matchMedia("(hover: hover)");
document.addEventListener("pointerover", (e) => {
  if (!canHover.matches) return;
  const el = e.target.closest("[data-tip]");
  if (el && el !== tipTarget) showTip(el);
});
document.addEventListener("pointerout", (e) => {
  const el = e.target.closest("[data-tip]");
  if (el && !el.contains(e.relatedTarget)) hideTip();
});
document.addEventListener("focusin", (e) => { const el = e.target.closest("[data-tip]"); if (el) showTip(el); });
document.addEventListener("focusout", (e) => { if (e.target.closest("[data-tip]")) hideTip(); });
window.addEventListener("scroll", () => { if (tipTarget) { tip.classList.remove("is-visible"); tipTarget = null; } }, { passive: true });

/* ---------- Inicio ---------- */
$("#year").textContent = new Date().getFullYear();
applyLang(lang);
requestAnimationFrame(() => document.body.classList.add("is-loaded"));

/* =========================================================
   TEMPORAL — Selector de paletas para comparar (visible abajo a la izquierda).
   Cuando se elija una, se borra este bloque y su CSS.
   ========================================================= */
(() => {
  const params = new URLSearchParams(location.search);
  const options = [["", "Actual"], ["banner", "Banner"], ["marino", "Marino"], ["niebla", "Niebla"]];
  const chosen = params.get("paleta") ?? sessionStorage.getItem("paleta") ?? "";
  const set = (value) => {
    if (value) document.documentElement.dataset.palette = value;
    else delete document.documentElement.dataset.palette;
    sessionStorage.setItem("paleta", value);
    $$(".palette-switch button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.value === value)));
  };
  const bar = document.createElement("div");
  bar.className = "palette-switch";
  bar.innerHTML = `<span>Paleta</span>` + options.map(([v, label]) => `<button type="button" data-value="${v}">${label}</button>`).join("");
  bar.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) set(b.dataset.value); });
  document.body.append(bar);
  set(chosen);
})();
