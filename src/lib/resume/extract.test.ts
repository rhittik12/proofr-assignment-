import { describe, expect, it } from "vitest";
import { extractResumeText } from "@/lib/resume/extract";

describe("resume text extraction", () => {
  it("extracts explicit resume fields and keeps sections separate", () => {
    const result = extractResumeText(`Asha Rao\nasha@example.test\nhttps://github.com/asha-rao\nLocation: Bengaluru, India\nWork preference: Hybrid\n\nProfessional Summary\nEarly-career engineer focused on useful developer tools.\n\nTechnical Skills\nTypeScript, React, SQL\n\nInterests\nDeveloper tools, climate\n\nPreferred Roles\nSoftware engineer\n\nPreferred Industries\nDeveloper tools\n\nEducation\nIIT Bombay\nB.Tech, Computer Science | 2025\n\nExperience\nExample Labs | Engineering Intern | Built a search page\n\nProjects\nCampus Map | Built route search with React`);

    expect(result.profile.fullName).toBe("Asha Rao");
    expect(result.profile.email).toBe("asha@example.test");
    expect(result.profile.portfolioUrl).toBe("https://github.com/asha-rao");
    expect(result.profile.location).toBe("Bengaluru, India");
    expect(result.profile.remotePreference).toBe("Hybrid");
    expect(result.profile.summary).toContain("Early-career engineer");
    expect(result.profile.skills.map((item) => item.label)).toEqual(expect.arrayContaining(["TypeScript", "React", "SQL", "Developer tools", "climate"]));
    expect(result.profile.preferredRoles).toEqual(["Software engineer"]);
    expect(result.profile.preferredIndustries).toEqual(["Developer tools"]);
    expect(result.profile.education[0].graduationYear).toBe(2025);
    expect(result.profile.experience[0].company).toBe("Example Labs");
    expect(result.profile.projects[0].name).toBe("Campus Map");
  });

  it("does not infer missing name, email or education", () => {
    const result = extractResumeText("experienced builder\ncreated useful products.");
    expect(result.profile.email).toBe("");
    expect(result.profile.education).toEqual([]);
    expect(result.notices).toHaveLength(3);
  });

  it("keeps long skill lists within the profile limit and explains the cap", () => {
    const skills = Array.from({ length: 45 }, (_, index) => `Tool ${index + 1}`).join(", ");
    const result = extractResumeText(`Asha Rao\nasha@example.test\n\nTechnical Skills\n${skills}`);

    expect(result.profile.skills).toHaveLength(40);
    expect(result.profile.skills[0].label).toBe("Tool 1");
    expect(result.profile.skills[39].label).toBe("Tool 40");
    expect(result.notices).toContain("More than 40 skill or interest terms were detected. The first 40 are shown; review and keep the ones most useful for matching.");
  });

});
