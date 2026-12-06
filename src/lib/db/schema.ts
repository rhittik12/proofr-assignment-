import { integer, real, sqliteTable, text, uniqueIndex, index } from "drizzle-orm/sqlite-core";

export const userProfiles = sqliteTable("user_profile", {
  id: integer("id").primaryKey({ autoIncrement: true },),
  fullName: text("full_name").notNull().default(""),
  email: text("email").notNull().default(""),
  portfolioUrl: text("portfolio_url").notNull().default(""),
  location: text("location").notNull().default(""),
  remotePreference: text("remote_preference").notNull().default("Any"),
  summary: text("summary").notNull().default(""),
  preferredRolesJson: text("preferred_roles_json").notNull().default("[]"),
  preferredIndustriesJson: text("preferred_industries_json").notNull().default("[]"),
  updatedAt: text("updated_at").notNull(),
});

export const userSkills = sqliteTable("user_skill", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  profileId: integer("profile_id").notNull().references(() => userProfiles.id, { onDelete: "cascade" }),
  label: text("label").notNull(),
  kind: text("kind").notNull().default("technical"),
}, (table) => [uniqueIndex("user_skill_profile_label_uq").on(table.profileId, table.label)]);

export const userEducation = sqliteTable("user_education", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  profileId: integer("profile_id").notNull().references(() => userProfiles.id, { onDelete: "cascade" }),
  institution: text("institution").notNull().default(""),
  degree: text("degree").notNull().default(""),
  graduationYear: integer("graduation_year"),
}, (table) => [index("user_education_profile_idx").on(table.profileId)]);

export const userExperiences = sqliteTable("user_experience", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  profileId: integer("profile_id").notNull().references(() => userProfiles.id, { onDelete: "cascade" }),
  company: text("company").notNull().default(""),
  title: text("title").notNull().default(""),
  description: text("description").notNull().default(""),
}, (table) => [index("user_experience_profile_idx").on(table.profileId)]);

export const userProjects = sqliteTable("user_project", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  profileId: integer("profile_id").notNull().references(() => userProfiles.id, { onDelete: "cascade" }),
  name: text("name").notNull().default(""),
  description: text("description").notNull().default(""),
  url: text("url"),
}, (table) => [index("user_project_profile_idx").on(table.profileId)]);

export const startups = sqliteTable("startup", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description").notNull(),
  website: text("website").notNull(),
  industry: text("industry").notNull(),
  stage: text("stage"),
  headquarters: text("headquarters"),
  indiaPresence: integer("india_presence", { mode: "boolean" }).notNull().default(true),
  productDescription: text("product_description").notNull(),
  productTagsJson: text("product_tags_json").notNull().default("[]"),
  technologyInfo: text("technology_info"),
  researchedAt: text("researched_at").notNull(),
}, (table) => [index("startup_industry_idx").on(table.industry), index("startup_stage_idx").on(table.stage), index("startup_headquarters_idx").on(table.headquarters)]);

export const founders = sqliteTable("founder", {
  id: text("id").primaryKey(),
  startupId: text("startup_id").notNull().references(() => startups.id, { onDelete: "cascade" }),
  fullName: text("full_name").notNull(),
  position: text("position").notNull(),
  background: text("background").notNull().default(""),
  expertiseTagsJson: text("expertise_tags_json").notNull().default("[]"),
  education: text("education"),
  priorCompany: text("prior_company"),
  linkedinUrl: text("linkedin_url"),
  researchedAt: text("researched_at").notNull(),
}, (table) => [index("founder_startup_idx").on(table.startupId), index("founder_name_idx").on(table.fullName)]);

export const sourceEvidence = sqliteTable("source_evidence", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  startupId: text("startup_id").references(() => startups.id, { onDelete: "cascade" }),
  founderId: text("founder_id").references(() => founders.id, { onDelete: "cascade" }),
  url: text("url").notNull(),
  label: text("label").notNull(),
  factScope: text("fact_scope").notNull(),
  retrievedAt: text("retrieved_at").notNull(),
}, (table) => [index("evidence_startup_idx").on(table.startupId), index("evidence_founder_idx").on(table.founderId)]);

export const founderEmails = sqliteTable("founder_email", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  founderId: text("founder_id").notNull().references(() => founders.id, { onDelete: "cascade" }),
  email: text("email"),
  status: text("status").notNull().default("not_found"),
  sourceUrl: text("source_url"),
  discoveryMethod: text("discovery_method").notNull().default("No direct public email found; no address guessed."),
  syntaxValid: integer("syntax_valid", { mode: "boolean" }),
  domainValid: integer("domain_valid", { mode: "boolean" }),
  mxValid: integer("mx_valid", { mode: "boolean" }),
  mailboxVerified: integer("mailbox_verified", { mode: "boolean" }).notNull().default(false),
  catchAll: integer("catch_all", { mode: "boolean" }),
  lastCheckedAt: text("last_checked_at"),
}, (table) => [uniqueIndex("founder_email_founder_uq").on(table.founderId), index("founder_email_status_idx").on(table.status)]);

export const emailDrafts = sqliteTable("email_draft", {
  id: text("id").primaryKey(),
  founderId: text("founder_id").notNull().references(() => founders.id, { onDelete: "cascade" }),
  subject: text("subject").notNull(),
  body: text("body").notNull(),
  modelMode: text("model_mode").notNull(),
  evidenceJson: text("evidence_json").notNull().default("[]"),
  archived: integer("archived", { mode: "boolean" }).notNull().default(false),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
}, (table) => [index("draft_founder_idx").on(table.founderId), index("draft_archived_updated_idx").on(table.archived, table.updatedAt)]);

export const outreachEvents = sqliteTable("outreach_event", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  draftId: text("draft_id").references(() => emailDrafts.id, { onDelete: "set null" }),
  founderId: text("founder_id").notNull().references(() => founders.id, { onDelete: "cascade" }),
  eventType: text("event_type").notNull(),
  note: text("note").notNull().default(""),
  createdAt: text("created_at").notNull(),
}, (table) => [index("outreach_founder_idx").on(table.founderId), index("outreach_date_idx").on(table.createdAt)]);

export const schema = { userProfiles, userSkills, userEducation, userExperiences, userProjects, startups, founders, sourceEvidence, founderEmails, emailDrafts, outreachEvents };
