import { describe, expect, it } from "vitest";
import { getAssigneeAccent, getInitials } from "@/lib/assignee";

describe("assignee helpers", () => {
  it("computes initials for single and multi-word names", () => {
    expect(getInitials("Maya Lin")).toBe("ML");
    expect(getInitials("  Daniel   Park  ")).toBe("DP");
    expect(getInitials("Sofia")).toBe("SO");
    expect(getInitials("   ")).toBe("?");
  });

  it("deterministically maps names to one of the three contrast accents", () => {
    const accentA = getAssigneeAccent("Maya Lin");
    const accentB = getAssigneeAccent("  maya lin ");
    expect(accentA).toBe(accentB);
    expect(["indigo", "emerald", "amber"]).toContain(accentA);
  });
});
