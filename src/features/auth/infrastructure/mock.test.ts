import { describe, expect, it } from "vitest";
import { createMockAuthService } from "@/features/auth/infrastructure/mock";

describe("mock auth service", () => {
  const auth = createMockAuthService();

  it("accepts a seeded owner with the demo password", async () => {
    expect(await auth.signIn("miguel", "demo")).toMatchObject({ id: "miguel" });
  });

  it("rejects a wrong password", async () => {
    expect(await auth.signIn("miguel", "nope")).toBeNull();
  });

  it("rejects an unknown user even with the right password", async () => {
    expect(await auth.signIn("ghost", "demo")).toBeNull();
  });
});
