const GENERIC =
  "No pudimos completar la operación en este momento. Intentá de nuevo en unos minutos. Si el problema continúa, contactanos.";

export function publicApiErrorMessage(_error: unknown): string {
  return GENERIC;
}
