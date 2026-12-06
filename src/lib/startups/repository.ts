import { and, eq, isNull, or } from "drizzle-orm";
import { db } from "@/lib/db";
import { founderEmails, founders, sourceEvidence, startups } from "@/lib/db/schema";

function parseArray(value: string) { try { return JSON.parse(value) as string[]; } catch { return []; } }

export type StartupRecord = ReturnType<typeof startupRow>;
function startupRow(row: typeof startups.$inferSelect) {
  return { ...row, productTags: parseArray(row.productTagsJson) };
}

export function listStartups(filters: { q?: string; industry?: string; stage?: string; location?: string; technology?: string } = {}) {
  const q = filters.q?.trim().toLocaleLowerCase();
  const industry = filters.industry?.trim().toLocaleLowerCase();
  const stage = filters.stage?.trim().toLocaleLowerCase();
  const location = filters.location?.trim().toLocaleLowerCase();
  const technology = filters.technology?.trim().toLocaleLowerCase();
  return db.select().from(startups).all().map(startupRow).filter((company) => {
    if (q && !`${company.name} ${company.description} ${company.productDescription}`.toLocaleLowerCase().includes(q)) return false;
    if (industry && company.industry.toLocaleLowerCase() !== industry) return false;
    if (stage && (company.stage ?? "Unknown").toLocaleLowerCase() !== stage) return false;
    if (location && !(company.headquarters ?? "").toLocaleLowerCase().includes(location)) return false;
    if (technology && !company.productTags.some((tag) => tag.toLocaleLowerCase().includes(technology))) return false;
    return true;
  }).map((company) => ({ ...company, founderCount: db.select().from(founders).where(eq(founders.startupId, company.id)).all().length }));
}

export function getStartup(id: string) {
  const row = db.select().from(startups).where(eq(startups.id, id)).get();
  if (!row) return null;
  const company = startupRow(row);
  const people = db.select().from(founders).where(eq(founders.startupId, id)).all();
  const sourceRows = db.select().from(sourceEvidence).where(and(eq(sourceEvidence.startupId, id), isNull(sourceEvidence.founderId))).all();
  return { ...company, founders: people.map((person) => ({ ...person, expertiseTags: parseArray(person.expertiseTagsJson), sourceEvidence: db.select().from(sourceEvidence).where(eq(sourceEvidence.founderId, person.id)).all(), email: db.select().from(founderEmails).where(eq(founderEmails.founderId, person.id)).get() ?? null })), sourceEvidence: sourceRows };
}

export function getFounder(id: string) {
  const result = db.select({ founder: founders, startup: startups, email: founderEmails })
    .from(founders).innerJoin(startups, eq(founders.startupId, startups.id))
    .leftJoin(founderEmails, eq(founders.id, founderEmails.founderId))
    .where(eq(founders.id, id)).get();
  if (!result) return null;
  const evidence = db.select().from(sourceEvidence).where(or(
    eq(sourceEvidence.founderId, id),
    and(eq(sourceEvidence.startupId, result.startup.id), isNull(sourceEvidence.founderId)),
  )).all();
  return { ...result.founder, expertiseTags: parseArray(result.founder.expertiseTagsJson), startup: startupRow(result.startup), email: result.email, sourceEvidence: evidence };
}

export function listAllFounders() {
  return db.select({ founder: founders, startup: startups, email: founderEmails })
    .from(founders).innerJoin(startups, eq(founders.startupId, startups.id))
    .leftJoin(founderEmails, eq(founders.id, founderEmails.founderId)).all()
    .map(({ founder, startup, email }) => ({
      ...founder,
      expertiseTags: parseArray(founder.expertiseTagsJson),
      startup: startupRow(startup),
      email,
      sourceEvidence: db.select().from(sourceEvidence).where(or(
        eq(sourceEvidence.founderId, founder.id),
        and(eq(sourceEvidence.startupId, startup.id), isNull(sourceEvidence.founderId)),
      )).all(),
    }));
}

export function listIndustries() { return [...new Set(db.select({ industry: startups.industry }).from(startups).all().map((item) => item.industry))].sort(); }
export function listStages() { return [...new Set(db.select({ stage: startups.stage }).from(startups).all().map((item) => item.stage ?? "Unknown"))].sort(); }
export function listLocations() { return [...new Set(db.select({ location: startups.headquarters }).from(startups).all().map((item) => item.location).filter((item): item is string => Boolean(item)))].sort(); }
