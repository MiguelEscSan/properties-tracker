import { describe, expect, it } from "vitest";
import { parseDecimal, readPositiveNumber } from "@/shared/lib/form";

describe("parseDecimal", () => {
  it("accepts comma and dot decimal separators", () => {
    expect(parseDecimal("3,1")).toBe(3.1);
    expect(parseDecimal(" 3.1 ")).toBe(3.1);
  });

  it("returns NaN for non-numeric input", () => {
    expect(parseDecimal("abc")).toBeNaN();
  });
});

describe("readPositiveNumber", () => {
  it("rejects zero and negative values", () => {
    const fd = new FormData();
    fd.set("amount", "0");
    expect(() => readPositiveNumber(fd, "amount")).toThrow(/positive number/);
  });

  it("reads a valid positive amount with a comma", () => {
    const fd = new FormData();
    fd.set("amount", "12,50");
    expect(readPositiveNumber(fd, "amount")).toBe(12.5);
  });
});
