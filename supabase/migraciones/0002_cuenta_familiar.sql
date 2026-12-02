-- Migración 0002 · Cuenta familiar (Fase 0, Bloque C)
-- Añade el código de familia, las restricciones de unicidad para el ingreso del
-- estudiante (código + apodo), la función atómica de registro del adulto y la
-- tabla de control de intentos de ingreso.
--
-- Cómo se usa: pegar este archivo COMPLETO y tal cual en el SQL Editor de
-- Supabase y ejecutarlo (después de 0001). El contenido aquí es idéntico a lo
-- que se pega.
--
-- Precondición verificada: public.familias y public.perfiles tienen 0 filas, así
-- que las restricciones NOT NULL y UNIQUE se crean sin conflicto.

-- ---------------------------------------------------------------------------
-- 1. Código de familia
--    Cada familia tiene un código corto que el adulto ve en su panel y le da al
--    estudiante para iniciar sesión (código + apodo + contraseña), sin escribir
--    el correo sintético. Lo genera la función del punto 3.
-- ---------------------------------------------------------------------------

alter table public.familias add column codigo text;
alter table public.familias add constraint familias_codigo_key unique (codigo);
alter table public.familias alter column codigo set not null;

-- ---------------------------------------------------------------------------
-- 2. Unicidad de (familia_id, apodo) en perfiles
--    El apodo no es único entre familias, pero sí DENTRO de una familia, para
--    que el par (código de familia, apodo) identifique a un único estudiante.
-- ---------------------------------------------------------------------------

alter table public.perfiles
  add constraint perfiles_familia_apodo_key unique (familia_id, apodo);

-- ---------------------------------------------------------------------------
-- 3. Registro atómico del adulto: public.crear_familia_con_adulto
--    Inserta la familia (con un código único generado) y el perfil del adulto
--    en UNA SOLA TRANSACCIÓN. Si algo falla, revierte todo.
--    Va en el esquema public (no privado) porque supabase.rpc() solo alcanza
--    esquemas expuestos por PostgREST. Es SECURITY DEFINER (corre como su dueño,
--    así puede insertar aunque authenticated no pueda) con search_path vacío.
--    EXECUTE se revoca a PUBLIC/anon/authenticated y se concede solo a
--    service_role: únicamente el servidor con la clave secreta la llama.
-- ---------------------------------------------------------------------------

create or replace function public.crear_familia_con_adulto(
  p_adulto_id uuid,
  p_nombre_familia text,
  p_apodo text,
  p_politica_aceptada_en timestamptz
)
returns table (familia_id uuid, codigo text)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_codigo text;
  v_familia_id uuid;
  v_alfabeto text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; -- sin 0, O, 1, I, L
  v_intentos int := 0;
begin
  -- Genera un código único de 6 caracteres; reintenta si choca.
  loop
    v_codigo := '';
    for i in 1..6 loop
      v_codigo := v_codigo
        || substr(v_alfabeto, 1 + floor(random() * length(v_alfabeto))::int, 1);
    end loop;
    exit when not exists (
      select 1 from public.familias f where f.codigo = v_codigo
    );
    v_intentos := v_intentos + 1;
    if v_intentos > 50 then
      raise exception 'No se pudo generar un codigo de familia unico';
    end if;
  end loop;

  insert into public.familias (nombre, creada_por, codigo)
  values (p_nombre_familia, p_adulto_id, v_codigo)
  returning id into v_familia_id;

  insert into public.perfiles (id, familia_id, rol, apodo, politica_aceptada_en)
  values (p_adulto_id, v_familia_id, 'adulto', p_apodo, p_politica_aceptada_en);

  return query select v_familia_id, v_codigo;
end;
$$;

revoke execute on function
  public.crear_familia_con_adulto(uuid, text, text, timestamptz)
  from public, anon, authenticated;
grant execute on function
  public.crear_familia_con_adulto(uuid, text, text, timestamptz)
  to service_role;

-- ---------------------------------------------------------------------------
-- 4. Control de intentos de ingreso del estudiante
--    El servidor registra aquí cada intento fallido de ingreso (por código+apodo
--    y/o IP) y cuenta los recientes para bloquear temporalmente tras varios
--    fallos. Solo el servidor (service_role) la usa; RLS activada sin políticas
--    y permisos revocados al navegador.
-- ---------------------------------------------------------------------------

create table public.intentos_ingreso (
  id        uuid primary key default gen_random_uuid(),
  clave     text not null,        -- objetivo del intento (código+apodo normalizado o IP)
  creado_en timestamptz not null default now()
);

create index intentos_ingreso_clave_creado_idx
  on public.intentos_ingreso (clave, creado_en);

alter table public.intentos_ingreso enable row level security;
-- Sin políticas: ni anon ni authenticated pueden leer o escribir. Solo el
-- servidor con la clave secreta (service_role, que se salta la RLS).
revoke all on public.intentos_ingreso from anon, authenticated;
