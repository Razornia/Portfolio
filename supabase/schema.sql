-- =========================================================
--  Ignacio Caillon — Portfolio · Etapa 2
--  Estructura de la base, permisos y carpeta de imágenes.
--
--  Cómo usarlo: Supabase → SQL Editor → New query → pegar todo → Run.
--  Se puede volver a ejecutar sin romper nada ni perder proyectos.
--  Después de este archivo va seed.sql (carga los 10 proyectos actuales).
-- =========================================================

-- ---------- 1. Quién administra ----------
-- Solo las cuentas anotadas en esta tabla pueden tocar proyectos e imágenes.
-- No alcanza con "estar registrado": si alguien lograra crearse una cuenta, igual no podría cambiar nada.
create table if not exists public.admins (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.admins enable row level security;
revoke all on public.admins from anon, authenticated;
-- Sin políticas a propósito: la lista se edita únicamente desde el panel de Supabase.

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.admins a where a.user_id = (select auth.uid()));
$$;

revoke all on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

-- ---------- 2. Proyectos ----------
create table if not exists public.projects (
  id                uuid primary key default gen_random_uuid(),
  title_es          text not null check (length(trim(title_es)) > 0),
  title_en          text,
  -- 1 a 3 categorías. La primera es la principal.
  tags              text[] not null,
  -- Línea chica de arriba, ej. "Proyecto académico"
  kind_es           text,
  kind_en           text,
  role_es           text,
  role_en           text,
  year              text,
  client            text,
  -- Resumen: texto de la tarjeta. Si está vacío se usa la descripción.
  summary_es        text,
  summary_en        text,
  description_es    text,
  description_en    text,
  -- Portada: una pieza principal y hasta 2 más, sobre el color de fondo
  cover_url         text,
  cover_extra_urls  jsonb not null default '[]'::jsonb,
  bg_color          text not null default '#2e2e31',
  gallery_urls      jsonb not null default '[]'::jsonb,
  external_url      text,
  external_label_es text,
  external_label_en text,
  display_order     integer not null default 0,
  is_visible        boolean not null default true,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),

  constraint projects_tags_ok check (
    cardinality(tags) between 1 and 3
    and tags <@ array['Institucional', 'Redes & Contenido', 'Audiovisual', 'Estrategia']::text[]
  ),
  constraint projects_bg_ok      check (bg_color ~ '^#[0-9a-fA-F]{6}$'),
  constraint projects_cover_ok   check (jsonb_typeof(cover_extra_urls) = 'array' and jsonb_array_length(cover_extra_urls) <= 2),
  constraint projects_gallery_ok check (jsonb_typeof(gallery_urls) = 'array'),
  constraint projects_link_ok    check (external_url is null or external_url ~* '^https?://')
);

create index if not exists projects_order_idx on public.projects (display_order, created_at desc);

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists projects_touch on public.projects;
create trigger projects_touch before update on public.projects
  for each row execute function public.touch_updated_at();

-- Permisos de la API (en los proyectos nuevos de Supabase hay que darlos a mano)
revoke all on public.projects from anon, authenticated;
grant select on public.projects to anon;
grant select, insert, update, delete on public.projects to authenticated;

-- Seguridad por fila
alter table public.projects enable row level security;

drop policy if exists "Visitantes: ver publicados"  on public.projects;
drop policy if exists "Admin: ver todo"             on public.projects;
drop policy if exists "Admin: crear"                on public.projects;
drop policy if exists "Admin: editar"               on public.projects;
drop policy if exists "Admin: eliminar"             on public.projects;

create policy "Visitantes: ver publicados" on public.projects
  for select to anon, authenticated using (is_visible);

create policy "Admin: ver todo" on public.projects
  for select to authenticated using ((select public.is_admin()));

create policy "Admin: crear" on public.projects
  for insert to authenticated with check ((select public.is_admin()));

create policy "Admin: editar" on public.projects
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "Admin: eliminar" on public.projects
  for delete to authenticated using ((select public.is_admin()));

-- Guarda el orden completo de una sola vez. Respeta los permisos de arriba.
create or replace function public.reorder_projects(ids uuid[])
returns integer
language plpgsql
set search_path = ''
as $$
declare
  changed integer;
begin
  update public.projects p
     set display_order = o.pos
    from unnest(ids) with ordinality as o (id, pos)
   where p.id = o.id;
  get diagnostics changed = row_count;
  return changed;
end;
$$;

revoke all on function public.reorder_projects(uuid[]) from public, anon;
grant execute on function public.reorder_projects(uuid[]) to authenticated;

-- ---------- 3. Imágenes (Storage) ----------
-- Lectura pública por link; subir, reemplazar y borrar, solo el administrador. Máximo 10 MB por imagen.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('project-media', 'project-media', true, 10485760, array['image/jpeg', 'image/png', 'image/webp', 'image/gif'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Admin media: ver"      on storage.objects;
drop policy if exists "Admin media: subir"    on storage.objects;
drop policy if exists "Admin media: cambiar"  on storage.objects;
drop policy if exists "Admin media: eliminar" on storage.objects;

create policy "Admin media: ver" on storage.objects
  for select to authenticated using (bucket_id = 'project-media' and (select public.is_admin()));

create policy "Admin media: subir" on storage.objects
  for insert to authenticated with check (bucket_id = 'project-media' and (select public.is_admin()));

create policy "Admin media: cambiar" on storage.objects
  for update to authenticated
  using (bucket_id = 'project-media' and (select public.is_admin()))
  with check (bucket_id = 'project-media' and (select public.is_admin()));

create policy "Admin media: eliminar" on storage.objects
  for delete to authenticated using (bucket_id = 'project-media' and (select public.is_admin()));
