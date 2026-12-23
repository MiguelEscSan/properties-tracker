import { createHmac, timingSafeEqual } from "node:crypto";

/** Builds the session cookie value: "<userId>.<hmac>". */
export function createSessionToken(userId: string, secret: string): string {
  return `${userId}.${sign(userId, secret)}`;
}

/** Returns the user id when the signature matches, otherwise undefined. */
export function readSessionToken(value: string | undefined, secret: string): string | undefined {
  if (!value) return undefined;
  const dot = value.lastIndexOf(".");
  if (dot <= 0) return undefined;
  const userId = value.slice(0, dot);
  const given = Buffer.from(value.slice(dot + 1));
  const expected = Buffer.from(sign(userId, secret));
  return given.length === expected.length && timingSafeEqual(given, expected) ? userId : undefined;
}

function sign(userId: string, secret: string): string {
  return createHmac("sha256", secret).update(userId).digest("hex");
}
