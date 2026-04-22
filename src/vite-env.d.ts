/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_URL?: string;
  /** Si el sitio no está en la raíz del dominio (ej. /tienda/), definí `/tienda/` (con barras). */
  readonly VITE_BASE_PATH?: string;
  readonly VITE_PUBLIC_CONTACT_EMAIL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
