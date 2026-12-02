-- Migración 0003 · Apodo sin distinguir mayúsculas (Fase 0, Bloque C)
-- Reemplaza la unicidad exacta de (familia_id, apodo), creada en 0002, por una
-- unicidad que NO distingue mayúsculas: dentro de una familia, «Pato» y «pato»
-- son el mismo apodo. El servidor también buscará el apodo sin distinguir
-- mayúsculas al iniciar sesión el estudiante (código de familia + apodo).
--
-- Pegar COMPLETO y tal cual en el SQL Editor de Supabase (después de 0002).
-- Precondición: public.perfiles tiene 0 filas, así que el índice se crea sin
-- conflicto.

-- Quita la restricción única exacta creada en 0002.
alter table public.perfiles drop constraint perfiles_familia_apodo_key;

-- Unicidad por (familia_id, apodo en minúsculas).
create unique index perfiles_familia_apodo_key
  on public.perfiles (familia_id, lower(apodo));
