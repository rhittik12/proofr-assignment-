import { NextResponse } from "next/server";
import { errorResponse, readJson } from "@/lib/api";
import { getProfile, saveProfile } from "@/lib/profile/repository";

export async function GET() {
  try { return NextResponse.json({ profile: getProfile() }); }
  catch (error) { return errorResponse(error); }
}

export async function PUT(request: Request) {
  try { return NextResponse.json({ profile: saveProfile(await readJson(request)) }); }
  catch (error) { return errorResponse(error); }
}
