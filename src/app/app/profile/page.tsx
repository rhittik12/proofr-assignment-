"use client";

import { useEffect, useState, type ChangeEvent } from "react";
import { motion } from "motion/react";
import { AlertCircle, ArrowRight, BriefcaseBusiness, FileText, GraduationCap, Plus, Save, UploadCloud, UserRound, Wrench } from "lucide-react";
import { ZodError } from "zod";
import { Notice, PageHeading } from "@/components/app-ui";
import type { ProfileInput } from "@/lib/profile/schema";

const emptyProfile: ProfileInput = { fullName: "", email: "", portfolioUrl: "", location: "", remotePreference: "Any", summary: "", preferredRoles: [], preferredIndustries: [], skills: [], education: [], experience: [], projects: [] };
function rowsToText(rows: string[][]) { return rows.map((row) => row.join(" | ")).join("\n"); }
function parseRows(value: string, count: number) { return value.split(/\r?\n/).map((line) => line.split("|").map((item) => item.trim())).filter((row) => row.some(Boolean)).map((row) => Array.from({ length: count }, (_, index) => row[index] ?? "")); }

export default function ProfilePage() {
  const [profile, setProfile] = useState<ProfileInput>(emptyProfile);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [extracted, setExtracted] = useState<string[]>([]);
  const [parseWarnings, setParseWarnings] = useState<string[]>([]);
  const [skillsText, setSkillsText] = useState("");
  const [interestsText, setInterestsText] = useState("");
  const [rolesText, setRolesText] = useState("");
  const [industriesText, setIndustriesText] = useState("");
  const [educationText, setEducationText] = useState("");
  const [experienceText, setExperienceText] = useState("");
  const [projectsText, setProjectsText] = useState("");
  const [fileName, setFileName] = useState("");

  useEffect(() => {
    fetch("/api/profile").then((response) => response.json()).then(({ profile: saved }) => { if (saved) loadForm(saved); }).catch(() => setError("Could not load the saved profile." )).finally(() => setLoading(false));
  }, []);

  function loadForm(value: ProfileInput) {
    setProfile({ ...emptyProfile, ...value });
    setSkillsText(value.skills.filter((item) => item.kind === "technical" || item.kind === "domain").map((item) => item.label).join(", "));
    setInterestsText(value.skills.filter((item) => item.kind === "interest").map((item) => item.label).join(", "));
    setRolesText(value.preferredRoles.join(", "));
    setIndustriesText(value.preferredIndustries.join(", "));
    setEducationText(rowsToText(value.education.map((item) => [item.institution, item.degree, item.graduationYear?.toString() ?? ""])));
    setExperienceText(rowsToText(value.experience.map((item) => [item.company, item.title, item.description])));
    setProjectsText(rowsToText(value.projects.map((item) => [item.name, item.description, item.url ?? ""])));
  }

  async function parseFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!/\.(pdf|docx)$/i.test(file.name)) { setError("Choose a PDF or DOCX resume."); event.target.value = ""; return; }
    if (file.size > 10 * 1024 * 1024) { setError("Choose a resume smaller than 10 MB."); event.target.value = ""; return; }
    setBusy(true); setError(""); setNotice(""); setFileName(file.name); setParseWarnings([]);
    try {
      const buffer = await file.arrayBuffer();
      let text = "";
      if (file.name.toLowerCase().endsWith(".pdf")) {
        const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
        pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
        const document = await pdfjs.getDocument({ data: new Uint8Array(buffer) }).promise;
        const pages: string[] = [];
        for (let pageNumber = 1; pageNumber <= document.numPages; pageNumber++) {
          const page = await document.getPage(pageNumber);
          const content = await page.getTextContent();
          let priorY: number | null = null;
          const lines: string[] = [];
          for (const item of content.items) {
            if (!item || !("str" in item)) continue;
            const y = item.transform[5];
            if (priorY !== null && Math.abs(priorY - y) > 3) lines.push("\n");
            lines.push(item.str);
            priorY = y;
          }
          pages.push(lines.join(" ").replace(/\s*\n\s*/g, "\n"));
        }
        text = pages.join("\n");
        await document.destroy();
      } else {
        const mammoth = await import("mammoth/mammoth.browser");
        const result = await mammoth.extractRawText({ arrayBuffer: buffer });
        text = result.value;
      }
      const { extractResumeText } = await import("@/lib/resume/extract");
      const result = extractResumeText(text);
      loadForm(result.profile);
      setExtracted(result.extractedFields);
      setParseWarnings(result.notices);
      setNotice("Review every extracted field below. Your resume was parsed in this browser and was not uploaded.");
    } catch (cause) {
      console.error(cause);
      setError(cause instanceof ZodError
        ? "The document text was extracted, but some fields exceeded profile limits. Edit those details manually and try again."
        : "This file could not be read. Try a text-based PDF or DOCX, or enter your profile manually.");
    } finally { setBusy(false); event.target.value = ""; }
  }

  async function save(event: React.FormEvent) {
    event.preventDefault(); setBusy(true); setError(""); setNotice("");
    const education = parseRows(educationText, 3).map(([institution, degree, year]) => ({ institution, degree, graduationYear: /^\d{4}$/.test(year) ? Number(year) : null }));
    const experience = parseRows(experienceText, 3).map(([company, title, description]) => ({ company, title, description }));
    const projects = parseRows(projectsText, 3).map(([name, description, url]) => ({ name, description, url }));
    const payload: ProfileInput = {
      ...profile,
      preferredRoles: rolesText.split(",").map((item) => item.trim()).filter(Boolean),
      preferredIndustries: industriesText.split(",").map((item) => item.trim()).filter(Boolean),
      skills: [
        ...skillsText.split(",").map((label) => label.trim()).filter(Boolean).map((label) => ({ label, kind: "technical" as const })),
        ...interestsText.split(",").map((label) => label.trim()).filter(Boolean).map((label) => ({ label, kind: "interest" as const })),
      ], education, experience, projects,
    };
    try {
      const response = await fetch("/api/profile", { method: "PUT", headers: { "content-type": "application/json" }, body: JSON.stringify(payload) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Profile could not be saved.");
      setProfile(result.profile); setNotice("Your profile is saved locally and ready to use for matching."); setExtracted([]); setParseWarnings([]);
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Profile could not be saved."); }
    finally { setBusy(false); }
  }

  if (loading) return <div className="panel panel-body"><div className="loading-state"><span className="spinner" />Loading your private profile…</div></div>;
  return <>
    <PageHeading eyebrow="Your story, your call" title={profile.fullName ? "Your profile" : "Start with your story."} subtitle="Add the details that should shape your matches. You can upload a CV or enter each field yourself, then review and edit everything before saving." />
    {error && <div style={{ marginBottom: 14 }}><Notice kind="error">{error}</Notice></div>}
    {notice && <div style={{ marginBottom: 14 }}><Notice kind="success">{notice}</Notice></div>}
    {parseWarnings.length > 0 && <div className="stack" style={{ marginBottom: 14 }}>{parseWarnings.map((warning) => <Notice key={warning}>{warning}</Notice>)}</div>}
    <div className="panel">
      <div className="panel-heading"><div><h2>Bring your background</h2><p>PDF or DOCX · processed in your browser · never uploaded</p></div><span className="review-badge"><UserRound />Private by default</span></div>
      <div className="panel-body">
        <label className="upload-zone" htmlFor="resume-upload"><span className="upload-mark"><UploadCloud size={18} /></span><span className="upload-copy"><strong>{fileName || "Choose a resume to extract your details"}</strong><span>{busy ? "Reading the document…" : "We extract text locally; you review each field before saving."}</span></span><span className="secondary-button button-small upload-button">{busy ? "Reading…" : "Choose file"}<ArrowRight size={12} /></span></label>
        <input id="resume-upload" className="file-input" type="file" accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document" onChange={parseFile} disabled={busy} />
        <div className="separator-label">or add your background manually</div>
        {extracted.length > 0 && <div className="review-badge" style={{ marginBottom: 16 }}><FileText />Parsed fields: {extracted.join(", ")}. Check and edit below.</div>}
        <form onSubmit={save}>
          <div className="form-section-title"><UserRound size={15} />Profile basics</div>
          <div className="form-grid">
            <Field label="Full name"><input className="input" autoComplete="name" value={profile.fullName} onChange={(e) => setProfile({ ...profile, fullName: e.target.value })} placeholder="Your name" /></Field>
            <Field label="Your email"><input className="input" type="email" autoComplete="email" value={profile.email} onChange={(e) => setProfile({ ...profile, email: e.target.value })} placeholder="you@example.com" /><small className="field-hint">Used only as the recipient for your own test email.</small></Field>
            <Field label="Portfolio or GitHub"><input className="input" type="url" autoComplete="url" value={profile.portfolioUrl} onChange={(e) => setProfile({ ...profile, portfolioUrl: e.target.value })} placeholder="https://github.com/yourname" /></Field>
            <Field label="Location"><input className="input" value={profile.location} onChange={(e) => setProfile({ ...profile, location: e.target.value })} placeholder="City, country" /></Field>
            <Field label="Work preference"><select className="select" value={profile.remotePreference} onChange={(e) => setProfile({ ...profile, remotePreference: e.target.value as ProfileInput["remotePreference"] })}><option>Any</option><option>Remote</option><option>Hybrid</option><option>On-site</option></select></Field>
            <Field label="Background summary" full><textarea className="textarea" value={profile.summary} onChange={(e) => setProfile({ ...profile, summary: e.target.value })} placeholder="A short summary in your own words. Leave blank if you prefer." /></Field>
          </div>
          <div className="form-section"><div className="form-section-title"><Wrench size={15} />What you bring</div><div className="form-grid">
            <Field label="Technical and domain skills" hint="Separate items with commas."><input className="input" value={skillsText} onChange={(e) => setSkillsText(e.target.value)} placeholder="TypeScript, APIs, data analysis" /></Field>
            <Field label="Interests" hint="Separate items with commas."><input className="input" value={interestsText} onChange={(e) => setInterestsText(e.target.value)} placeholder="Developer tools, climate, fintech" /></Field>
            <Field label="Education" hint="One entry per line: Institution | Degree | Graduation year" full><textarea className="textarea" value={educationText} onChange={(e) => setEducationText(e.target.value)} placeholder="IIT Bombay | B.Tech, Computer Science | 2025" /></Field>
            <Field label="Experience" hint="One entry per line: Company | Title | What you did" full><textarea className="textarea" value={experienceText} onChange={(e) => setExperienceText(e.target.value)} placeholder="Example Labs | Engineering Intern | Built a search feature in TypeScript" /></Field>
            <Field label="Projects" hint="One entry per line: Name | What you built | Link (optional)" full><textarea className="textarea" value={projectsText} onChange={(e) => setProjectsText(e.target.value)} placeholder="Campus map | Built a route planner with React and MapLibre | https://example.com" /></Field>
          </div></div>
          <div className="form-section"><div className="form-section-title"><BriefcaseBusiness size={15} />What you’re looking for</div><div className="form-grid">
            <Field label="Preferred roles" hint="Separate items with commas."><input className="input" value={rolesText} onChange={(e) => setRolesText(e.target.value)} placeholder="Software engineer, product engineer" /></Field>
            <Field label="Preferred industries" hint="Separate items with commas."><input className="input" value={industriesText} onChange={(e) => setIndustriesText(e.target.value)} placeholder="Developer tools, fintech" /></Field>
          </div></div>
          <div className="form-actions"><button className="primary-button" type="submit" disabled={busy}><Save size={14} />{busy ? "Saving…" : "Save my profile"}</button></div>
        </form>
      </div>
    </div>
  </>;
}

function Field({ label, hint, full, children }: { label: string; hint?: string; full?: boolean; children: React.ReactNode }) {
  return <label className={`field ${full ? "field-full" : ""}`}><span className="field-label">{label}</span>{children}{hint && <small className="field-hint">{hint}</small>}</label>;
}
