# Checklist Google Search Console (3dmbarete.com.py)

## 1) Verificar propiedad

- Entrar a [Google Search Console](https://search.google.com/search-console).
- Agregar propiedad de dominio: `3dmbarete.com.py`.
- Completar validación DNS (TXT) en tu proveedor de dominio.

## 2) Enviar sitemap

- En Search Console -> `Sitemaps` -> agregar:
  - `https://3dmbarete.com.py/sitemap.xml`

## 3) Revisar robots

- Probar en navegador:
  - `https://3dmbarete.com.py/robots.txt`
  - `https://3dmbarete.com.py/sitemap.xml`

## 4) Solicitar indexación inicial

- Usar `Inspección de URL` para:
  - `/`
  - `/productos`
  - `/empresas`
  - `/sobre-nosotros`
  - `/contacto`
- Solicitar indexación en cada una.

## 5) Monitoreo semanal

- Cobertura / páginas no indexadas.
- Core Web Vitals.
- Consultas y CTR (Rendimiento).
- Corregir URLs con `noindex` inesperado o canonicals erróneos.
