import { NextRequest, NextResponse } from "next/server";
import { errorResponse } from "@/lib/api";
import { listIndustries, listLocations, listStages, listStartups } from "@/lib/startups/repository";

export async function GET(request: NextRequest) {
  try {
    const params = request.nextUrl.searchParams;
    const startups = listStartups({ q: params.get("q") ?? "", industry: params.get("industry") ?? "", stage: params.get("stage") ?? "", location: params.get("location") ?? "", technology: params.get("technology") ?? "" });
    return NextResponse.json({ startups, filters: { industries: listIndustries(), stages: listStages(), locations: listLocations() } });
  } catch (error) { return errorResponse(error); }
}
