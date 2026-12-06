import { NextResponse } from "next/server";
import { errorResponse } from "@/lib/api";
import { getProfile } from "@/lib/profile/repository";
import { explainMatch } from "@/lib/matching/score";
import { getFounder } from "@/lib/startups/repository";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    const founder = getFounder(id);
    if (!founder) return NextResponse.json({ error: "Founder not found." }, { status: 404 });
    const profile = getProfile();
    const match = profile ? explainMatch({
      skills: profile.skills.filter((item) => item.kind !== "interest").map((item) => item.label),
      interests: profile.skills.filter((item) => item.kind !== "technical").map((item) => item.label),
      preferredIndustries: profile.preferredIndustries,
      preferredRoles: profile.preferredRoles,
      previousCompanies: profile.experience.map((item) => item.company),
      education: profile.education.flatMap((item) => [item.institution, item.degree]),
      location: profile.location,
    }, {
      founderName: founder.fullName, founderPosition: founder.position, founderBackground: founder.background,
      founderExpertise: founder.expertiseTags, founderEducation: founder.education,
      founderPriorCompany: founder.priorCompany, industry: founder.startup.industry,
      headquarters: founder.startup.headquarters, productTags: founder.startup.productTags,
    }) : null;
    return NextResponse.json({ founder, match });
  } catch (error) { return errorResponse(error); }
}
