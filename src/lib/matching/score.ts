export type MatchProfile = {
  skills: string[];
  interests: string[];
  preferredIndustries: string[];
  preferredRoles: string[];
  previousCompanies: string[];
  education: string[];
  location: string;
};

export type MatchTarget = {
  founderName: string;
  founderPosition: string;
  founderBackground: string;
  founderExpertise: string[];
  founderEducation?: string | null;
  founderPriorCompany?: string | null;
  industry: string;
  headquarters?: string | null;
  productTags: string[];
};

export type MatchSignal = {
  key: "skills" | "industry" | "experience" | "education" | "role" | "location";
  label: string;
  points: number;
  maxPoints: number;
  facts: string[];
};

export type MatchResult = { score: number; signals: MatchSignal[]; reasons: string[]; matchedFacts: string[] };

export function canonical(value: string) {
  const v = value.toLocaleLowerCase().trim().replace(/\+/g, " plus ").replace(/[^a-z0-9]+/g, " ").trim();
  const aliases: Record<string, string> = {
    "rest api": "apis", "rest apis": "apis", "api design": "apis", "api testing": "api testing",
    "software engineer": "software engineering", "software development": "software engineering",
    "machine learning": "ai", "artificial intelligence": "ai", "ev": "electric vehicles",
  };
  return aliases[v] ?? v;
}

function exactOverlaps(left: string[], right: string[]) {
  const rightSet = new Set(right.map(canonical).filter(Boolean));
  return [...new Set(left.filter((item) => rightSet.has(canonical(item))))];
}

export function explainMatch(profile: MatchProfile, target: MatchTarget): MatchResult {
  const signals: MatchSignal[] = [];
  const add = (key: MatchSignal["key"], label: string, points: number, maxPoints: number, facts: string[]) =>
    signals.push({ key, label, points, maxPoints, facts });

  const skillOverlap = exactOverlaps(profile.skills, target.founderExpertise);
  add("skills", "Profile skills ↔ sourced founder background", Math.min(30, skillOverlap.length * 15), 30,
    skillOverlap.map((skill) => `Your skill “${skill}” appears in ${target.founderName}’s sourced founder profile.`));

  const interests = exactOverlaps(profile.interests, target.productTags);
  const industryMatch = exactOverlaps(profile.preferredIndustries, [target.industry]);
  const domainFacts = [
    ...interests.map((interest) => `Your interest “${interest}” matches the company product area “${interest}”.`),
    ...industryMatch.map((industry) => `Your preferred industry “${industry}” matches this company’s sourced industry.`),
  ];
  add("industry", "Interests and company domain", Math.min(25, (interests.length + industryMatch.length) * 12.5), 25, domainFacts);

  const founderCompanies = (target.founderPriorCompany ?? "").split(/[;,]/).map((part) => part.trim()).filter(Boolean);
  const experienceOverlap = exactOverlaps(profile.previousCompanies, founderCompanies);
  add("experience", "Company overlap", Math.min(15, experienceOverlap.length * 15), 15,
    experienceOverlap.map((company) => `You and ${target.founderName} have a sourced connection to ${company}.`));

  const educationOverlap = target.founderEducation ? exactOverlaps(profile.education, target.founderEducation.split(/[,;|]/).map((item) => item.trim()).filter(Boolean)) : [];
  add("education", "Education overlap", educationOverlap.length ? 10 : 0, 10,
    educationOverlap.map((school) => `Your education entry “${school}” matches a sourced founder education entry.`));

  const preferredTechRole = profile.preferredRoles.some((role) => /engineer|developer|technical|software|data/i.test(role));
  const technicalFounderRole = /cto|technology|technical|engineer|developer/i.test(`${target.founderPosition} ${target.founderBackground}`);
  const roleFacts = preferredTechRole && technicalFounderRole
    ? [`Your preferred technical role aligns with ${target.founderName}’s sourced ${target.founderPosition.toLowerCase()} role.`]
    : [];
  add("role", "Role fit", roleFacts.length ? 15 : 0, 15, roleFacts);

  const location = canonical(profile.location);
  const headquarters = canonical(target.headquarters ?? "");
  const locationMatch = Boolean(location && headquarters && (headquarters.includes(location) || location.includes(headquarters)));
  add("location", "Location", locationMatch ? 5 : 0, 5,
    locationMatch ? [`Your location matches the company location listed as ${target.headquarters}.`] : []);

  const score = Math.round(signals.reduce((sum, signal) => sum + signal.points, 0));
  const matchedFacts = signals.flatMap((signal) => signal.facts);
  const reasons = matchedFacts.length ? matchedFacts : ["No direct overlap was found in the profile facts currently available. The match score remains low until you add more profile detail."];
  return { score, signals, reasons, matchedFacts };
}

export function rankMatches<T extends MatchTarget>(profile: MatchProfile, targets: T[]) {
  return targets.map((target) => ({ ...target, match: explainMatch(profile, target) }))
    .sort((a, b) => b.match.score - a.match.score || a.founderName.localeCompare(b.founderName));
}
