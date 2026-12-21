// Proxy de Next.js 16 (antes se llamaba "middleware"). Corre antes de cada
// peticion y hace dos cosas:
//  1. Arma la Politica de Seguridad de Contenido (CSP) con un "nonce" nuevo en
//     cada peticion: solo corren los scripts que Next.js marca con ese nonce.
//     Patron oficial de Next.js 16 (guia "Content Security Policy").
//  2. Refresca la sesion de Supabase y reescribe las cookies de sesion
//     (patron oficial de @supabase/ssr adaptado al nombre "proxy").
// Las demas cabeceras de seguridad (HSTS, nosniff, etc.) estan en next.config.ts.
import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";

// CSP con nonce. Supabase se suma a connect-src porque el navegador habla con
// el (inicio de sesion y datos). Si se agrega otro servicio externo, va aqui.
function politicaDeSeguridad(nonce: string, supabaseUrl: string | undefined) {
  const esDesarrollo = process.env.NODE_ENV === "development";
  const supabase = supabaseUrl ? new URL(supabaseUrl).origin : "";
  const supabaseWs = supabase.replace(/^https:/, "wss:");
  return `
    default-src 'self';
    script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${esDesarrollo ? " 'unsafe-eval'" : ""};
    style-src 'self' 'nonce-${nonce}';
    img-src 'self' blob: data:;
    font-src 'self';
    connect-src 'self' ${supabase} ${supabaseWs};
    object-src 'none';
    base-uri 'self';
    form-action 'self';
    frame-ancestors 'none';
    manifest-src 'self';
    ${esDesarrollo ? "" : "upgrade-insecure-requests;"}
  `
    .replace(/\s{2,}/g, " ")
    .trim();
}

export async function proxy(request: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  const csp = politicaDeSeguridad(nonce, url);

  // Next.js lee el nonce de la cabecera CSP de la PETICION y lo pone solo en
  // sus scripts; por eso va en la peticion y tambien en la respuesta.
  request.headers.set("x-nonce", nonce);
  request.headers.set("Content-Security-Policy", csp);

  const siguiente = () => {
    const r = NextResponse.next({ request });
    r.headers.set("Content-Security-Policy", csp);
    return r;
  };

  let response = siguiente();

  // Sin variables de entorno no hay sesion que refrescar.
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
        response = siguiente();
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
