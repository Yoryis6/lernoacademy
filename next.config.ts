import type { NextConfig } from "next";

// Cabeceras de seguridad para todas las rutas (mismo nivel que TYGUAS y la
// plantilla de sitios, 20/12/2026). La CSP va en proxy.ts porque necesita un
// "nonce" nuevo en cada peticion.
const cabecerasDeSeguridad = [
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value:
      "camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()",
  },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
];

const nextConfig: NextConfig = {
  // No anunciar "X-Powered-By: Next.js" (no da pistas a quien busca fallas).
  poweredByHeader: false,
  async headers() {
    // Las páginas de cuenta e ingreso son privadas: fuera de los buscadores
    // (también en app/robots.txt). Next.js ya les pone Cache-Control no-store
    // por ser dinámicas.
    const privada = [{ key: "X-Robots-Tag", value: "noindex, nofollow" }];
    return [
      { source: "/:path*", headers: cabecerasDeSeguridad },
      { source: "/cuenta/:path*", headers: privada },
      { source: "/ingresar/:path*", headers: privada },
      { source: "/api/:path*", headers: privada },
    ];
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
