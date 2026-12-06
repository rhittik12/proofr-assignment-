import { eq } from "drizzle-orm";
import { db, sqlite } from "@/lib/db";
import { userEducation, userExperiences, userProfiles, userProjects, userSkills } from "@/lib/db/schema";
import { normalizeProfile, type ProfileInput } from "@/lib/profile/schema";

export type SavedProfile = ProfileInput & { id: number; updatedAt: string };

export function getProfile(): SavedProfile | null {
  const row = db.select().from(userProfiles).get();
  if (!row) return null;
  const skills = db.select().from(userSkills).where(eq(userSkills.profileId, row.id)).all();
  const education = db.select().from(userEducation).where(eq(userEducation.profileId, row.id)).all();
  const experience = db.select().from(userExperiences).where(eq(userExperiences.profileId, row.id)).all();
  const projects = db.select().from(userProjects).where(eq(userProjects.profileId, row.id)).all();
  const parsed = normalizeProfile({
    ...row,
    preferredRoles: JSON.parse(row.preferredRolesJson),
    preferredIndustries: JSON.parse(row.preferredIndustriesJson),
    skills: skills.map(({ label, kind }) => ({ label, kind })),
    education: education.map(({ institution, degree, graduationYear }) => ({ institution, degree, graduationYear })),
    experience: experience.map(({ company, title, description }) => ({ company, title, description })),
    projects: projects.map(({ name, description, url }) => ({ name, description, url: url ?? "" })),
  });
  return { ...parsed, id: row.id, updatedAt: row.updatedAt };
}

export function saveProfile(raw: unknown): SavedProfile {
  const profile = normalizeProfile(raw);
  const now = new Date().toISOString();
  const save = sqlite.transaction(() => {
    let existing = db.select().from(userProfiles).get();
    if (existing) {
      db.update(userProfiles).set({
        fullName: profile.fullName, email: profile.email, portfolioUrl: profile.portfolioUrl, location: profile.location,
        remotePreference: profile.remotePreference, summary: profile.summary,
        preferredRolesJson: JSON.stringify(profile.preferredRoles),
        preferredIndustriesJson: JSON.stringify(profile.preferredIndustries), updatedAt: now,
      }).where(eq(userProfiles.id, existing.id)).run();
    } else {
      const inserted = db.insert(userProfiles).values({
        fullName: profile.fullName, email: profile.email, portfolioUrl: profile.portfolioUrl, location: profile.location,
        remotePreference: profile.remotePreference, summary: profile.summary,
        preferredRolesJson: JSON.stringify(profile.preferredRoles),
        preferredIndustriesJson: JSON.stringify(profile.preferredIndustries), updatedAt: now,
      }).returning().get();
      if (!inserted) throw new Error("Profile could not be created.");
      existing = inserted;
    }
    for (const table of [userSkills, userEducation, userExperiences, userProjects]) {
      db.delete(table).where(eq(table.profileId, existing.id)).run();
    }
    if (profile.skills.length) db.insert(userSkills).values(profile.skills.map((item) => ({ ...item, profileId: existing!.id }))).run();
    if (profile.education.length) db.insert(userEducation).values(profile.education.map((item) => ({ ...item, profileId: existing!.id }))).run();
    if (profile.experience.length) db.insert(userExperiences).values(profile.experience.map((item) => ({ ...item, profileId: existing!.id }))).run();
    if (profile.projects.length) db.insert(userProjects).values(profile.projects.map((item) => ({ ...item, url: item.url || null, profileId: existing!.id }))).run();
    return existing!.id;
  });
  const id = save();
  const result = getProfile();
  if (!result || result.id !== id) throw new Error("Profile could not be read after saving.");
  return result;
}
