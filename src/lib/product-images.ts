import { getApiBase } from "./api";

const PLACEHOLDER = "/images/placeholder.svg";

/**
 * Devuelve la ruta pública `/uploads/...` aunque `raw` venga como URL absoluta
 * (el API puede haber guardado URL completa; el navegador debe pedir el archivo usando `VITE_API_URL` / `getApiBase()`).
 */
function uploadsPublicPath(raw: string): string | null {
  const t = raw.trim();
  if (t.startsWith("/uploads/")) {
    try {
      return new URL(t, "https://example.invalid").pathname;
    } catch {
      return t.split("?")[0] || null;
    }
  }
  if (/^https?:\/\//i.test(t)) {
    try {
      const u = new URL(t);
      if (u.pathname.startsWith("/uploads/")) return `${u.pathname}${u.search}`;
    } catch {
      return null;
    }
  }
  return null;
}

/**
 * URL final para archivos del API bajo `/uploads/` (imágenes) y URLs externas https.
 * Usa `VITE_API_URL` (misma base que el resto del front). Vacío si no hay valor usable.
 */
export function resolvePublicFileUrl(raw: string | null | undefined): string {
  const t = typeof raw === "string" ? raw.trim() : "";
  if (!t) return "";
  if (t.startsWith("data:")) return t;

  const uploadPath = uploadsPublicPath(t);
  if (uploadPath) {
    const base = getApiBase();
    return base ? `${base.replace(/\/$/, "")}${uploadPath}` : uploadPath;
  }

  if (/^https?:\/\//i.test(t)) return t;
  return t;
}

export function resolveProductImageSrc(raw: string | null | undefined): string {
  const t = typeof raw === "string" ? raw.trim() : "";
  if (!t) return PLACEHOLDER;
  if (t.startsWith("data:image/")) return t;

  const resolved = resolvePublicFileUrl(t);
  if (resolved) return resolved;

  if (t.startsWith("/")) return t;
  return PLACEHOLDER;
}

export function productImageUnoptimized(_src: string): boolean {
  return true;
}
