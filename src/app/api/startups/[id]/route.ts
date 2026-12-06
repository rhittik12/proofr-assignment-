import { NextResponse } from "next/server";
import { errorResponse } from "@/lib/api";
import { getStartup } from "@/lib/startups/repository";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    const startup = getStartup(id);
    return startup ? NextResponse.json({ startup }) : NextResponse.json({ error: "Startup not found." }, { status: 404 });
  } catch (error) { return errorResponse(error); }
}
