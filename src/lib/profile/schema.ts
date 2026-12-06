import { z } from "zod";

const textField = (max: number) => z.string().trim().max(max);

export const profileInputSchema = z.object({
  fullName: textField(120).default(""),
  email: z.union([z.literal(""), z.email()]).default(""),
  portfolioUrl: z.union([z.literal(""), z.url()]).default(""),
  location: textField(120).default(""),
  remotePreference: z.enum(["Any", "Remote", "Hybrid", "On-site"]).default("Any"),
  summary: textField(1500).default(""),
  preferredRoles: z.array(textField(80)).max(12).default([]),
  preferredIndustries: z.array(textField(80)).max(12).default([]),
  skills: z.array(z.object({ label: textField(80), kind: z.enum(["technical", "domain", "interest"]).default("technical") })).max(40).default([]),
  education: z.array(z.object({ institution: textField(160).default(""), degree: textField(120).default(""), graduationYear: z.number().int().min(1950).max(2040).nullable().default(null) })).max(12).default([]),
  experience: z.array(z.object({ company: textField(160).default(""), title: textField(120).default(""), description: textField(800).default("") })).max(20).default([]),
  projects: z.array(z.object({ name: textField(160).default(""), description: textField(800).default(""), url: z.union([z.literal(""), z.url()]).default("") })).max(20).default([]),
});

export type ProfileInput = z.infer<typeof profileInputSchema>;

export function normalizeProfile(input: unknown): ProfileInput {
  return profileInputSchema.parse(input);
}
