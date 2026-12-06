import { NextResponse } from "next/server";
import { z } from "zod";
import { errorResponse, readJson } from "@/lib/api";
import { generateGroundedDraft } from "@/lib/email/generate";
import { createDraft, listDrafts } from "@/lib/outreach/repository";
import { getProfile } from "@/lib/profile/repository";
import { getFounder } from "@/lib/startups/repository";

const generateSchema = z.object({ founderId: z.string().min(1) });

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    return NextResponse.json({ drafts: listDrafts(url.searchParams.get("archived") === "true") });
  } catch (error) { return errorResponse(error); }
}

export async function POST(request: Request) {
  try {
    const { founderId } = generateSchema.parse(await readJson(request));
    const profile = getProfile();
    if (!profile?.fullName || !profile.preferredRoles.length) return NextResponse.json({ error: "Add your name and at least one preferred role before drafting." }, { status: 400 });
    const founder = getFounder(founderId);
    if (!founder) return NextResponse.json({ error: "Founder not found." }, { status: 404 });
    const content = await generateGroundedDraft(profile, founder);
    const draft = createDraft({ founderId, ...content });
    return NextResponse.json({ draft }, { status: 201 });
  } catch (error) { return errorResponse(error); }
}
