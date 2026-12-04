/** Identity normalization only: never infer a product from its manufacturer's name. */
export function normalizeIdentity(input: string): string {
  return input.toLowerCase().normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/&/g, " and ")
    .replace(/['\u2019]/g, "")
    .replace(/[^a-z0-9+#]+/g, " ")
    .replace(/\bthe\b/g, " ")
    .replace(/\s+/g, " ").trim();
}

export function identityKey(input: string): string {
  return normalizeIdentity(input).replace(/\s+/g, "");
}
