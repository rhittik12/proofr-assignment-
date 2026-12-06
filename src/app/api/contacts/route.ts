import { NextResponse } from "next/server";
import { errorResponse } from "@/lib/api";
import { listSavedContacts } from "@/lib/outreach/repository";

export async function GET() {
  try { return NextResponse.json({ contacts: listSavedContacts() }); }
  catch (error) { return errorResponse(error); }
}
