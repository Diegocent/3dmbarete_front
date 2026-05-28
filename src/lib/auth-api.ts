import { apiFetch, readApiError } from "./api";

export async function changeOwnPassword(body: {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}): Promise<{ ok: true } | { ok: false; error: string }> {
  const res = await apiFetch("/api/auth/password", {
    method: "PATCH",
    body: JSON.stringify(body),
  });
  if (res.ok) return { ok: true };
  return { ok: false, error: await readApiError(res) };
}
