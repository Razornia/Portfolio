-- =========================================================
--  Ignacio Caillon — Portfolio · Actualización 1 del panel
--  Suma: categorías editables, perfil y CV editables.
--
--  Cómo usarlo: Supabase → SQL Editor → New query → pegar todo → Run.
--  Va después de schema.sql y seed.sql. No toca los proyectos cargados.
--  Se puede volver a ejecutar: no pisa los cambios hechos desde el panel.
-- =========================================================

-- ---------- 1. Categorías ----------
create table if not exists public.categories (
  id            uuid primary key default gen_random_uuid(),
  name_es       text not null check (length(trim(name_es)) between 1 and 40),
  name_en       text check (length(name_en) <= 40),
  display_order integer not null default 0,
  constraint categories_name_key unique (name_es) deferrable
);

-- Las 4 que ya usaba la web (solo si todavía no hay ninguna)
insert into public.categories (name_es, name_en, display_order)
select * from (values
  ('Institucional',     'Institutional',    1),
  ('Redes & Contenido', 'Social & Content', 2),
  ('Audiovisual',       'Audiovisual',      3),
  ('Estrategia',        'Strategy',         4)
) as v (name_es, name_en, display_order)
where not exists (select 1 from public.categories);

-- Se leen desde la web. Se cambian solo con save_categories (más abajo).
revoke all on public.categories from anon, authenticated;
grant select on public.categories to anon, authenticated;
alter table public.categories enable row level security;
drop policy if exists "Todos: ver categorías" on public.categories;
create policy "Todos: ver categorías" on public.categories
  for select to anon, authenticated using (true);

-- Los proyectos llevan de 1 a 3 categorías, y tienen que existir en la tabla
alter table public.projects drop constraint if exists projects_tags_ok;
alter table public.projects add constraint projects_tags_ok check (cardinality(tags) between 1 and 3);

create or replace function public.check_project_tags()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if exists (
    select 1 from unnest(new.tags) as t (name)
    where not exists (select 1 from public.categories c where c.name_es = t.name)
  ) then
    raise exception 'category_missing' using errcode = '23514';
  end if;
  return new;
end;
$$;

drop trigger if exists projects_check_tags on public.projects;
create trigger projects_check_tags before insert or update of tags on public.projects
  for each row execute function public.check_project_tags();

-- Guarda la lista completa de una sola vez: crea, renombra, ordena y elimina.
-- Si una categoría cambia de nombre, se actualiza en los proyectos que la usan.
-- No deja eliminar una categoría en uso.
create or replace function public.save_categories(items jsonb)
returns setof public.categories
language plpgsql
security definer
set search_path = ''
as $$
declare
  in_use  text;
  renames jsonb;
begin
  if not public.is_admin() then
    raise exception 'permission denied for categories' using errcode = '42501';
  end if;
  if items is null or jsonb_typeof(items) <> 'array' then
    raise exception 'category_list_invalid' using errcode = '22023';
  end if;
  if jsonb_array_length(items) not between 1 and 20 then
    raise exception 'category_list_invalid' using errcode = '22023';
  end if;
  if (select count(distinct lower(trim(i ->> 'name_es'))) from jsonb_array_elements(items) as i) < jsonb_array_length(items) then
    raise exception 'category_repeated' using errcode = '23505';
  end if;

  lock table public.categories in share row exclusive mode;

  select string_agg(c.name_es, ', ' order by c.display_order) into in_use
    from public.categories c
   where not exists (select 1 from jsonb_array_elements(items) as i where i ->> 'id' = c.id::text)
     and exists (select 1 from public.projects p where c.name_es = any (p.tags));
  if in_use is not null then
    raise exception 'category_in_use: %', in_use using errcode = '23503';
  end if;

  select coalesce(jsonb_object_agg(c.name_es, trim(i ->> 'name_es')), '{}'::jsonb) into renames
    from public.categories c
    join jsonb_array_elements(items) as i on i ->> 'id' = c.id::text
   where c.name_es <> trim(i ->> 'name_es');

  delete from public.categories c
   where not exists (select 1 from jsonb_array_elements(items) as i where i ->> 'id' = c.id::text);

  update public.categories c
     set name_es = trim(o.i ->> 'name_es'),
         name_en = nullif(trim(o.i ->> 'name_en'), ''),
         display_order = o.pos
    from jsonb_array_elements(items) with ordinality as o (i, pos)
   where o.i ->> 'id' = c.id::text;

  insert into public.categories (name_es, name_en, display_order)
  select trim(o.i ->> 'name_es'), nullif(trim(o.i ->> 'name_en'), ''), o.pos
    from jsonb_array_elements(items) with ordinality as o (i, pos)
   where not exists (select 1 from public.categories c where c.id::text = o.i ->> 'id');

  if renames <> '{}'::jsonb then
    update public.projects p
       set tags = (
         select array_agg(coalesce(renames ->> t.name, t.name) order by t.pos)
           from unnest(p.tags) with ordinality as t (name, pos)
       )
     where p.tags && array(select jsonb_object_keys(renames));
  end if;

  return query select * from public.categories order by display_order;
end;
$$;

revoke all on function public.save_categories(jsonb) from public, anon;
grant execute on function public.save_categories(jsonb) to authenticated;

-- ---------- 2. Perfil: CV, "Sobre mí", experiencia y disponibilidad ----------
-- Una sola fila, con todos los textos juntos.
create table if not exists public.site_profile (
  id         boolean primary key default true check (id),
  data       jsonb not null,
  updated_at timestamptz not null default now(),
  constraint site_profile_data_ok check (jsonb_typeof(data) = 'object' and length(data::text) < 60000)
);

drop trigger if exists site_profile_touch on public.site_profile;
create trigger site_profile_touch before update on public.site_profile
  for each row execute function public.touch_updated_at();

revoke all on public.site_profile from anon, authenticated;
grant select on public.site_profile to anon, authenticated;
grant update on public.site_profile to authenticated;
alter table public.site_profile enable row level security;
drop policy if exists "Todos: ver perfil"    on public.site_profile;
drop policy if exists "Admin: editar perfil" on public.site_profile;
create policy "Todos: ver perfil" on public.site_profile
  for select to anon, authenticated using (true);
create policy "Admin: editar perfil" on public.site_profile
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

-- Los textos que ya estaban en la web
insert into public.site_profile (data) values ($perfil$
{
  "status_visible": true,
  "status_es": "Abierto a nuevas oportunidades",
  "status_en": "Open to new opportunities",
  "contact_es": "Busco sumarme a un equipo de comunicación. Si mi perfil encaja con lo que necesitan, escribime.",
  "contact_en": "I'm looking to join a communications team. If my profile fits what you need, drop me a line.",
  "about1_es": "Soy Licenciado en Comunicación Digital e Interactiva por la UCA. Hoy trabajo como Analista Jr. de Comunicación en Fundación Manos Verdes, donde llevo las redes, el sitio web y los newsletters del proyecto Sinergia Circular, sobre economía circular y medio ambiente.",
  "about1_en": "I hold a degree in Digital and Interactive Communication from UCA (Pontifical Catholic University of Argentina). I currently work as a Junior Communications Analyst at Fundación Manos Verdes, managing social media, the website and newsletters for Sinergia Circular, a project on circular economy and the environment.",
  "about2_es": "Me muevo cómodo entre la estrategia y la producción: planifico, escribo, diseño, filmo y edito, y después mido qué funcionó para mejorar lo que sigue. Me interesa especialmente la comunicación institucional y el contenido audiovisual con propósito.",
  "about2_en": "I'm comfortable moving between strategy and production: I plan, write, design, shoot and edit — then measure what worked to improve what comes next. I'm especially drawn to institutional communication and purpose-driven audiovisual content.",
  "experience": [
    { "date_es": "Abr 2026 — Hoy", "date_en": "Apr 2026 — Present",
      "role_es": "Analista Jr. de Comunicación", "role_en": "Junior Communications Analyst",
      "org_es": "Fundación Manos Verdes · Sinergia Circular", "org_en": "" },
    { "date_es": "Dic 2024 — Dic 2025", "date_en": "Dec 2024 — Dec 2025",
      "role_es": "Pasante de Redes", "role_en": "Social Media Intern",
      "org_es": "Facultad de Artes y Ciencias Musicales · UCA", "org_en": "Faculty of Arts and Musical Sciences · UCA" },
    { "date_es": "2022 — 2025", "date_en": "",
      "role_es": "Lic. en Comunicación Digital e Interactiva", "role_en": "B.A. in Digital and Interactive Communication",
      "org_es": "Universidad Católica Argentina (UCA)", "org_en": "Pontifical Catholic University of Argentina (UCA)" }
  ],
  "skills": [
    { "es": "Estrategia de comunicación", "en": "Communication strategy" },
    { "es": "Gestión de redes", "en": "Social media management" },
    { "es": "Storytelling", "en": "" },
    { "es": "Producción audiovisual", "en": "Audiovisual production" },
    { "es": "Diseño gráfico", "en": "Graphic design" },
    { "es": "Métricas y reportes", "en": "Metrics & reporting" },
    { "es": "Redacción", "en": "Copywriting" }
  ],
  "tools": [
    { "es": "Meta Business Suite" }, { "es": "Google Analytics" }, { "es": "SEO" }, { "es": "Adobe CC" },
    { "es": "Canva" }, { "es": "Figma" }, { "es": "Microsoft Office" }, { "es": "Google Workspace" }
  ],
  "languages": [
    { "es": "Español — nativo", "en": "Spanish — native" },
    { "es": "Inglés — Cambridge IGCSE y AS Level", "en": "English — Cambridge IGCSE & AS Level" }
  ],
  "cv_url": null,
  "cv_name": null
}
$perfil$::jsonb)
on conflict (id) do nothing;

-- ---------- 3. Carpeta para el CV (solo PDF, máximo 10 MB) ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('site-files', 'site-files', true, 10485760, array['application/pdf'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Admin archivos: ver"      on storage.objects;
drop policy if exists "Admin archivos: subir"    on storage.objects;
drop policy if exists "Admin archivos: eliminar" on storage.objects;

create policy "Admin archivos: ver" on storage.objects
  for select to authenticated using (bucket_id = 'site-files' and (select public.is_admin()));
create policy "Admin archivos: subir" on storage.objects
  for insert to authenticated with check (bucket_id = 'site-files' and (select public.is_admin()));
create policy "Admin archivos: eliminar" on storage.objects
  for delete to authenticated using (bucket_id = 'site-files' and (select public.is_admin()));

-- Avisa a la API que hay tablas nuevas
notify pgrst, 'reload schema';
