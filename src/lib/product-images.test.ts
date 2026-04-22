import { afterEach, describe, expect, it, vi } from "vitest";
import { resolveProductImageSrc, resolvePublicFileUrl } from "./product-images";

describe("resolvePublicFileUrl", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("reescribe URL absoluta con /uploads/ usando VITE_API_URL", () => {
    vi.stubEnv("VITE_API_URL", "https://api.example");
    vi.stubEnv("DEV", true);
    expect(resolvePublicFileUrl("https://stale-host.example/uploads/products/x.jpg")).toBe(
      "https://api.example/uploads/products/x.jpg",
    );
  });

  it("prefija ruta relativa /uploads/", () => {
    vi.stubEnv("VITE_API_URL", "http://192.168.1.5:3056");
    expect(resolvePublicFileUrl("/uploads/products/doc.jpg")).toBe("http://192.168.1.5:3056/uploads/products/doc.jpg");
  });

  it("deja URL https externa sin /uploads/", () => {
    vi.stubEnv("VITE_API_URL", "https://api.example");
    expect(resolvePublicFileUrl("https://cdn.test/file.jpg")).toBe("https://cdn.test/file.jpg");
  });
});

describe("resolveProductImageSrc", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("usa resolvePublicFileUrl para /uploads/", () => {
    vi.stubEnv("VITE_API_URL", "https://h.test");
    expect(resolveProductImageSrc("/uploads/products/a.jpg")).toBe("https://h.test/uploads/products/a.jpg");
  });
});
