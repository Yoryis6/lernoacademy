import "server-only";
// Cliente de Supabase con la clave SECRETA (service_role / sb_secret).
// Da acceso TOTAL y se salta la RLS. SOLO servidor: el import "server-only"
// hace FALLAR la compilacion si alguien intenta importar este archivo desde
// codigo que corre en el navegador.
// Se usa unicamente para operaciones privilegiadas (por ejemplo, crear la
// cuenta de un estudiante). No persiste sesion.
import { createClient } from "@supabase/supabase-js";

export function createAdminSupabaseClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secretKey = process.env.SUPABASE_SECRET_KEY;

  if (!url || !secretKey) {
    throw new Error(
      "Faltan NEXT_PUBLIC_SUPABASE_URL o SUPABASE_SECRET_KEY. Revisa tu .env.local.",
    );
  }

  return createClient(url, secretKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}
