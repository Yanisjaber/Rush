// Withings : signature des appels (HMAC-SHA256, clé = client_secret). Les valeurs sont jointes par des virgules, dans l'ordre alphabétique de leurs clés :
// getnonce → action, client_id, timestamp ; requesttoken → action, client_id, nonce. Fonction pure à part le calcul de la signature (WebCrypto, présent dans Deno et Node).

/** Signature hexadécimale de `valeurs` (déjà dans l'ordre alphabétique des clés) avec le secret du client. */
export async function signerWithings(valeurs: readonly string[], secret: string): Promise<string> {
  const enc = new TextEncoder();
  const cle = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", cle, enc.encode(valeurs.join(",")));
  return Array.from(new Uint8Array(sig), (b) => b.toString(16).padStart(2, "0")).join("");
}
