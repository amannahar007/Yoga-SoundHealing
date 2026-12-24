import { fetchWithTimeout } from "@/lib/security/fetch-timeout";

const GOOGLE_TOKEN_URL = "https://oauth2.googleapis.com/token";
const JWT_GRANT_TYPE = "urn:ietf:params:oauth:grant-type:jwt-bearer";

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function textToBase64Url(text: string): string {
  return bytesToBase64Url(new TextEncoder().encode(text));
}

function pemToPkcs8Bytes(privateKeyPem: string): Uint8Array {
  const normalized = privateKeyPem
    .replace(/\\n/g, "\n")
    .replace(/-----BEGIN [A-Z ]+-----/g, "")
    .replace(/-----END [A-Z ]+-----/g, "")
    .replace(/\s+/g, "");

  if (!normalized) {
    throw new Error("Google service account private key is empty.");
  }

  const binary = atob(normalized);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

/**
 * Create an RS256-signed Google OAuth2 service-account JWT assertion using
 * standard Web Crypto (works identically in Node.js and Cloudflare Workers
 * without Node's https.request).
 */
export async function createServiceAccountJwtAssertion(params: {
  email: string;
  privateKeyPem: string;
  scopes: string[];
  nowSeconds?: number;
}): Promise<string> {
  const nowSec = params.nowSeconds ?? Math.floor(Date.now() / 1000);
  const header = textToBase64Url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claim = textToBase64Url(
    JSON.stringify({
      iss: params.email,
      scope: params.scopes.join(" "),
      aud: GOOGLE_TOKEN_URL,
      iat: nowSec,
      exp: nowSec + 3600,
    })
  );

  const signingInput = `${header}.${claim}`;
  const pkcs8Bytes = pemToPkcs8Bytes(params.privateKeyPem);
  const keyBuffer = pkcs8Bytes.buffer.slice(
    pkcs8Bytes.byteOffset,
    pkcs8Bytes.byteOffset + pkcs8Bytes.byteLength
  ) as ArrayBuffer;

  const cryptoKey = await globalThis.crypto.subtle.importKey(
    "pkcs8",
    keyBuffer,
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
    false,
    ["sign"]
  );

  const signature = await globalThis.crypto.subtle.sign(
    "RSASSA-PKCS1-v1_5",
    cryptoKey,
    new TextEncoder().encode(signingInput)
  );

  return `${signingInput}.${bytesToBase64Url(new Uint8Array(signature))}`;
}

/**
 * Exchange a Web Crypto-signed service-account JWT assertion for an OAuth2
 * access token using fetchWithTimeout (safe on Cloudflare Workers workerd).
 */
export async function getGoogleServiceAccountToken(
  email: string,
  privateKeyPem: string,
  scopes: string[],
  fetchImpl: typeof fetchWithTimeout = fetchWithTimeout
): Promise<string> {
  const assertion = await createServiceAccountJwtAssertion({
    email,
    privateKeyPem,
    scopes,
  });

  const body = new URLSearchParams({
    grant_type: JWT_GRANT_TYPE,
    assertion,
  });

  const response = await fetchImpl(GOOGLE_TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: body.toString(),
    cache: "no-store",
  });

  if (!response.ok) {
    const errText = (await response.text().catch(() => "")).slice(0, 240);
    throw new Error(`Google OAuth token exchange failed: HTTP ${response.status} ${errText}`);
  }

  const data = (await response.json()) as { access_token?: string };
  if (!data.access_token) {
    throw new Error("Google service account returned no access token.");
  }
  return data.access_token;
}
