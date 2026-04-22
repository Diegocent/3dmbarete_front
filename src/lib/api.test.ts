import { describe, expect, it, beforeEach } from "vitest";
import { apiUrl, getStoredToken, readApiError, setStoredToken } from "@/lib/api";

describe("apiUrl", () => {
  it("concatena la base sin barra final con el path", () => {
    expect(apiUrl("/api/health")).toBe("https://api.test/api/health");
    expect(apiUrl("api/x")).toBe("https://api.test/api/x");
  });
});

describe("token en localStorage", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("getStoredToken devuelve null si no hay token", () => {
    expect(getStoredToken()).toBeNull();
  });

  it("setStoredToken y getStoredToken persisten el valor", () => {
    setStoredToken("abc");
    expect(getStoredToken()).toBe("abc");
    setStoredToken(null);
    expect(getStoredToken()).toBeNull();
  });
});

describe("readApiError", () => {
  it("lee message o error del JSON", async () => {
    const res = new Response(JSON.stringify({ message: "Falló" }), { status: 400 });
    expect(await readApiError(res)).toBe("Falló");
  });

  it("usa statusText si el cuerpo está vacío", async () => {
    const res = new Response("", { status: 502, statusText: "Bad Gateway" });
    expect(await readApiError(res)).toBe("Bad Gateway");
  });
});
