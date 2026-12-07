import { describe, expect, it } from "vitest";
import { formatClock, isHexColor, remainingSeconds } from "@/lib/checkout-timer";

describe("checkout payment timer", () => {
  it("starts at 15 minutes", () => expect(remainingSeconds(0, 0)).toBe(900));
  it("never exceeds 15 minutes", () => expect(remainingSeconds(10_000, 0)).toBe(900));
  it("expires after 15 minutes", () => expect(remainingSeconds(0, 901_000)).toBe(0));
  it("shows minutes and seconds", () => expect(formatClock(899)).toBe("14:59"));
  it("accepts only full hex colors", () => { expect(isHexColor("#f26b1d")).toBe(true); expect(isHexColor("red")).toBe(false); });
});
