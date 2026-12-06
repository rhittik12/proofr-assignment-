import { describe, expect, it } from "vitest";
import { normalizeProfile } from "@/lib/profile/schema";

describe("profile normalization", () => {
  it("fills absent optional fields with safe empty values and trims user input", () => {
    const profile = normalizeProfile({ fullName: "  Asha Rao  ", email: "asha@example.test" });
    expect(profile.fullName).toBe("Asha Rao");
    expect(profile.remotePreference).toBe("Any");
    expect(profile.skills).toEqual([]);
    expect(profile.projects).toEqual([]);
  });

  it("rejects malformed email addresses instead of saving them", () => {
    expect(() => normalizeProfile({ fullName: "Asha", email: "not-an-email" })).toThrow();
  });
});
