import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { isLoyaltyActive, loyaltyCartBarForFieles } from "@/lib/loyalty";
import type { SessionUser } from "@/lib/session-user";

describe("isLoyaltyActive", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-15T12:00:00Z"));
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("retorna false si no hay fecha", () => {
    expect(isLoyaltyActive(undefined)).toBe(false);
    expect(isLoyaltyActive(null)).toBe(false);
  });

  it("retorna false si la fecha es inválida", () => {
    expect(isLoyaltyActive("no-es-fecha")).toBe(false);
  });

  it("retorna true si la vigencia es futura", () => {
    expect(isLoyaltyActive("2026-06-01T00:00:00.000Z")).toBe(true);
  });

  it("retorna false si ya venció", () => {
    expect(isLoyaltyActive("2025-12-01T00:00:00.000Z")).toBe(false);
  });
});

const baseUser = (over: Partial<SessionUser>): SessionUser => ({
  id: "u1",
  email: "a@b.com",
  name: null,
  role: "CUSTOMER",
  loyaltyExpiresAt: null,
  ...over,
});

describe("loyaltyCartBarForFieles", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-15T12:00:00Z"));
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("loading mientras llega la sesión", () => {
    expect(loyaltyCartBarForFieles("loading", null)).toBe("loading");
  });

  it("sin usuario pide login", () => {
    expect(loyaltyCartBarForFieles("unauthenticated", null)).toBe("need-login");
  });

  it("cliente sin vigencia pide código", () => {
    expect(loyaltyCartBarForFieles("authenticated", baseUser({ loyaltyExpiresAt: null }))).toBe("need-code");
    expect(loyaltyCartBarForFieles("authenticated", baseUser({ loyaltyExpiresAt: "2025-12-01T00:00:00.000Z" }))).toBe(
      "need-code",
    );
  });

  it("cliente con vigencia futura puede comprar", () => {
    expect(loyaltyCartBarForFieles("authenticated", baseUser({ loyaltyExpiresAt: "2026-06-01T00:00:00.000Z" }))).toBe(
      "ok",
    );
  });

  it("admin puede comprar sin código de fidelidad", () => {
    expect(loyaltyCartBarForFieles("authenticated", baseUser({ role: "ADMIN", loyaltyExpiresAt: null }))).toBe("ok");
  });
});
