import { profileInputSchema, type ProfileInput } from "@/lib/profile/schema";

export type ExtractionResult = {
  profile: ProfileInput;
  extractedFields: string[];
  notices: string[];
};

const SKILL_DICTIONARY = [
  "TypeScript", "JavaScript", "React", "Next.js", "Node.js", "Python", "Java", "Go", "SQL", "PostgreSQL",
  "SQLite", "MongoDB", "AWS", "Docker", "Kubernetes", "Git", "REST APIs", "GraphQL", "Machine Learning",
  "Data Analysis", "Product Design", "Figma", "Tailwind CSS", "C++", "C", "HTML", "CSS",
];

function cleanLine(line: string) { return line.replace(/^[•●▪■]+\s*/u, "").replace(/\s+/g, " ").trim(); }
function sectionLines(lines: string[], labels: string[]) {
  const start = lines.findIndex((line) => labels.some((label) => line.toLowerCase() === label || line.toLowerCase().startsWith(`${label}:`)));
  if (start < 0) return [];
  const headings = new Set(["education", "academic background", "academics", "experience", "work experience", "work history", "employment", "skills", "technical skills", "technology stack", "projects", "selected projects", "personal projects", "interests", "areas of interest", "summary", "professional summary", "profile", "objective", "certifications", "preferred roles", "target roles", "preferred industries", "industry interests", "location", "work preference", "remote preference"]);
  const result: string[] = [];
  for (const line of lines.slice(start + 1)) {
    if (headings.has(line.toLowerCase().replace(/:$/, ""))) break;
    if (line) result.push(line);
    if (result.length >= 12) break;
  }
  return result;
}

function splitLabels(value: string[]) {
  return [...new Set(value.flatMap((line) => line.split(/[,;|]/).map((part) => part.trim()).filter(Boolean)))];
}

export function extractResumeText(rawText: string): ExtractionResult {
  const lines = rawText.split(/\r?\n/)
    .map((line) => line.replace(/\u00e2\u20ac[\u0080-\u00bf]/gu, " ").replace(/[\u2500-\u26FF\uE000-\uF8FF\uFFFD]/gu, " ").replace(/[\u0000-\u001F\u007F-\u009F]/gu, " "))
    .map(cleanLine)
    .filter(Boolean);
  const fullText = lines.join("\n");
  const profile: ProfileInput = {
    fullName: "", email: "", portfolioUrl: "", location: "", remotePreference: "Any", summary: "",
    preferredRoles: [], preferredIndustries: [], skills: [], education: [], experience: [], projects: [],
  };
  const extractedFields: string[] = [];
  const notices: string[] = [];
  const summaryLines = sectionLines(lines, ["summary", "professional summary", "profile", "objective"]);
  if (summaryLines.length) {
    profile.summary = summaryLines.join(" ").slice(0, 1500);
    extractedFields.push("summary");
  }
  const email = fullText.match(/[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}/)?.[0];
  if (email) { profile.email = email; extractedFields.push("email"); }
  const githubToken = fullText.replaceAll("\n", " ").split(" ").find((token) => token.toLocaleLowerCase().includes("github.com"));
  if (githubToken) {
    const githubUrl = githubToken.replace(/[),.;]+$/, "");
    profile.portfolioUrl = githubUrl.startsWith("http") ? githubUrl : "https://" + githubUrl;
    extractedFields.push("portfolio");
  }
  const firstLine = lines.find((line) => !line.includes("@") && line.length >= 3 && line.length <= 70 && !/resume|curriculum vitae/i.test(line));
  if (firstLine && /^[\p{Lu}][\p{L}'.-]+(?:\s+[\p{Lu}][\p{L}'.-]+){1,3}$/u.test(firstLine) && !/^(education|experience|work experience|skills|technical skills|projects|profile|summary|professional summary|objective|interests)$/i.test(firstLine)) {
    profile.fullName = firstLine; extractedFields.push("name");
  }

  const knownSkills = SKILL_DICTIONARY.filter((skill) => new RegExp(`(^|[^A-Za-z0-9+#.])${skill.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?=$|[^A-Za-z0-9+#.])`, "i").test(fullText));
  const skillsLines = sectionLines(lines, ["skills", "technical skills", "technology stack"]);
  const listedSkills = splitLabels(skillsLines);
  const interestLines = sectionLines(lines, ["interests", "areas of interest"]);
  const interests = splitLabels(interestLines);
  const allSkills: ProfileInput["skills"] = [];
  const seenSkills = new Set<string>();
  let oversizedSkillCount = 0;
  const skillCandidates = [
    ...[...knownSkills, ...listedSkills].map((label) => ({ label, kind: "technical" as const })),
    ...interests.map((label) => ({ label, kind: "interest" as const })),
  ];
  for (const item of skillCandidates) {
    if (item.label.length > 80) { oversizedSkillCount++; continue; }
    const key = item.label.toLocaleLowerCase();
    if (seenSkills.has(key)) continue;
    seenSkills.add(key);
    allSkills.push(item);
  }
  if (allSkills.length > 40) notices.push("More than 40 skill or interest terms were detected. The first 40 are shown; review and keep the ones most useful for matching.");
  if (oversizedSkillCount) notices.push("Some long lines could not be treated as individual skills. Review the skills field and add any important terms manually.");
  profile.skills = allSkills.slice(0, 40);
  if (knownSkills.length || listedSkills.length) extractedFields.push("skills");
  if (interests.length) extractedFields.push("interests");

  const roleLines = sectionLines(lines, ["preferred roles", "target roles"]);
  const roles = splitLabels(roleLines);
  profile.preferredRoles = roles.slice(0, 12);
  if (roles.length > 12) notices.push("More than 12 preferred roles were detected. The first 12 are shown for review.");
  if (profile.preferredRoles.length) extractedFields.push("preferred roles");
  const industryLines = sectionLines(lines, ["preferred industries", "industry interests"]);
  const industries = splitLabels(industryLines);
  profile.preferredIndustries = industries.slice(0, 12);
  if (industries.length > 12) notices.push("More than 12 preferred industries were detected. The first 12 are shown for review.");
  if (profile.preferredIndustries.length) extractedFields.push("preferred industries");
  const locationLine = fullText.match(/^\s*location\s*:\s*(.+)$/im)?.[1]?.trim();
  if (locationLine) { profile.location = locationLine; extractedFields.push("location"); }
  const remoteLine = fullText.match(/^\s*(?:work preference|remote preference)\s*:\s*(remote|hybrid|on[ -]?site|any)\s*$/im)?.[1];
  if (remoteLine) {
    const value = remoteLine.toLowerCase().replace("on site", "on-site");
    profile.remotePreference = value === "remote" ? "Remote" : value === "hybrid" ? "Hybrid" : value.startsWith("on") ? "On-site" : "Any";
    extractedFields.push("work preference");
  }

  const educationLines = sectionLines(lines, ["education", "academic background", "academics"]);
  if (educationLines.length) {
    const combined = educationLines.join(" | ");
    const degreeMatch = combined.match(/\b(?:Bachelor(?:'s)?(?:\s+of\s+(?:Science|Technology))?|B\.?\s?Sc\.?|B\.?\s?Tech\.?|B\.?\s?E\.?|Master(?:'s)?(?:\s+of\s+(?:Science|Technology))?|M\.?\s?Sc\.?|M\.?\s?Tech\.?|M\.?\s?E\.?|Ph\.?D\.?|MBA)\s*(?:in|,|:|-)?\s*([A-Za-z][A-Za-z &/()'-]*?)(?=\s+(?:at|from)\s+|\s+(?:19|20)\d{2}\b|\s*\||$)/i);
    const degree = degreeMatch?.[1]?.trim() ?? "";
    const yearMatches = [...combined.matchAll(/\b(?:19|20)\d{2}\b/g)];
    const yearMatch = yearMatches.at(-1)?.[0];
    const institutionLine = educationLines.find((line) => /university|institute|college|school|IIT|NIT|BITS|academy/i.test(line)) ?? "";
    const institutionFromLabel = combined.match(/\b(?:at|from)\s+(.+?)(?=\s+(?:19|20)\d{2}\b|\s*\||$)/i)?.[1] ?? "";
    let institution = institutionLine || institutionFromLabel;
    const institutionAfterLabel = institution.match(/\b(?:at|from)\s+(.+)$/i)?.[1];
    if (institutionAfterLabel) institution = institutionAfterLabel;
    institution = institution
      .replace(/\s+(?:19|20)\d{2}(?:\s*(?:[-\u2013\u2014]|to)\s*(?:19|20)\d{2})?(?:\s*\(?expected\)?)?$/i, "")
      .replace(/\s+(?:19|20)\d{2}$/i, "")
      .trim();
    if (degree || institution || yearMatch) {
      profile.education = [{ institution, degree, graduationYear: yearMatch ? Number(yearMatch) : null }];
      extractedFields.push("education");
    }
  }

  const expLines = sectionLines(lines, ["experience", "work experience", "employment"]);
  if (expLines.length) {
    profile.experience = expLines.slice(0, 5).map((line) => {
      const parts = line.split(/\s+[|–—-]\s+/).map((part) => part.trim()).filter(Boolean);
      return { company: parts[0] ?? line, title: parts[1] ?? "", description: parts.slice(2).join(" - ").slice(0, 800) };
    });
    extractedFields.push("experience");
  }

  const projectLines = sectionLines(lines, ["projects", "selected projects", "personal projects"]);
  if (projectLines.length) {
    profile.projects = projectLines.slice(0, 5).map((line) => {
      const [name, ...description] = line.split(/\s+[|–—-]\s+/);
      return { name: name.trim(), description: description.join(" - ").slice(0, 800), url: "" };
    });
    extractedFields.push("projects");
  }
  if (!profile.fullName) notices.push("Name was not clear in the document. Add it in the review form.");
  if (!profile.email) notices.push("No email address was detected. Add it if you want to use the test-email flow.");
  if (!profile.education.length) notices.push("Education was not parsed with enough confidence. Add it manually if needed.");
  return { profile: profileInputSchema.parse(profile), extractedFields, notices };
}
