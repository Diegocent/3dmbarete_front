import path from "path";
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

function viteBasePath(raw: string | undefined): string {
  const t = (raw ?? "").trim();
  if (!t || t === "/") return "/";
  const start = t.startsWith("/") ? t : `/${t}`;
  return start.endsWith("/") ? start : `${start}/`;
}

export default defineConfig(({ command, mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const apiUrl = (env.VITE_API_URL || "").trim();
  if (command === "build" && mode === "production" && !apiUrl) {
    throw new Error(
      "VITE_API_URL es obligatoria para `npm run build`. Copiá `front/.env.production.example` a `.env.production` " +
        "(o `.env`), poné la URL HTTPS pública de tu API Express (sin barra final) y volvé a compilar. " +
        "En hosting estático no existe `.env` en el servidor: el valor queda fijo dentro del JS al buildear."
    );
  }
  const proxyTarget = apiUrl.replace(/\/$/, "");

  return {
    base: viteBasePath(env.VITE_BASE_PATH),
    plugins: [react()],
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
    },
    server: {
      port: 5173,
      // Solo en dev: si definís `VITE_API_URL` en `.env`, `/api` y `/uploads` se proxean a ese API.
      ...(proxyTarget
        ? {
            proxy: {
              "/api": { target: proxyTarget, changeOrigin: true },
              "/uploads": { target: proxyTarget, changeOrigin: true },
            },
          }
        : {}),
    },
  };
});
