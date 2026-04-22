const TOKEN_KEY = "mbarete.api.jwt";

export function getApiBase(): string {
  const v = (import.meta.env.VITE_API_URL as string | undefined)?.trim();
  if (v) return v.replace(/\/$/, "");
  /** En `vite dev`, rutas relativas `/api` pasan por el proxy → mismo origen, sin pelearse con CORS ni el puerto de Vite. */
  if (import.meta.env.DEV) return "";
  console.warn("[api] VITE_API_URL no está definida; en producción configurá la URL del API.");
  return "";
}

export function apiUrl(path: string): string {
  const p = path.startsWith("/") ? path : `/${path}`;
  const b = getApiBase();
  return b ? `${b}${p}` : p;
}

export function getStoredToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setStoredToken(token: string | null): void {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    /* ignore */
  }
}

type ApiFetchInit = RequestInit & { auth?: boolean };

export async function apiFetch(path: string, init: ApiFetchInit = {}): Promise<Response> {
  const headers = new Headers(init.headers);
  const useAuth = init.auth !== false;
  if (useAuth) {
    const t = getStoredToken();
    if (t) headers.set("Authorization", `Bearer ${t}`);
  }
  if (init.body && !(init.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  return fetch(apiUrl(path), { ...init, headers });
}

export async function readApiError(res: Response): Promise<string> {
  const raw = await res.text();
  if (!raw) return res.statusText || "Error";
  try {
    const j = JSON.parse(raw) as { message?: string; error?: string };
    return j.message || j.error || raw;
  } catch {
    return raw;
  }
}

/** Igual que `readApiError`, pero conserva `field` si el API lo envía (validación Zod en admin). */
export async function readApiErrorDetails(res: Response): Promise<{ message: string; field?: string }> {
  const raw = await res.text();
  if (!raw) return { message: res.statusText || "Error" };
  try {
    const j = JSON.parse(raw) as { message?: string; error?: string; field?: string };
    const message = j.message || j.error || raw;
    const field = typeof j.field === "string" && j.field.length > 0 ? j.field : undefined;
    return { message, field };
  } catch {
    return { message: raw };
  }
}
