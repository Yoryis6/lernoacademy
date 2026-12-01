import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import tsconfigPaths from "vite-tsconfig-paths";
import { loadEnv } from "vite";

// Carga las variables de .env.local (en local) o de process.env (en CI) para
// que las pruebas que hablan con Supabase tengan las claves. El prefijo "" hace
// que se incluyan todas, no solo las NEXT_PUBLIC_.
export default defineConfig(({ mode }) => ({
  plugins: [tsconfigPaths(), react()],
  test: {
    // Entorno por defecto: node. Las pruebas de componentes que necesiten el
    // DOM pueden marcar su archivo con "// @vitest-environment jsdom".
    environment: "node",
    env: loadEnv(mode, process.cwd(), ""),
    testTimeout: 30000,
    hookTimeout: 60000,
  },
}));
