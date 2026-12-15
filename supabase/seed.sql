-- =========================================================
--  Ignacio Caillon — Portfolio · Etapa 2
--  Carga los 10 proyectos que ya estaban en la web (español e inglés).
--
--  Ejecutarlo UNA vez, después de schema.sql: SQL Editor → New query → pegar → Run.
--  Si se ejecuta de nuevo no duplica ni pisa los proyectos que ya existen
--  (pero vuelve a crear los originales que se hayan eliminado).
--
--  Las imágenes siguen en la carpeta assets/img/work de la web: por eso las rutas
--  no empiezan con https. Las que se suban desde el panel van a Supabase.
-- =========================================================

insert into public.projects
  (id, display_order, title_es, title_en, tags, kind_es, kind_en, role_es, role_en, year,
   description_es, description_en, cover_url, cover_extra_urls, bg_color, gallery_urls,
   external_url, external_label_es, external_label_en)
values
  -- 1. FACM UCA
  ('00000000-0000-4000-8000-000000000001', 1, 'FACM UCA', 'FACM UCA',
   array['Institucional', 'Redes & Contenido', 'Audiovisual'],
   'Experiencia profesional', 'Professional experience',
   'Pasante de Redes · Facultad de Artes y Ciencias Musicales',
   'Social Media Intern · Faculty of Arts and Musical Sciences',
   '2024 — 2025',
   'Gestioné las cuentas de Instagram y Facebook de la facultad con una identidad visual renovada: piezas para conciertos y eventos, efemérides y cobertura en foto y video, cuidando la coherencia institucional en cada publicación.',
   'I ran the faculty''s Instagram and Facebook accounts under a refreshed visual identity: concert and event graphics, cultural dates, and photo and video coverage — keeping every post consistent with the institution''s voice.',
   'assets/img/work/facm-coral.jpg', '["assets/img/work/facm-linder.jpg", "assets/img/work/facm-goldsmith.jpg"]'::jsonb, '#0f0f10',
   '["assets/img/work/facm-linder.jpg", "assets/img/work/facm-goldsmith.jpg", "assets/img/work/facm-coral.jpg", "assets/img/work/facm-orquesta.jpg", "assets/img/work/facm-logo-uca.png"]'::jsonb,
   null, null, null),

  -- 2. Youth Ambassadors
  ('00000000-0000-4000-8000-000000000002', 2, 'Youth Ambassadors', 'Youth Ambassadors',
   array['Institucional', 'Redes & Contenido', 'Estrategia'],
   'Prueba técnica · Press intern', 'Press intern assessment',
   'Contenido y estrategia · Programa Jóvenes Embajadores',
   'Content & strategy · Youth Ambassadors Program',
   '2024',
   'Propuesta de comunicación para difundir la convocatoria 2025 entre estudiantes de 15 a 17 años: posteos de campaña, estrategia con influencers y una serie de contenidos en inglés sobre la relación Argentina–EE.UU.',
   'A communication proposal to promote the 2025 call among 15–17-year-old students: campaign posts, an influencer strategy and an English-language content series on Argentina–U.S. relations.',
   'assets/img/work/youth-post-4.jpg', '["assets/img/work/youth-argusa-1.jpg", "assets/img/work/youth-post-3.jpg"]'::jsonb, '#16335f',
   '["assets/img/work/youth-post-1.jpg", "assets/img/work/youth-post-2.jpg", "assets/img/work/youth-post-3.jpg", "assets/img/work/youth-post-4.jpg", "assets/img/work/youth-argusa-1.jpg", "assets/img/work/youth-argusa-2.jpg", "assets/img/work/youth-argusa-3.jpg", "assets/img/work/youth-argusa-4.jpg", "assets/img/work/youth-argusa-5.jpg"]'::jsonb,
   null, null, null),

  -- 3. Red LAco
  ('00000000-0000-4000-8000-000000000003', 3, 'Red LAco', 'Red LAco',
   array['Institucional', 'Redes & Contenido'],
   'Contenido para redes', 'Social content',
   'Confección de carrusel',
   'Carousel design',
   null,
   'Carrusel sobre la Agenda 2030 y el aporte de la comunicación a los ODS.',
   'Carousel on the 2030 Agenda and how communication supports the SDGs.',
   'assets/img/work/redlaco-unete.jpg', '[]'::jsonb, '#6fae7f',
   '["assets/img/work/redlaco-que-es.jpg", "assets/img/work/redlaco-ods.jpg", "assets/img/work/redlaco-comunicacion.jpg", "assets/img/work/redlaco-unete.jpg", "assets/img/work/redlaco-logo.png"]'::jsonb,
   null, null, null),

  -- 4. LUDIQ
  ('00000000-0000-4000-8000-000000000004', 4, 'LUDIQ', 'LUDIQ',
   array['Estrategia', 'Redes & Contenido'],
   'Proyecto académico', 'Academic project',
   'Plan de marketing y gestión de redes',
   'Marketing plan & social media management',
   null,
   'Del diagnóstico a la ejecución para una marca de juegos de madera: misión y valores, benchmark, FODA, modelo de negocio y funnel; después, objetivos, calendario de contenidos, KPIs y análisis de métricas. Incluye logo y flyers.',
   'From diagnosis to execution for a wooden games brand: mission and values, benchmark, SWOT, business model and funnel — then goals, content calendar, KPIs and metrics analysis. Logo and flyers included.',
   'assets/img/work/ludiq-flyer-1.jpg', '["assets/img/work/ludiq-quaridor.jpg", "assets/img/work/ludiq-flyer-2.jpg"]'::jsonb, '#1b3a40',
   '["assets/img/work/ludiq-flyer-1.jpg", "assets/img/work/ludiq-flyer-2.jpg", "assets/img/work/ludiq-quaridor.jpg", "assets/img/work/ludiq-tablero.jpg"]'::jsonb,
   null, null, null),

  -- 5. Estación PR
  ('00000000-0000-4000-8000-000000000005', 5, 'Estación PR', 'Estación PR',
   array['Audiovisual', 'Redes & Contenido'],
   'Proyecto académico · Podcast', 'Academic project · Podcast',
   'Guion, grabación y edición',
   'Scriptwriting, recording & editing',
   null,
   'Un podcast de debate y aprendizaje sobre relaciones públicas: temas de agenda, profesionales referentes y tendencias del sector. Me ocupé del guion, la grabación y la edición.',
   'A podcast for discussion and learning about public relations: current topics, leading professionals and industry trends. I handled scriptwriting, recording and editing.',
   'assets/img/work/estacion-logo.jpg', '["assets/img/work/estacion-spotify.jpg"]'::jsonb, '#b8541f',
   '["assets/img/work/estacion-spotify.jpg", "assets/img/work/estacion-logo.jpg"]'::jsonb,
   'https://open.spotify.com/show/0YOZR9tdhhnXLmursXyz26', 'Escuchar en Spotify', 'Listen on Spotify'),

  -- 6. Bienvenido
  ('00000000-0000-4000-8000-000000000006', 6, 'Bienvenido', 'Bienvenido',
   array['Estrategia'],
   'Proyecto académico', 'Academic project',
   'Plan de comunicación',
   'Communication plan',
   null,
   'Onboarding con realidad aumentada: insights, buyer persona, mensaje, medios y cronograma.',
   'AR-based onboarding: insights, buyer persona, messaging, media and timeline.',
   'assets/img/work/bienvenido-kv.jpg', '[]'::jsonb, '#2c64b5',
   '["assets/img/work/bienvenido-kv.jpg", "assets/img/work/bienvenido-logo.png"]'::jsonb,
   null, null, null),

  -- 7. PoolCare
  ('00000000-0000-4000-8000-000000000007', 7, 'PoolCare', 'PoolCare',
   array['Estrategia'],
   'Proyecto académico', 'Academic project',
   'Plan de comunicación',
   'Communication plan',
   null,
   'Plan de comunicación para un servicio de piscinas: público, plataformas, KPIs, presupuesto y cronograma.',
   'Communication plan for a pool service: audience, platforms, KPIs, budget and timeline.',
   'assets/img/work/poolcare-post.jpg', '[]'::jsonb, '#dfeef5',
   '["assets/img/work/poolcare-post.jpg", "assets/img/work/poolcare-story.jpg", "assets/img/work/poolcare-logo.png"]'::jsonb,
   null, null, null),

  -- 8. Trovami
  ('00000000-0000-4000-8000-000000000008', 8, 'Trovami', 'Trovami',
   array['Estrategia'],
   'Proyecto académico', 'Academic project',
   'Identidad de marca y prototipo en Figma',
   'Brand identity & Figma prototype',
   null,
   'App para ubicar a la familia en tiempo real. Moodboard, paleta, tipografías y manual de marca, más un prototipo navegable con mapa, perfiles, soporte y ajustes.',
   'An app to locate family members in real time. Moodboard, palette, typography and brand guidelines, plus a clickable prototype with map, profiles, support and settings.',
   'assets/img/work/trovami-logo.png', '["assets/img/work/trovami-prototipo.jpg"]'::jsonb, '#e9e7e2',
   '["assets/img/work/trovami-prototipo.jpg", "assets/img/work/trovami-paleta.jpg", "assets/img/work/trovami-tipografia.jpg", "assets/img/work/trovami-logo.png"]'::jsonb,
   null, null, null),

  -- 9. Berryz
  ('00000000-0000-4000-8000-000000000009', 9, 'Berryz', 'Berryz',
   array['Estrategia'],
   'Proyecto académico', 'Academic project',
   'Marca y prototipo en Figma',
   'Branding & Figma prototype',
   null,
   'App de descuentos y beneficios: moodboard, manual de marca y prototipo.',
   'Deals and rewards app: moodboard, brand guidelines and prototype.',
   'assets/img/work/berryz-logo.png', '[]'::jsonb, '#f3f1ec',
   '["assets/img/work/berryz-ingresar.jpg", "assets/img/work/berryz-inicio.jpg", "assets/img/work/berryz-mapa.jpg", "assets/img/work/berryz-paleta.jpg", "assets/img/work/berryz-tipografias.jpg", "assets/img/work/berryz-logo.png"]'::jsonb,
   null, null, null),

  -- 10. Tarima
  ('00000000-0000-4000-8000-000000000010', 10, 'Tarima', 'Tarima',
   array['Estrategia'],
   'Proyecto académico', 'Academic project',
   'Plan de diseño',
   'Design plan',
   null,
   'Informe de mercado, user personas, mapas de empatía, roadmap, prototipo y manual de estilo.',
   'Market report, user personas, empathy maps, roadmap, prototype and style guide.',
   'assets/img/work/tarima-isotipo.png', '[]'::jsonb, '#111111',
   '["assets/img/work/tarima-logo.png", "assets/img/work/tarima-isotipo.png"]'::jsonb,
   null, null, null)
on conflict (id) do nothing;
