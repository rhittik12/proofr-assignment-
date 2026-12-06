import { NextResponse } from "next/server";
import { z } from "zod";
import { errorResponse, readJson } from "@/lib/api";
import { recordTestEvent } from "@/lib/outreach/repository";

const eventSchema = z.object({ draftId: z.string().uuid(), profileEmail: z.email(), kind: z.enum(["test_email_opened", "test_send_confirmed"]) });

export async function POST(request: Request) {
  try {
    const result = recordTestEvent(eventSchema.parse(await readJson(request)));
    return "error" in result ? NextResponse.json(result, { status: 403 }) : NextResponse.json(result);
  } catch (error) { return errorResponse(error); }
}
