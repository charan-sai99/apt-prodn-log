import { describe, expect, it } from "vitest";
import { isSealingComponent, isSealingMachine } from "@/lib/sealing";

describe("sealing rule", () => {
  it("detects sealing machines by code or name", () => {
    expect(isSealingMachine({ code: "SEAL1", name: "Sealing Machine 1" })).toBe(true);
    expect(isSealingMachine({ code: "SEALING-2", name: "x" })).toBe(true);
    expect(isSealingMachine({ code: "VIM1", name: "Vertical Injection 1" })).toBe(false);
    expect(isSealingMachine(null)).toBe(false);
  });
  it("detects sealing components case-insensitively", () => {
    expect(isSealingComponent({ component_name: "Cap SEALING Ring" })).toBe(true);
    expect(isSealingComponent({ component_name: "sealing washer" })).toBe(true);
    expect(isSealingComponent({ component_name: "Cap body" })).toBe(false);
  });
});
