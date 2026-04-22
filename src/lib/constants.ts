export const SITE_CONTENT_MAX = "mx-auto w-full max-w-6xl px-4 sm:px-6";

export const PRODUCT_CATEGORIES = ["MAQUINA", "MATERIAL", "REPUESTO"] as const;
export type ProductCategory = (typeof PRODUCT_CATEGORIES)[number];

export const CATEGORY_LABELS: Record<ProductCategory, string> = {
  MAQUINA: "Impresoras y equipos",
  MATERIAL: "Materiales de impresión",
  REPUESTO: "Repuestos",
};

export const LOYALTY_CODE_VALIDITY_DAYS = 30;
export const LOYALTY_ACCESS_DAYS = 90;

export const DEMO_PRODUCT_IMAGES = [
  "/images/product-1.jpeg",
  "/images/product-2.jpeg",
  "/images/product-3.jpeg",
  "/images/product-4.jpeg",
  "/images/product-5.jpeg",
] as const;
