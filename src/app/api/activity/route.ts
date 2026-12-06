import { NextResponse } from "next/server";
import { errorResponse } from "@/lib/api";
import { listActivity } from "@/lib/outreach/repository";

export async function GET() {
  try { return NextResponse.json({ activity: listActivity() }); }
  catch (error) { return errorResponse(error); }
}
