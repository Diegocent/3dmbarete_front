import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { searchApiUrl } from "@/lib/catalog-api";

describe("searchApiUrl", () => {
  it("codifica el query", () => {
    expect(searchApiUrl("PLA+")).toContain(encodeURIComponent("PLA+"));
    expect(searchApiUrl("PLA+")).toMatch(/^https:\/\/api\.test\/api\/search\?q=/);
  });
});

describe("fetchPublishedProducts", () => {
  beforeEach(() => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          products: [
            {
              id: "1",
              category: "MATERIAL",
              name: "X",
              slug: "x",
              shortDesc: "sd",
              description: "d".repeat(12),
              images: [],
              specsFileUrl: null,
              technicalTip: null,
              priceCents: 100,
              stock: 1,
              loyaltyOnly: false,
              requestQuoteOnly: false,
            },
          ],
        }),
      }),
    );
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("devuelve productos cuando la API responde ok", async () => {
    const { fetchPublishedProducts } = await import("@/lib/catalog-api");
    const r = await fetchPublishedProducts({ search: "x" });
    expect(r.loadError).toBe(false);
    expect(r.products).toHaveLength(1);
    expect(r.products[0].name).toBe("X");
  });
});
