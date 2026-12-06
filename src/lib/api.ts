import { NextResponse } from "next/server";
import { ZodError } from "zod";

export function errorResponse(error: unknown) {
  if (error instanceof ZodError) return NextResponse.json({ error: "Check the highlighted fields and try again.", issues: error.issues }, { status: 400 });
  if (error instanceof Error && error.message === "Invalid JSON request body.") return NextResponse.json({ error: error.message }, { status: 400 });
  console.error(error);
  return NextResponse.json({ error: "The request could not be completed. Please try again." }, { status: 500 });
}

export async function readJson(request: Request) {
  try { return await request.json() as unknown; }
  catch { throw new Error("Invalid JSON request body."); }
}
