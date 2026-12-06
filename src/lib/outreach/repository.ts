import { and, desc, eq, isNull, or } from "drizzle-orm";
import { db } from "@/lib/db";
import { emailDrafts, founderEmails, founders, outreachEvents, sourceEvidence, startups, userProfiles } from "@/lib/db/schema";
import { buildTestEmailAction, type TestEventKind } from "@/lib/outreach/safety";

export function createDraft(input: { founderId: string; subject: string; body: string; modelMode: string; evidence: string[] }) {
  const now = new Date().toISOString();
  const id = crypto.randomUUID();
  db.insert(emailDrafts).values({
    id, founderId: input.founderId, subject: input.subject, body: input.body,
    modelMode: input.modelMode, evidenceJson: JSON.stringify(input.evidence), createdAt: now, updatedAt: now,
  }).run();
  addEvent(input.founderId, id, "draft_created", "Personalized draft created and saved.");
  return getDraft(id);
}

export function getDraft(id: string) {
  const result = db.select({ draft: emailDrafts, founder: founders, startup: startups })
    .from(emailDrafts).innerJoin(founders, eq(emailDrafts.founderId, founders.id))
    .innerJoin(startups, eq(founders.startupId, startups.id)).where(eq(emailDrafts.id, id)).get();
  if (!result) return null;
  const sources = db.select().from(sourceEvidence).where(or(
    eq(sourceEvidence.founderId, result.founder.id),
    and(eq(sourceEvidence.startupId, result.startup.id), isNull(sourceEvidence.founderId)),
  )).all();
  return { ...result.draft, evidence: JSON.parse(result.draft.evidenceJson) as string[], founder: result.founder, startup: result.startup, sourceEvidence: sources };
}

export function listDrafts(includeArchived = false) {
  return db.select({ draft: emailDrafts, founder: founders, startup: startups })
    .from(emailDrafts).innerJoin(founders, eq(emailDrafts.founderId, founders.id))
    .innerJoin(startups, eq(founders.startupId, startups.id)).orderBy(desc(emailDrafts.updatedAt)).all()
    .filter((row) => includeArchived || !row.draft.archived)
    .map(({ draft, founder, startup }) => ({ ...draft, evidence: JSON.parse(draft.evidenceJson) as string[], founder, startup }));
}

export function listSavedContacts() {
  const drafts = listDrafts(true);
  const byFounder = new Map<string, { founder: typeof drafts[number]["founder"]; startup: typeof drafts[number]["startup"]; latestDraft: typeof drafts[number]; draftCount: number }>();
  for (const draft of drafts) {
    const existing = byFounder.get(draft.founder.id);
    if (existing) existing.draftCount += 1;
    else byFounder.set(draft.founder.id, { founder: draft.founder, startup: draft.startup, latestDraft: draft, draftCount: 1 });
  }
  return [...byFounder.values()].map((contact) => ({ ...contact, email: db.select().from(founderEmails).where(eq(founderEmails.founderId, contact.founder.id)).get() ?? null }));
}

export function updateDraft(id: string, input: { subject: string; body: string }) {
  const existing = db.select().from(emailDrafts).where(eq(emailDrafts.id, id)).get();
  if (!existing) return null;
  db.update(emailDrafts).set({ subject: input.subject, body: input.body, updatedAt: new Date().toISOString() }).where(eq(emailDrafts.id, id)).run();
  addEvent(existing.founderId, id, "draft_updated", "Draft subject or body edited and saved.");
  return getDraft(id);
}

export function archiveDraft(id: string) {
  const existing = db.select().from(emailDrafts).where(eq(emailDrafts.id, id)).get();
  if (!existing) return null;
  db.update(emailDrafts).set({ archived: true, updatedAt: new Date().toISOString() }).where(eq(emailDrafts.id, id)).run();
  addEvent(existing.founderId, id, "draft_archived", "Draft archived.");
  return getDraft(id);
}

export function addEvent(founderId: string, draftId: string | null, eventType: string, note = "") {
  db.insert(outreachEvents).values({ founderId, draftId, eventType, note, createdAt: new Date().toISOString() }).run();
}

export function recordTestEvent(input: { draftId: string; profileEmail: string; kind: TestEventKind }) {
  const profile = db.select().from(userProfiles).get();
  const draft = db.select().from(emailDrafts).where(eq(emailDrafts.id, input.draftId)).get();
  if (!profile || !draft) return { error: "Profile or draft was not found." } as const;
  const action = buildTestEmailAction({ profileEmail: profile.email, requestedEmail: input.profileEmail, subject: draft.subject, body: draft.body, kind: input.kind });
  if ("error" in action) return action;
  addEvent(draft.founderId, draft.id, input.kind, action.message);
  return action;
}

export function addNote(founderId: string, draftId: string | null, note: string) {
  addEvent(founderId, draftId, "note_added", note.trim());
}

export function listActivity() {
  return db.select({ event: outreachEvents, founder: founders, startup: startups, draft: emailDrafts })
    .from(outreachEvents).innerJoin(founders, eq(outreachEvents.founderId, founders.id))
    .innerJoin(startups, eq(founders.startupId, startups.id))
    .leftJoin(emailDrafts, eq(outreachEvents.draftId, emailDrafts.id))
    .orderBy(desc(outreachEvents.createdAt)).all();
}
