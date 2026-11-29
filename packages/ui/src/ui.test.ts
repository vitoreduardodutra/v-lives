import { describe, expect, it } from "vitest";
import { cn } from "./lib/utils.js";

describe("@vlives/ui", () => {
  it("merges Tailwind classes safely", () => {
    expect(cn("px-2 py-1", "px-4")).toBe("py-1 px-4");
  });
});
