import { NextResponse } from "next/server";
import { errorResponse } from "@/lib/api";
import { getRankedMatches } from "@/lib/matching/repository";
import { getProfile } from "@/lib/profile/repository";

export async function GET() {
  try {
    const profile = getProfile();
    if (!profile) return NextResponse.json({ needsProfile: true, matches: [] });
    return NextResponse.json({ needsProfile: false, matches: getRankedMatches(profile) });
  } catch (error) { return errorResponse(error); }
}
