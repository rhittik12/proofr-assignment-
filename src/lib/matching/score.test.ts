import { describe, expect, it } from "vitest";
import { explainMatch, rankMatches, type MatchTarget } from "@/lib/matching/score";

const profile = {
  skills: ["TypeScript", "API testing"], interests: ["Developer tools"],
  preferredIndustries: ["Developer tools"], preferredRoles: ["Software engineer"],
  previousCompanies: ["Yahoo"], education: ["BITS Pilani"], location: "Bengaluru",
};
const target: MatchTarget = {
  founderName: "A. Founder", founderPosition: "CTO and Co-founder", founderBackground: "Builds API testing tools.",
  founderExpertise: ["TypeScript", "API testing"], founderEducation: "B.E., BITS Pilani", founderPriorCompany: "Yahoo; Adobe",
  industry: "Developer tools", headquarters: "Bengaluru, India", productTags: ["Developer tools"],
};

describe("explainable matching", () => {
  it("scores the documented maximum from explicit signals and names each overlap", () => {
    const result = explainMatch(profile, target);
    expect(result.score).toBe(100);
    expect(result.signals.map((signal) => signal.maxPoints)).toEqual([30, 25, 15, 10, 15, 5]);
    expect(result.reasons.join(" ")).toContain("TypeScript");
    expect(result.reasons.join(" ")).toContain("Yahoo");
    expect(result.reasons.join(" ")).toContain("Bengaluru");
  });

  it("does not create shared facts and ranks higher evidence above weaker evidence", () => {
    const weak = { ...target, founderName: "B. Founder", founderExpertise: [], founderPriorCompany: null, founderEducation: null, founderPosition: "Founder", headquarters: null, industry: "Aerospace", productTags: ["rocketry"] };
    const result = explainMatch(profile, weak);
    expect(result.score).toBe(0);
    expect(result.matchedFacts).toEqual([]);
    expect(result.reasons[0]).toMatch(/No direct overlap/);
    expect(rankMatches(profile, [weak, target]).map((item) => item.founderName)).toEqual(["A. Founder", "B. Founder"]);
  });
});
