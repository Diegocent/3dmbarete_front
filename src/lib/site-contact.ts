export function getPublicContactEmail(): string | undefined {
  const v = import.meta.env.VITE_PUBLIC_CONTACT_EMAIL as string | undefined;
  return v?.trim() || undefined;
}
