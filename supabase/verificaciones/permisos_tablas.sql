-- Verificación de permisos de tabla (Fase 0, Bloque D).
-- Confirma que los roles del navegador (anon y authenticated) NO pueden hacer
-- TRUNCATE, INSERT ni DELETE en las tablas base. Todas las columnas de
-- resultado deben dar "false".
--
-- Es NO destructiva: consulta los privilegios con has_table_privilege en lugar
-- de intentar un TRUNCATE real (que, de existir el permiso, borraría datos).
--
-- Ejecutar en el SQL Editor de Supabase y guardar el resultado en la evidencia
-- (docs/EVIDENCIAS/etapa-0.md).
select rol.rolname as rol,
       t.tabla,
       has_table_privilege(rol.rolname, 'public.' || t.tabla, 'TRUNCATE') as puede_truncate,
       has_table_privilege(rol.rolname, 'public.' || t.tabla, 'INSERT')   as puede_insert,
       has_table_privilege(rol.rolname, 'public.' || t.tabla, 'DELETE')   as puede_delete
from (values ('familias'), ('perfiles'), ('materias')) as t(tabla)
cross join (values ('anon'), ('authenticated')) as rol(rolname)
order by rol.rolname, t.tabla;
