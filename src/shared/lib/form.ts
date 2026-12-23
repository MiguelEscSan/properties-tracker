/*
 * Helpers for reading values from submitted forms. Form values arrive as strings,
 * and decimal numbers may use a comma (Spanish locale). Shared by server actions
 * and client components, so this module must stay free of server-only code.
 */

/** Parses a decimal number written with a dot or a comma. Returns NaN when invalid. */
export function parseDecimal(value: string): number {
  return Number(value.trim().replace(",", "."));
}

export function readText(formData: FormData, key: string): string {
  return String(formData.get(key) ?? "").trim();
}

export function readOptionalText(formData: FormData, key: string): string | undefined {
  return readText(formData, key) || undefined;
}

export function readPositiveNumber(formData: FormData, key: string): number {
  const value = parseDecimal(readText(formData, key));
  if (!Number.isFinite(value) || value <= 0) {
    throw new Error(`«${key}» must be a positive number.`);
  }
  return value;
}
