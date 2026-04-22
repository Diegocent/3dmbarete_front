export function partnerPhoneTelHref(contactPhone: string): string | undefined {
  const digits = contactPhone.replace(/\D/g, "");
  if (digits.length < 8) return undefined;
  return `tel:+${digits}`;
}
