import { PROVIDER_IDS, type ProviderId } from "./schemas";

/**
 * A static host has no database, so the link has to carry its own payload.
 *
 *   /t/v1.<provider>.<base64url question>[.<base64url signature>]
 *
 * Dots separate the fields because base64url never emits one, which keeps the
 * parser to a split. The provider is a single letter so a short question stays
 * a short link.
 */
export type Payload = {
  question: string;
  provider: ProviderId;
  signature: string | null;
};

const VERSION = "v1";

const PROVIDER_CODES: Record<ProviderId, string> = {
  claude: "c",
  chatgpt: "g",
  gemini: "m",
  grok: "x",
  perplexity: "p",
  copilot: "o",
  google: "G",
};

const BY_CODE: Record<string, ProviderId> = Object.fromEntries(
  PROVIDER_IDS.map((id) => [PROVIDER_CODES[id], id]),
) as Record<string, ProviderId>;

function toBase64Url(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(value: string): string {
  const normalised = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = normalised + "=".repeat((4 - (normalised.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}

export function providerCode(id: string): string {
  return PROVIDER_CODES[id as ProviderId] ?? "?";
}

export function encodeSlug(payload: Payload): string {
  const parts = [VERSION, PROVIDER_CODES[payload.provider], toBase64Url(payload.question)];
  if (payload.signature) parts.push(toBase64Url(payload.signature));
  return parts.join(".");
}

export function decodeSlug(slug: string): Payload | null {
  const parts = slug.split(".");
  if (parts.length < 3 || parts.length > 4) return null;

  const [version, code, encodedQuestion, encodedSignature] = parts;
  if (version !== VERSION || !code || !encodedQuestion) return null;

  const provider = BY_CODE[code];
  if (!provider) return null;

  let question: string;
  try {
    question = fromBase64Url(encodedQuestion).trim();
  } catch {
    return null;
  }
  if (question.length < 3 || question.length > 400) return null;

  let signature: string | null = null;
  if (encodedSignature) {
    try {
      signature = fromBase64Url(encodedSignature).trim().slice(0, 32) || null;
    } catch {
      signature = null;
    }
  }

  return { question, provider, signature };
}

/**
 * The link you send. The payload rides in a query string on a real page rather
 * than in the path, because that makes the link work on any static host: GitHub
 * Pages cannot rewrite /t/<payload> to a single shell, but it can serve /t/.
 */
export function shareUrlFor(origin: string, payload: Payload): string {
  return `${origin.replace(/\/+$/, "")}/t/?d=${encodeSlug(payload)}`;
}

/**
 * Reads a payload slug from wherever it landed: the query string (current),
 * a hash (a link that got truncated at the path), or the path itself, which is
 * how every link made before this format change was written.
 */
export function slugFromLocation(loc: { pathname: string; search?: string; hash?: string }): string {
  const fromHash = (loc.hash || "").replace(/^#/, "").trim();
  if (fromHash.startsWith("v1.")) return fromHash;

  const fromQuery = new URLSearchParams(loc.search || "").get("d");
  if (fromQuery) return fromQuery.trim();

  return loc.pathname.replace(/^\/t\/?/, "").replace(/\/+$/, "");
}
