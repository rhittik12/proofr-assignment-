import { NextResponse } from "next/server";
import { z } from "zod";
import { errorResponse, readJson } from "@/lib/api";
import { addNote } from "@/lib/outreach/repository";

const noteSchema = z.object({ founderId: z.string().min(1), draftId: z.string().uuid().nullable().default(null), note: z.string().trim().min(1).max(1000) });

export async function POST(request: Request) {
  try { const { founderId, draftId, note } = noteSchema.parse(await readJson(request)); addNote(founderId, draftId, note); return NextResponse.json({ saved: true }); }
  catch (error) { return errorResponse(error); }
}
