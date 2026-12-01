-- Migración 0001 · Tablas base de Lerno Academy (Fase 0)
-- Crea las tablas familias, perfiles y materias, un esquema privado con dos
-- funciones auxiliares, y activa las reglas de seguridad por fila (RLS).
--
-- Cómo se usa (ajuste del usuario): pegar este archivo COMPLETO y tal cual en
-- el SQL Editor de Supabase y ejecutarlo. El contenido aquí es idéntico a lo
-- que se pega.
--
-- Notas de diseño:
--  * Las cuentas (adulto y estudiante) viven en auth.users (Supabase Auth).
--    perfiles.id apunta a auth.users(id).
--  * La fila de familias y el perfil del adulto se crean DESDE EL SERVIDOR al
--    registrarse (con la clave secreta / service_role, que se salta la RLS):
--    ver Bloque C. La fecha de aceptación de la política de datos se guarda en
--    perfiles.politica_aceptada_en, también desde el servidor, solo si el
--    adulto aceptó.
--  * Datos mínimos del menor: apodo, grado, año y mes de nacimiento. Nada de
--    documento, dirección, teléfono ni foto.

-- ---------------------------------------------------------------------------
-- 1. Tablas
-- ---------------------------------------------------------------------------

create table public.familias (
  id          uuid primary key default gen_random_uuid(),
  nombre      text,
  creada_por  uuid not null references auth.users (id) on delete cascade,
  creada_en   timestamptz not null default now()
);

create table public.perfiles (
  id                    uuid primary key references auth.users (id) on delete cascade,
  familia_id            uuid not null references public.familias (id) on delete cascade,
  rol                   text not null check (rol in ('adulto', 'estudiante')),
  apodo                 text not null check (char_length(apodo) between 2 and 30),
  grado                 text,
  -- El límite superior es el año actual como literal (2026): una restricción
  -- CHECK no puede llamar a now() (no es inmutable). El servidor revalida que
  -- el año no sea futuro al crear el estudiante.
  anio_nacimiento       int check (anio_nacimiento between 1990 and 2026),
  mes_nacimiento        int check (mes_nacimiento between 1 and 12),
  politica_aceptada_en  timestamptz,
  creado_en             timestamptz not null default now()
);

create table public.materias (
  id      uuid primary key default gen_random_uuid(),
  clave   text unique not null,
  nombre  text not null,
  color   text,
  orden   int not null default 0,
  activa  boolean not null default true
);

-- Índice para acelerar las consultas del adulto sobre los perfiles de su familia.
create index idx_perfiles_familia_id on public.perfiles (familia_id);

-- ---------------------------------------------------------------------------
-- 2. Esquema privado con funciones auxiliares
--    Va en un esquema "privado" que NO se expone por la API (PostgREST solo
--    expone public). Son SECURITY DEFINER para evitar que las políticas de
--    perfiles se consulten a sí mismas en bucle, con search_path vacío y sin
--    permiso de ejecución para anon.
-- ---------------------------------------------------------------------------

create schema if not exists privado;

create or replace function privado.familia_actual()
returns uuid
language sql
stable
security definer
set search_path = ''
as $$
  select familia_id
  from public.perfiles
  where id = (select auth.uid());
$$;

create or replace function privado.es_adulto()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.perfiles
    where id = (select auth.uid())
      and rol = 'adulto'
  );
$$;

-- Permisos: ni public ni anon pueden usar el esquema ni ejecutar las funciones.
-- Solo los usuarios autenticados (que las necesitan dentro de las políticas).
revoke all on schema privado from public;
revoke all on schema privado from anon;
grant usage on schema privado to authenticated;

revoke execute on function privado.familia_actual() from public;
revoke execute on function privado.familia_actual() from anon;
revoke execute on function privado.es_adulto() from public;
revoke execute on function privado.es_adulto() from anon;
grant execute on function privado.familia_actual() to authenticated;
grant execute on function privado.es_adulto() to authenticated;

-- ---------------------------------------------------------------------------
-- 3. Reglas de seguridad por fila (RLS)
-- ---------------------------------------------------------------------------

alter table public.familias enable row level security;
alter table public.perfiles enable row level security;
alter table public.materias enable row level security;

-- perfiles: cada quien lee SU propia fila; además, si es adulto, lee todas las
-- filas de su familia. Un estudiante no ve ni a sus hermanos ni a otras familias.
create policy "perfiles_leer_propio_o_familia_si_adulto"
on public.perfiles
for select
to authenticated
using (
  id = (select auth.uid())
  or (privado.es_adulto() and familia_id = privado.familia_actual())
);

-- perfiles: un usuario puede actualizar SU propia fila (p. ej. su apodo).
-- Crear estudiantes y administrar la familia se hace desde el servidor con la
-- clave secreta, que se salta la RLS.
create policy "perfiles_actualizar_propio"
on public.perfiles
for update
to authenticated
using (id = (select auth.uid()))
with check (id = (select auth.uid()));

-- familias: se lee solo la familia propia.
create policy "familias_leer_la_propia"
on public.familias
for select
to authenticated
using (id = privado.familia_actual());

-- familias: solo el adulto de esa familia puede actualizarla.
create policy "familias_actualizar_si_adulto"
on public.familias
for update
to authenticated
using (id = privado.familia_actual() and privado.es_adulto())
with check (id = privado.familia_actual() and privado.es_adulto());

-- materias: catálogo público de solo lectura (las activas). Lo ven visitantes
-- (rol anon) y usuarios autenticados. Escribir el catálogo solo desde el
-- servidor con la clave secreta (p. ej. la semilla).
create policy "materias_leer_catalogo"
on public.materias
for select
to anon, authenticated
using (activa = true);

-- ---------------------------------------------------------------------------
-- 4. Permisos de tabla y de columna (defensa en profundidad)
--    La RLS decide QUÉ FILAS puede tocar cada quien; estos permisos deciden
--    QUÉ COLUMNAS y qué operaciones. INSERT, DELETE y administrar estudiantes
--    se hacen solo desde el servidor con la clave secreta (service_role), que
--    se salta la RLS y conserva todos sus permisos. Estas revocaciones aplican
--    solo a los roles del navegador: anon y authenticated.
-- ---------------------------------------------------------------------------

-- perfiles: el navegador no inserta, borra, vacía, crea disparadores ni llaves
-- foráneas. El UPDATE amplio se quita y se permite SOLO la columna apodo, para
-- que un estudiante no pueda cambiarse el rol, la familia_id ni la fecha de
-- aceptación de la política. Lo demás se cambia desde el servidor.
revoke insert, delete, truncate, trigger, references on public.perfiles from anon, authenticated;
revoke update on public.perfiles from anon, authenticated;
grant update (apodo) on public.perfiles to authenticated;

-- familias: igual criterio; el adulto solo puede actualizar la columna nombre.
revoke insert, delete, truncate, trigger, references on public.familias from anon, authenticated;
revoke update on public.familias from anon, authenticated;
grant update (nombre) on public.familias to authenticated;

-- materias: desde el navegador es catálogo de solo lectura (ver política RLS);
-- insertar, actualizar o borrar el catálogo solo desde el servidor.
revoke insert, update, delete, truncate, trigger, references on public.materias from anon, authenticated;
