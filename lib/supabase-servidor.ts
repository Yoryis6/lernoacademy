// Cliente de Supabase para el servidor (Componentes de Servidor, rutas y
// acciones de servidor). Lee y escribe la sesion del usuario en las cookies con
// @supabase/ssr. Usa la clave publicable; la RLS protege los datos segun el
// usuario de la sesion. Hay que crear un cliente nuevo en cada peticion.
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";

export async function createServerSupabaseClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !publishableKey) {
    throw new Error(
      "Faltan NEXT_PUBLIC_SUPABASE_URL o NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY. Revisa tu .env.local.",
    );
  }

  const cookieStore = await cookies();

  return createServerClient(url, publishableKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options),
          );
        } catch {
          // Si se llama desde un Componente de Servidor no se pueden escribir
          // cookies: no pasa nada, porque proxy.ts refresca la sesion en cada
          // peticion.
        }
      },
    },
  });
}
