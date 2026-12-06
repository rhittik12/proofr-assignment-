import { NextResponse } from "next/server";
import { errorResponse } from "@/lib/api";
import { getRankedMatches } from "@/lib/matching/repository";
import { getProfile } from "@/lib/profile/repository";
import { listActivity, listDrafts } from "@/lib/outreach/repository";
import { listAllFounders, listStartups } from "@/lib/startups/repository";

export async function GET() {
  try {
    const profile = getProfile();
    const founders = listAllFounders();
    const activity = listActivity();
    const drafts = listDrafts(true);
    const matches = profile ? getRankedMatches(profile).filter((item) => item.match.score >= 15) : [];
    return NextResponse.json({
      profile,
      startupCount: listStartups().length,
      founderCount: founders.length,
      matchCount: matches.length,
      draftCount: drafts.filter((item) => !item.archived).length,
      archivedDraftCount: drafts.filter((item) => item.archived).length,
      emailAvailableCount: founders.filter((item) => ["public_published", "domain_verified"].includes(item.email?.status ?? "not_found") && Boolean(item.email?.email)).length,
      testSendCount: activity.filter((item) => item.event.eventType === "test_send_confirmed").length,
      activityCount: activity.length,
      recentActivity: activity.slice(0, 5),
    });
  } catch (error) { return errorResponse(error); }
}
