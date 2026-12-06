import { rankMatches, type MatchProfile } from "@/lib/matching/score";
import { listAllFounders } from "@/lib/startups/repository";
import type { SavedProfile } from "@/lib/profile/repository";

function matchProfile(profile: SavedProfile): MatchProfile {
  return {
    skills: profile.skills.filter((item) => item.kind === "technical" || item.kind === "domain").map((item) => item.label),
    interests: profile.skills.filter((item) => item.kind === "interest" || item.kind === "domain").map((item) => item.label),
    preferredIndustries: profile.preferredIndustries,
    preferredRoles: profile.preferredRoles,
    previousCompanies: profile.experience.map((item) => item.company).filter(Boolean),
    education: profile.education.flatMap((item) => [item.institution, item.degree]).filter(Boolean),
    location: profile.location,
  };
}

export function getRankedMatches(profile: SavedProfile) {
  const targets = listAllFounders().map((record) => ({
    founderId: record.id,
    founderName: record.fullName,
    founderPosition: record.position,
    founderBackground: record.background,
    founderExpertise: record.expertiseTags,
    founderEducation: record.education,
    founderPriorCompany: record.priorCompany,
    industry: record.startup.industry,
    headquarters: record.startup.headquarters,
    productTags: record.startup.productTags,
    startup: record.startup,
    email: record.email,
    sourceEvidence: record.sourceEvidence,
  }));
  return rankMatches(matchProfile(profile), targets);
}
