-- Semilla · Materias de la Fase 1 (matemáticas y aritmética)
-- Pegar en el SQL Editor de Supabase después de la migración 0001.
-- Es idempotente: si la materia ya existe (misma clave), no la duplica.
-- El color es provisional (azul principal del sistema visual); el diseñador
-- puede ajustarlo luego.

insert into public.materias (clave, nombre, color, orden, activa) values
  ('matematicas', 'Matemáticas', '#1F4FBF', 1, true),
  ('aritmetica',  'Aritmética',  '#1F4FBF', 2, true)
on conflict (clave) do nothing;
