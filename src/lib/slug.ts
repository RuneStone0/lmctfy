import { randomBytes } from "node:crypto";

// Unambiguous alphabet: no 0/o, 1/l/i, so a link survives being read aloud.
const ALPHABET = "23456789abcdefghjkmnpqrstuvwxyz";

export function slugFromBytes(bytes: Uint8Array, length = 7): string {
  let out = "";
  for (let i = 0; i < length; i++) {
    out += ALPHABET[bytes[i % bytes.length] % ALPHABET.length];
  }
  return out;
}

export function newSlug(length = 7): string {
  return slugFromBytes(randomBytes(length), length);
}

export const SLUG_PATTERN = /^[23456789abcdefghjkmnpqrstuvwxyz]{4,16}$/;

export function isSlug(value: string): boolean {
  return SLUG_PATTERN.test(value);
}
