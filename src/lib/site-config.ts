import { apiUrl } from "./api";

export type SiteConfigDto = { heroImageUrl: string | null };

export async function fetchPublicSiteConfig(): Promise<SiteConfigDto> {
  try {
    const res = await fetch(apiUrl("/api/site-config"));
    if (!res.ok) return { heroImageUrl: null };
    return (await res.json()) as SiteConfigDto;
  } catch {
    return { heroImageUrl: null };
  }
}
