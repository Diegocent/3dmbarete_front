import type { SessionUser } from "@/lib/session-user";

export function isLoyaltyActive(expiresIso?: string | null): boolean {
  if (!expiresIso) return false;
  const t = new Date(expiresIso).getTime();
  if (Number.isNaN(t)) return false;
  return t > Date.now();
}

export type LoyaltyCartBarState = "loading" | "need-login" | "need-code" | "ok";

/**
 * Página clientes fieles: quién puede agregar al carrito.
 * Los administradores usan la misma sesión JWT que la tienda; no llevan código de fidelidad en la cuenta.
 */
export function loyaltyCartBarForFieles(
  status: "loading" | "authenticated" | "unauthenticated",
  user: SessionUser | null,
): LoyaltyCartBarState {
  if (status === "loading") return "loading";
  if (!user) return "need-login";
  if (user.role === "ADMIN") return "ok";
  if (!isLoyaltyActive(user.loyaltyExpiresAt)) return "need-code";
  return "ok";
}
