// Proxy de Next.js 16 (antes se llamaba "middleware"). Corre antes de cada
// peticion, refresca la sesion de Supabase y reescribe las cookies de sesion.
// Patron oficial de @supabase/ssr adaptado al nuevo nombre "proxy" de Next 16.
import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  // Sin variables de entorno no hay sesion que refrescar: seguimos sin tocar nada.
  if (!url || !publishableKey) {
    return response;
  }

  const supabase = createServerClient(url, publishableKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value),
        );
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options),
        );
        // Encabezados anti-cache: evitan que un CDN sirva la sesion de un
        // usuario a otro.
        if (headers) {
          for (const [key, value] of Object.entries(headers)) {
            response.headers.set(key, value);
          }
        }
      },
    },
  });

  // IMPORTANTE: refrescar la sesion antes de devolver la respuesta.
  await supabase.auth.getClaims();

  return response;
}

export const config = {
  // Corre en todas las rutas salvo archivos estaticos e imagenes.
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
