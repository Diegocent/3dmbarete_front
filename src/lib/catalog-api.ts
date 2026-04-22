import type { ProductDTO } from "@/types/product";
import { apiFetch, apiUrl } from "./api";

export async function fetchPublishedProducts(params?: {
  search?: string;
  category?: string;
  loyaltyOnly?: boolean;
}): Promise<{ products: ProductDTO[]; loadError: boolean }> {
  try {
    const sp = new URLSearchParams();
    if (params?.search) sp.set("search", params.search);
    if (params?.category) sp.set("category", params.category);
    if (params?.loyaltyOnly != null) sp.set("loyaltyOnly", String(params.loyaltyOnly));
    const q = sp.toString();
    const path = q ? `/api/products?${q}` : "/api/products";
    const res = await apiFetch(path, { auth: false });
    if (!res.ok) return { products: [], loadError: true };
    const data = (await res.json()) as { products: ProductDTO[] };
    const products = (data.products ?? []).map((p) => ({
      ...p,
      requestQuoteOnly: Boolean(p.requestQuoteOnly),
    }));
    return { products, loadError: false };
  } catch {
    return { products: [], loadError: true };
  }
}

export type PartnerPublic = {
  id: string;
  name: string;
  slug: string;
  description: string;
  location: string | null;
  contactPhone: string | null;
  websiteUrl: string | null;
  imageUrl: string;
};

export async function fetchPublishedPartners(): Promise<{ partners: PartnerPublic[]; loadError: boolean }> {
  try {
    const res = await apiFetch("/api/partners", { auth: false });
    if (!res.ok) return { partners: [], loadError: true };
    const data = (await res.json()) as { partners: PartnerPublic[] };
    return { partners: data.partners ?? [], loadError: false };
  } catch {
    return { partners: [], loadError: true };
  }
}

/** URL absoluta para fetch de búsqueda (apiUrl ya incluye base). */
export function searchApiUrl(query: string): string {
  return apiUrl(`/api/search?q=${encodeURIComponent(query)}`);
}
