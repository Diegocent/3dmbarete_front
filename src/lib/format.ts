export function formatPricePYG(cents: number | null | undefined): string {
  if (cents == null) return "Consultar";
  const value = cents / 100;
  return new Intl.NumberFormat("es-PY", {
    style: "currency",
    currency: "PYG",
    maximumFractionDigits: 0,
  }).format(value);
}

/** Precio en catálogo: respeta “solo presupuesto” aunque haya precio interno. */
export function formatProductPriceLabel(
  priceCents: number | null | undefined,
  requestQuoteOnly?: boolean,
): string {
  if (requestQuoteOnly) return "Solicitá presupuesto";
  return formatPricePYG(priceCents);
}

export function formatGuaraniesGrouped(value: number | ""): string {
  if (value === "" || value === undefined) return "";
  const n = Number(value);
  if (!Number.isFinite(n) || n < 0) return "";
  return new Intl.NumberFormat("es-PY", {
    maximumFractionDigits: 0,
    useGrouping: true,
  }).format(Math.trunc(n));
}

export function parseGuaraniesDigits(raw: string): number | "" {
  const digits = raw.replace(/\D/g, "");
  if (digits === "") return "";
  const n = parseInt(digits, 10);
  return Number.isFinite(n) ? n : "";
}
