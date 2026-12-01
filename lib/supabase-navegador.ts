// Cliente de Supabase para el navegador.
// Usa SOLO la clave publicable (NEXT_PUBLIC_*), segura de exponer porque las
// reglas de seguridad por fila (RLS) limitan lo que puede leer o escribir.
import { createBrowserClient } from "@supabase/ssr";

export function createBrowserSupabaseClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !publishableKey) {
    throw new Error(
      "Faltan NEXT_PUBLIC_SUPABASE_URL o NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY. Revisa tu .env.local.",
    );
  }

  return createBrowserClient(url, publishableKey);
}
