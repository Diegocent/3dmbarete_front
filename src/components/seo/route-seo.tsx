"use client";

import { useEffect } from "react";
import { useLocation } from "react-router-dom";

const SITE_URL = "https://3dmbarete.com.py";
const DEFAULT_IMAGE = `${SITE_URL}/images/logo-color.png`;

type SeoMeta = {
  title: string;
  description: string;
  canonicalPath: string;
  robots?: string;
};

function byPath(pathname: string, search: string): SeoMeta {
  if (pathname === "/productos") {
    const sp = new URLSearchParams(search);
    if (sp.get("filtro") === "fieles") {
      return {
        title: "Clientes fieles | 3D Mbarete",
        description:
          "Accedé a productos y beneficios para clientes fieles dentro del catálogo de 3D Mbarete.",
        canonicalPath: "/productos",
      };
    }
    return {
      title: "Productos de impresión 3D | 3D Mbarete",
      description:
        "Catálogo de impresoras 3D, filamentos, resinas, repuestos y accesorios con soporte técnico en Paraguay.",
      canonicalPath: "/productos",
    };
  }
  if (pathname === "/empresas") {
    return {
      title: "Empresas aliadas | 3D Mbarete",
      description: "Conocé empresas y aliados del ecosistema de impresión 3D con 3D Mbarete.",
      canonicalPath: "/empresas",
    };
  }
  if (pathname === "/sobre-nosotros") {
    return {
      title: "Sobre nosotros y soporte | 3D Mbarete",
      description:
        "Conocé al equipo 3D Mbarete: asistencia técnica, capacitación, calibración y mantenimiento.",
      canonicalPath: "/sobre-nosotros",
    };
  }
  if (pathname === "/contacto") {
    return {
      title: "Contacto y presupuestos | 3D Mbarete",
      description:
        "Solicitá presupuestos y soporte técnico en 3D Mbarete. Respondemos consultas sobre impresión 3D en Paraguay.",
      canonicalPath: "/contacto",
    };
  }
  if (pathname === "/login" || pathname === "/registro") {
    return {
      title: "Acceso de clientes | 3D Mbarete",
      description: "Ingresá o creá tu cuenta en 3D Mbarete para compras y beneficios de clientes fieles.",
      canonicalPath: "/login",
      robots: "noindex,follow",
    };
  }
  if (pathname.startsWith("/admin")) {
    return {
      title: "Panel administrativo | 3D Mbarete",
      description: "Acceso al panel administrativo de 3D Mbarete.",
      canonicalPath: "/admin/login",
      robots: "noindex,nofollow",
    };
  }
  return {
    title: "3D Mbarete — Impresión 3D y soporte",
    description: "Impresoras 3D, filamentos, resinas, repuestos y asistencia técnica.",
    canonicalPath: "/",
  };
}

function upsertMeta(selector: string, attrs: Record<string, string>, content: string): void {
  const head = document.head;
  let el = head.querySelector<HTMLMetaElement>(selector);
  if (!el) {
    el = document.createElement("meta");
    Object.entries(attrs).forEach(([k, v]) => el!.setAttribute(k, v));
    head.appendChild(el);
  }
  el.setAttribute("content", content);
}

export function RouteSeo() {
  const { pathname, search } = useLocation();

  useEffect(() => {
    const meta = byPath(pathname, search);
    const canonicalUrl = `${SITE_URL}${meta.canonicalPath}`;

    document.title = meta.title;
    upsertMeta('meta[name="description"]', { name: "description" }, meta.description);
    upsertMeta('meta[name="robots"]', { name: "robots" }, meta.robots ?? "index,follow");
    upsertMeta('meta[property="og:type"]', { property: "og:type" }, "website");
    upsertMeta('meta[property="og:site_name"]', { property: "og:site_name" }, "3D Mbarete");
    upsertMeta('meta[property="og:title"]', { property: "og:title" }, meta.title);
    upsertMeta('meta[property="og:description"]', { property: "og:description" }, meta.description);
    upsertMeta('meta[property="og:url"]', { property: "og:url" }, canonicalUrl);
    upsertMeta('meta[property="og:image"]', { property: "og:image" }, DEFAULT_IMAGE);
    upsertMeta('meta[name="twitter:card"]', { name: "twitter:card" }, "summary_large_image");
    upsertMeta('meta[name="twitter:title"]', { name: "twitter:title" }, meta.title);
    upsertMeta('meta[name="twitter:description"]', { name: "twitter:description" }, meta.description);
    upsertMeta('meta[name="twitter:image"]', { name: "twitter:image" }, DEFAULT_IMAGE);

    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.setAttribute("rel", "canonical");
      document.head.appendChild(canonical);
    }
    canonical.setAttribute("href", canonicalUrl);

    const orgId = "ldjson-org-website";
    let script = document.getElementById(orgId) as HTMLScriptElement | null;
    if (!script) {
      script = document.createElement("script");
      script.id = orgId;
      script.type = "application/ld+json";
      document.head.appendChild(script);
    }
    script.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "Organization",
          "@id": `${SITE_URL}/#organization`,
          name: "3D Mbarete",
          url: SITE_URL,
          logo: `${SITE_URL}/images/logo-color.png`,
        },
        {
          "@type": "WebSite",
          "@id": `${SITE_URL}/#website`,
          url: SITE_URL,
          name: "3D Mbarete",
          publisher: { "@id": `${SITE_URL}/#organization` },
          inLanguage: "es-PY",
        },
      ],
    });
  }, [pathname, search]);

  return null;
}
