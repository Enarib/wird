/** Identifiant au hasard en hexadécimal. */
export function hexa(octets: number): string {
  return Array.from(crypto.getRandomValues(new Uint8Array(octets)), (x) =>
    x.toString(16).padStart(2, "0"),
  ).join("");
}
