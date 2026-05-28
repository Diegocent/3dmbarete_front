import { apiFetch, readApiError, readApiErrorDetails } from "./api";
import type { AdminProduct, AdminUserRow, LoyaltyCodeRow, OrderAdminRow, PartnerCompanyRow } from "@/types/models";

async function jsonOrMessage(res: Response): Promise<{ ok: true } | { ok: false; error: string }> {
  if (res.ok) return { ok: true as const };
  return { ok: false as const, error: await readApiError(res) };
}

async function jsonOrMessageWithField(
  res: Response,
): Promise<{ ok: true } | { ok: false; error: string; field?: string }> {
  if (res.ok) return { ok: true as const };
  const { message, field } = await readApiErrorDetails(res);
  return { ok: false as const, error: message, field };
}

export async function adminFetchProducts(): Promise<AdminProduct[]> {
  const res = await apiFetch("/api/admin/products");
  if (!res.ok) throw new Error(await readApiError(res));
  const data = (await res.json()) as { products: AdminProduct[] };
  return data.products ?? [];
}

export async function adminCreateProduct(
  body: object,
): Promise<{ ok: true } | { ok: false; error: string; field?: string }> {
  const res = await apiFetch("/api/admin/products", { method: "POST", body: JSON.stringify(body) });
  return jsonOrMessageWithField(res);
}

export async function adminUpdateProduct(
  id: string,
  body: object,
): Promise<{ ok: true } | { ok: false; error: string; field?: string }> {
  const res = await apiFetch(`/api/admin/products/${id}`, { method: "PATCH", body: JSON.stringify(body) });
  return jsonOrMessageWithField(res);
}

export async function adminDeleteProduct(id: string): Promise<{ ok: true } | { ok: false; error: string }> {
  const res = await apiFetch(`/api/admin/products/${id}`, { method: "DELETE" });
  return jsonOrMessage(res);
}

export async function adminFetchOrders(): Promise<OrderAdminRow[]> {
  const res = await apiFetch("/api/admin/orders");
  if (!res.ok) throw new Error(await readApiError(res));
  const data = (await res.json()) as { orders: OrderAdminRow[] };
  return data.orders ?? [];
}

export async function adminUpdateOrderStatus(
  orderId: string,
  status: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const res = await apiFetch(`/api/admin/orders/${orderId}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
  return jsonOrMessage(res);
}

export async function adminFetchUsers(): Promise<AdminUserRow[]> {
  const res = await apiFetch("/api/admin/users");
  if (!res.ok) throw new Error(await readApiError(res));
  const data = (await res.json()) as { users: AdminUserRow[] };
  return data.users ?? [];
}

export async function adminUpdateUserRole(
  userId: string,
  role: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const res = await apiFetch(`/api/admin/users/${userId}/role`, {
    method: "PATCH",
    body: JSON.stringify({ role }),
  });
  return jsonOrMessage(res);
}

export async function adminSetUserPassword(
  userId: string,
  newPassword: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const res = await apiFetch(`/api/admin/users/${userId}/password`, {
    method: "PATCH",
    body: JSON.stringify({ newPassword }),
  });
  return jsonOrMessage(res);
}

export async function adminFetchLoyaltyCodes(): Promise<LoyaltyCodeRow[]> {
  const res = await apiFetch("/api/admin/loyalty-codes");
  if (!res.ok) throw new Error(await readApiError(res));
  const data = (await res.json()) as { codes: LoyaltyCodeRow[] };
  return data.codes ?? [];
}

export async function adminCreateLoyaltyCodes(
  quantity: number,
  validityDays = 90,
  isActive = true,
): Promise<{ ok: true; codes: string[] } | { ok: false; error: string }> {
  const res = await apiFetch("/api/admin/loyalty-codes", {
    method: "POST",
    body: JSON.stringify({ quantity, validityDays, isActive }),
  });
  if (!res.ok) return { ok: false, error: await readApiError(res) };
  const data = (await res.json()) as { codes?: string[] };
  return { ok: true, codes: data.codes ?? [] };
}

export async function adminDeleteLoyaltyCode(id: string): Promise<{ ok: true } | { ok: false; error: string }> {
  const res = await apiFetch(`/api/admin/loyalty-codes/${id}`, { method: "DELETE" });
  return jsonOrMessage(res);
}

export async function adminUpdateLoyaltyCode(
  id: string,
  body: { isActive?: boolean; validityDays?: number },
): Promise<{ ok: true } | { ok: false; error: string }> {
  const res = await apiFetch(`/api/admin/loyalty-codes/${id}`, {
    method: "PATCH",
    body: JSON.stringify(body),
  });
  return jsonOrMessage(res);
}

export async function adminFetchPartners(): Promise<PartnerCompanyRow[]> {
  const res = await apiFetch("/api/admin/partners");
  if (!res.ok) throw new Error(await readApiError(res));
  const data = (await res.json()) as { partners: PartnerCompanyRow[] };
  return data.partners ?? [];
}

export async function adminCreatePartner(body: object): Promise<{ ok: true } | { ok: false; error: string }> {
  const res = await apiFetch("/api/admin/partners", { method: "POST", body: JSON.stringify(body) });
  return jsonOrMessage(res);
}

export async function adminUpdatePartner(
  id: string,
  body: object,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const res = await apiFetch(`/api/admin/partners/${id}`, { method: "PATCH", body: JSON.stringify(body) });
  return jsonOrMessage(res);
}

export async function adminDeletePartner(id: string): Promise<{ ok: true } | { ok: false; error: string }> {
  const res = await apiFetch(`/api/admin/partners/${id}`, { method: "DELETE" });
  return jsonOrMessage(res);
}

export async function adminFetchSiteConfig(): Promise<{ heroImageUrl: string | null }> {
  const res = await apiFetch("/api/admin/site-config");
  if (!res.ok) throw new Error(await readApiError(res));
  return (await res.json()) as { heroImageUrl: string | null };
}

export async function adminPatchSiteConfig(
  body: { heroImageUrl?: string | null },
): Promise<{ ok: true } | { ok: false; error: string }> {
  const res = await apiFetch("/api/admin/site-config", { method: "PATCH", body: JSON.stringify(body) });
  return jsonOrMessage(res);
}

export async function adminUploadFile(file: File, kind: "image", scope?: "products" | "partners" | "site"): Promise<string> {
  const fd = new FormData();
  fd.set("file", file);
  fd.set("kind", kind);
  if (scope) fd.set("scope", scope);
  const res = await apiFetch("/api/panel/upload", { method: "POST", body: fd });
  const data = (await res.json()) as { url?: string; error?: string };
  if (!res.ok) throw new Error(data.error ?? "Error al subir");
  if (!data.url) throw new Error("Respuesta inválida");
  return data.url;
}
