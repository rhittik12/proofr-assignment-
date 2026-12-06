import { afterEach, describe, expect, it, vi } from "vitest";
import { generateGroundedDraft } from "@/lib/email/generate";
import type { SavedProfile } from "@/lib/profile/repository";
import type { getFounder } from "@/lib/startups/repository";

const profile = {
  id: 1, updatedAt: "2026-12-06T00:00:00.000Z", fullName: "Asha Rao", email: "asha@example.test", portfolioUrl: "https://example.test/work", location: "Bengaluru",
  remotePreference: "Any", summary: "Final-year student building full-stack AI products.", preferredRoles: ["Software engineer"], preferredIndustries: ["Developer tools"],
  skills: [{ label: "API testing", kind: "technical" as const }, { label: "Developer tools", kind: "interest" as const }],
  education: [{ institution: "IIT Bombay", degree: "Mechanical Engineering", graduationYear: null }], experience: [], projects: [{ name: "TraceKit", description: "Built an API testing dashboard with automated reports", url: "" }],
} satisfies SavedProfile;
const founder = {
  id: "abhinav-asthana", startupId: "postman", fullName: "Abhinav Asthana", position: "CEO and Co-founder",
  background: "Started Postman to simplify API testing.", expertiseTags: ["API testing"], education: null, priorCompany: null,
  linkedinUrl: null, researchedAt: "2026-12-06", startup: {
    id: "postman", name: "Postman", description: "API platform", website: "https://www.postman.com", industry: "Developer tools",
    stage: null, headquarters: "San Francisco, United States; founded in Bengaluru, India", indiaPresence: true,
    productDescription: "A collaborative API platform for building and using APIs.", productTags: ["APIs", "developer tools"], technologyInfo: null,
    researchedAt: "2026-12-06", productTagsJson: "[]",
  }, email: null, sourceEvidence: [], expertiseTagsJson: "[]",
} as unknown as NonNullable<ReturnType<typeof getFounder>>;

afterEach(() => vi.unstubAllEnvs());

describe("grounded email generation", () => {
  it("uses exact saved facts and provides evidence in deterministic fallback mode", async () => {
    vi.stubEnv("OLLAMA_MODEL", "");
    const draft = await generateGroundedDraft(profile, founder);
    expect(draft.modelMode).toBe("grounded-template");
    expect(draft.subject).toBe("IIT Bombay student interested in Postman");
    expect(draft.body).toContain("I'm Asha Rao, a final-year Mechanical Engineering student at IIT Bombay.");
    expect(draft.body).toContain("I've built TraceKit, an API testing dashboard with automated reports.");
    expect(draft.body).toContain("\n\nI saw Postman's work on");
    expect(draft.body).toContain("My work: https://example.test/work");
    expect(draft.body).toContain("I've attached my resume for your reference.");
    expect(draft.body).toContain("Best,\nAsha\nIIT Bombay");
    expect(draft.body).toContain("Postman's work on a collaborative API platform");
    expect(draft.body).toContain("I'm exploring software engineering opportunities at Postman.");
    expect(draft.body).not.toContain("particularly around AI");
    expect(draft.evidence.join(" ")).toContain("TraceKit");
    expect(draft.body).not.toMatch(/passionate about|inspired by your incredible/i);
    expect(draft.body).not.toContain("we both");
  });

  it("falls back safely if an optional local model returns unsupported content", async () => {
    vi.stubEnv("OLLAMA_MODEL", "test-model");
    vi.stubEnv("OLLAMA_BASE_URL", "http://127.0.0.1:1");
    const draft = await generateGroundedDraft(profile, founder);
    expect(draft.modelMode).toBe("grounded-template");
    expect(draft.body).toContain("TraceKit");
  });

});
