import { describe, expect, it } from "vitest";
import { createSessionToken, readSessionToken } from "@/features/auth/infrastructure/session-token";

const SECRET = "test-secret";

describe("session token", () => {
  it("reads back the user id it was created for", () => {
    expect(readSessionToken(createSessionToken("miguel", SECRET), SECRET)).toBe("miguel");
  });

  it("rejects a raw owner id with no signature", () => {
    expect(readSessionToken("miguel", SECRET)).toBeUndefined();
  });

  it("rejects a forged user id reusing a valid signature", () => {
    const valid = createSessionToken("nestor", SECRET);
    const forged = valid.replace(/^nestor/, "miguel");
    expect(readSessionToken(forged, SECRET)).toBeUndefined();
  });

  it("rejects a token signed with another secret", () => {
    expect(readSessionToken(createSessionToken("miguel", "other"), SECRET)).toBeUndefined();
  });
});
