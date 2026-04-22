import { describe, expect, it } from "vitest";
import { sanitizeInternalCallbackUrl } from "@/lib/auth-callback-url";

describe("sanitizeInternalCallbackUrl", () => {
  it("acepta rutas internas", () => {
    expect(sanitizeInternalCallbackUrl("/admin", "/admin")).toBe("/admin");
    expect(sanitizeInternalCallbackUrl("/admin/productos", "/admin")).toBe("/admin/productos");
  });

  it("rechaza externos y protocol-relative", () => {
    expect(sanitizeInternalCallbackUrl("//evil.com", "/admin")).toBe("/admin");
    expect(sanitizeInternalCallbackUrl("https://evil.com", "/admin")).toBe("/admin");
  });

  it("usa fallback si viene vacío o null", () => {
    expect(sanitizeInternalCallbackUrl(null, "/")).toBe("/");
    expect(sanitizeInternalCallbackUrl("   ", "/admin")).toBe("/admin");
  });
});
