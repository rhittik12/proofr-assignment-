import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { founderEmails, founders, sourceEvidence, startups } from "@/lib/db/schema";
import { researchedAt, startupSeed } from "@/lib/db/seed-data";

export function seedDatabase() {
  for (const company of startupSeed) {
    db.insert(startups).values({
      id: company.id,
      name: company.name,
      description: company.description,
      website: company.website,
      industry: company.industry,
      stage: company.stage ?? null,
      headquarters: company.headquarters ?? null,
      indiaPresence: true,
      productDescription: company.productDescription,
      productTagsJson: JSON.stringify(company.productTags),
      technologyInfo: company.technologyInfo ?? null,
      researchedAt,
    }).onConflictDoUpdate({ target: startups.id, set: {
      name: company.name, description: company.description, website: company.website,
      industry: company.industry, stage: company.stage ?? null, headquarters: company.headquarters ?? null,
      productDescription: company.productDescription, productTagsJson: JSON.stringify(company.productTags),
      technologyInfo: company.technologyInfo ?? null, researchedAt,
    } }).run();

    for (const person of company.founders) {
      db.insert(founders).values({
        id: person.id, startupId: company.id, fullName: person.fullName, position: person.position,
        background: person.background, expertiseTagsJson: JSON.stringify(person.expertiseTags), education: person.education ?? null, priorCompany: person.priorCompany ?? null,
        linkedinUrl: null, researchedAt,
      }).onConflictDoUpdate({ target: founders.id, set: {
        startupId: company.id, fullName: person.fullName, position: person.position, background: person.background, expertiseTagsJson: JSON.stringify(person.expertiseTags),
        education: person.education ?? null, priorCompany: person.priorCompany ?? null, linkedinUrl: null, researchedAt,
      } }).run();

      db.insert(founderEmails).values({
        founderId: person.id, email: person.email?.address ?? null,
        status: person.email ? "public_published" : "not_found",
        sourceUrl: person.email?.sourceUrl ?? null,
        discoveryMethod: person.email?.discoveryMethod ?? "No direct public professional email found in the reviewed sources; no address guessed.",
        syntaxValid: person.email ? true : null, domainValid: null, mxValid: null,
        mailboxVerified: false, catchAll: null, lastCheckedAt: null,
      }).onConflictDoUpdate({ target: founderEmails.founderId, set: {
        email: person.email?.address ?? null,
        status: person.email ? "public_published" : "not_found",
        sourceUrl: person.email?.sourceUrl ?? null,
        discoveryMethod: person.email?.discoveryMethod ?? "No direct public professional email found in the reviewed sources; no address guessed.",
        syntaxValid: person.email ? true : null, domainValid: null, mxValid: null,
        mailboxVerified: false, catchAll: null, lastCheckedAt: null,
      } }).run();
    }
  }

  db.delete(sourceEvidence).run();
  for (const company of startupSeed) {
    db.insert(sourceEvidence).values({
      startupId: company.id, founderId: null, url: company.sourceUrl,
      label: company.sourceLabel, factScope: "Company identity and published product description",
      retrievedAt: researchedAt,
    }).run();
    for (const source of company.additionalSources ?? []) {
      db.insert(sourceEvidence).values({
        startupId: company.id, founderId: null, url: source.url,
        label: source.label, factScope: source.factScope, retrievedAt: researchedAt,
      }).run();
    }
    for (const person of company.founders) {
      db.insert(sourceEvidence).values({
        startupId: company.id, founderId: person.id, url: person.sourceUrl,
        label: person.sourceLabel, factScope: "Founder identity, role and biography fields shown",
        retrievedAt: researchedAt,
      }).run();
      for (const source of person.additionalSources ?? []) {
        db.insert(sourceEvidence).values({
          startupId: company.id, founderId: person.id, url: source.url,
          label: source.label, factScope: source.factScope, retrievedAt: researchedAt,
        }).run();
      }
      if (person.email) {
        db.insert(sourceEvidence).values({
          startupId: company.id, founderId: person.id, url: person.email.sourceUrl,
          label: "Official 2024 offer document with published founder email",
          factScope: "Historical source for a publicly published email; current deliverability and mailbox ownership are not verified",
          retrievedAt: researchedAt,
        }).run();
      }
    }
  }

  return {
    startups: startupSeed.length,
    founders: startupSeed.reduce((count, company) => count + company.founders.length, 0),
  };
}

export function clearSeedEvidence() {
  db.delete(sourceEvidence).where(eq(sourceEvidence.retrievedAt, researchedAt)).run();
}
