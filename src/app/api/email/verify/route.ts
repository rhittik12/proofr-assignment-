import { NextResponse } from "next/server";
import { z } from "zod";
import { errorResponse, readJson } from "@/lib/api";
import { verifyDomain } from "@/lib/email/verification";

const emailSchema = z.object({ email: z.string().trim().max(254) });

export async function POST(request: Request) {
  try {
    const { email } = emailSchema.parse(await readJson(request));
    const result = await verifyDomain(email);
    return NextResponse.json({ ...result, mailboxVerified: false, catchAll: null, checkedAt: new Date().toISOString(), note: "This checks syntax, domain and MX records only. It does not test an individual mailbox or classify catch-all behavior." });
  } catch (error) { return errorResponse(error); }
}
