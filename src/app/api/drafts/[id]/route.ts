import { NextResponse } from "next/server";
import { z } from "zod";
import { errorResponse, readJson } from "@/lib/api";
import { archiveDraft, getDraft, updateDraft } from "@/lib/outreach/repository";

const draftSchema = z.object({ subject: z.string().trim().min(1).max(180), body: z.string().trim().min(1).max(6000) });

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  try { const { id } = await context.params; const draft = getDraft(id); return draft ? NextResponse.json({ draft }) : NextResponse.json({ error: "Draft not found." }, { status: 404 }); }
  catch (error) { return errorResponse(error); }
}

export async function PUT(request: Request, context: { params: Promise<{ id: string }> }) {
  try { const { id } = await context.params; const updated = updateDraft(id, draftSchema.parse(await readJson(request))); return updated ? NextResponse.json({ draft: updated }) : NextResponse.json({ error: "Draft not found." }, { status: 404 }); }
  catch (error) { return errorResponse(error); }
}

export async function PATCH(_request: Request, context: { params: Promise<{ id: string }> }) {
  try { const { id } = await context.params; const draft = archiveDraft(id); return draft ? NextResponse.json({ draft }) : NextResponse.json({ error: "Draft not found." }, { status: 404 }); }
  catch (error) { return errorResponse(error); }
}
