"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowUpRight, Archive, Check, Copy, ExternalLink, FileText, Mail, RefreshCw, ShieldCheck, Sparkles } from "lucide-react";
import { EvidenceLink, Notice, PageHeading } from "@/components/app-ui";
import type { getDraft } from "@/lib/outreach/repository";
import type { SavedProfile } from "@/lib/profile/repository";

type DraftData = NonNullable<ReturnType<typeof getDraft>>;
type ProfileData = SavedProfile | null;

function cleanDraftBody(value: string) {
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F]/gu, "");
}

export function DraftEditor({ id, initialDraft, initialProfile }: { id: string; initialDraft: DraftData; initialProfile: ProfileData }) {
  const router = useRouter();
  const [draft, setDraft] = useState<DraftData>(initialDraft);
  const [profile] = useState<ProfileData>(initialProfile);
  const [subject, setSubject] = useState(initialDraft.subject);
  const [body, setBody] = useState(() => cleanDraftBody(initialDraft.body));
  const [hydrated, setHydrated] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [copied, setCopied] = useState("");
  const [testOpen, setTestOpen] = useState(false);
  const [testOpened, setTestOpened] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [note, setNote] = useState("");

  useEffect(() => { setHydrated(true); }, []);

  async function save() {
    setBusy(true); setError(""); setNotice("");
      try { const response = await fetch(`/api/drafts/${id}`, { method: "PUT", headers: { "content-type": "application/json" }, body: JSON.stringify({ subject, body }) }); const data = await response.json(); if (!response.ok) throw new Error(data.error); setDraft(data.draft); setSubject(data.draft.subject); setBody(data.draft.body); setNotice("Your edits are saved locally."); return true; }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Draft could not be saved."); return false; }
    finally { setBusy(false); }
  }
  async function copy(value: string, type: string) {
    try { await navigator.clipboard.writeText(value); setCopied(type); window.setTimeout(() => setCopied(""), 1800); }
    catch { setError("Clipboard access was blocked. Select the text and copy it manually."); }
  }
  async function openTest() {
    if (!profile?.email) { setError("Add your own email in your profile first."); return; }
    setBusy(true); setError("");
    try {
        if (!await save()) throw new Error("Save the draft before opening the test email.");
      const response = await fetch("/api/outreach/test-email", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ draftId: id, profileEmail: profile.email, kind: "test_email_opened" }) });
      const data = await response.json(); if (!response.ok) throw new Error(data.error);
      setTestOpened(true); window.location.assign(data.composeUrl);
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Gmail compose could not be opened."); }
    finally { setBusy(false); }
  }
  async function confirmTest() {
    if (!profile?.email) { setError("Add your own email in your profile first."); return; }
    setBusy(true); setError("");
    try { const response = await fetch("/api/outreach/test-email", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ draftId: id, profileEmail: profile.email, kind: "test_send_confirmed" }) }); const data = await response.json(); if (!response.ok) throw new Error(data.error); setConfirmed(true); setNotice("Your confirmation is recorded. Updraft has not verified delivery or opening."); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Confirmation could not be recorded."); }
    finally { setBusy(false); }
  }
  async function archive() {
    setBusy(true);
    try { const response = await fetch(`/api/drafts/${id}`, { method: "PATCH" }); const data = await response.json(); if (!response.ok) throw new Error(data.error); router.push("/app/drafts"); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Draft could not be archived."); }
    finally { setBusy(false); }
  }
  async function regenerate() {
    setBusy(true); setError("");
    try { const response = await fetch("/api/drafts", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ founderId: draft.founderId }) }); const data = await response.json(); if (!response.ok) throw new Error(data.error); window.location.assign(`/app/drafts/${data.draft.id}`); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "A fresh draft could not be created."); }
    finally { setBusy(false); }
  }
  async function saveNote(event: React.FormEvent) {
    event.preventDefault(); if (!note.trim()) return; setBusy(true); setError("");
    try { const response = await fetch("/api/outreach/note", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ founderId: draft.founderId, draftId: id, note }) }); const data = await response.json(); if (!response.ok) throw new Error(data.error); setNote(""); setNotice("Your note was added to the outreach log."); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Note could not be saved."); }
    finally { setBusy(false); }
  }

  return <>
    <div style={{ marginBottom: 16 }}><Link className="text-link" href="/app/drafts"><ArrowLeft size={14} />Back to your drafts</Link></div>
    <PageHeading eyebrow={`For ${draft.founder.fullName} · ${draft.startup.name}`} title="Your email draft." subtitle="This draft is saved in Email studio. Edit it to sound like you; nothing is sent automatically." action={<div className="row-actions"><span className="pill">Saved {new Date(draft.updatedAt).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata" })}</span><button type="button" className="secondary-button button-small" onClick={regenerate} disabled={busy || !hydrated}><RefreshCw size={12} />Regenerate</button></div>} />
    {error && <div style={{ marginBottom: 12 }}><Notice kind="error">{error}</Notice></div>}{notice && <div style={{ marginBottom: 12 }}><Notice kind="success">{notice}</Notice></div>}
    <div className="email-layout">
      <section className="panel"><div className="panel-heading"><div><h2>Edit the draft</h2><p>Nothing is sent from this screen.</p></div><FileText size={15} className="muted" /></div><div className="panel-body">
        <div className="email-edit-group"><label className="email-label" htmlFor="subject">Subject</label><input id="subject" className="input" value={subject} onChange={(event) => setSubject(event.currentTarget.value)} disabled={!hydrated} maxLength={180} /></div>
        <div className="email-edit-group"><label className="email-label" htmlFor="body">Email body</label><textarea id="body" className="textarea email-body" value={body} onChange={(event) => setBody(cleanDraftBody(event.currentTarget.value))} disabled={!hydrated} maxLength={6000} /></div>
        <div className="email-toolbar"><div className="email-toolbar-left"><button type="button" className="secondary-button button-small" onClick={() => copy(subject, "subject")} disabled={!hydrated}><Copy size={12} />{copied === "subject" ? "Copied" : "Copy subject"}</button><button type="button" className="secondary-button button-small" onClick={() => copy(body, "body")} disabled={!hydrated}><Copy size={12} />{copied === "body" ? "Copied" : "Copy body"}</button></div><div className="email-toolbar-right"><button type="button" className="primary-button button-small" onClick={save} disabled={busy || !hydrated}><Check size={12} />{busy ? "Saving…" : "Save edits"}</button><button type="button" className="quiet-button button-small" onClick={archive} disabled={busy || !hydrated}><Archive size={12} />Archive</button></div></div>
        <div className="inline-notice" style={{ marginTop: 14 }}><ShieldCheck size={13} />Real-founder send is unavailable. This draft does not attach your resume; add it manually before sending outside Updraft.</div>
      </div></section>
      <div className="stack">
        <section className="panel"><div className="panel-heading"><div><h2>Evidence used</h2><p>Exact facts supplied to the draft builder.</p></div><Sparkles size={14} className="muted" /></div><div className="panel-body">{draft.evidence.map((item: string, index: number) => <div className="email-evidence-item" key={`${item}-${index}`}><span style={{ color: "#749783", marginRight: 7 }}>0{index + 1}</span>{item}</div>)}</div></section>
        <section className="panel"><div className="panel-heading"><div><h2>Safe test email</h2><p>The recipient is locked to your own profile.</p></div><Mail size={15} className="muted" /></div><div className="panel-body stack">
          {profile?.email ? <><div className="tiny-label">Your profile address</div><div className="dialog-email" style={{ margin: 0 }}>{profile.email}</div><p style={{ margin: 0, color: "#87959c", fontSize: 10, lineHeight: 1.6 }}>Opens Gmail in this tab with the saved draft prefilled to your address. Your Updraft draft stays saved in Email studio; you choose whether to send the Gmail copy.</p><button type="button" className="primary-button" onClick={() => setTestOpen(true)} disabled={busy || !hydrated}><Mail size={13} />Open a test to myself</button>{testOpened && <div className="inline-notice">Gmail compose was opened. Updraft cannot verify delivery or opens.</div>}{testOpened && !confirmed && <button type="button" className="secondary-button" onClick={confirmTest} disabled={busy || !hydrated}><Check size={13} />I sent this test to myself</button>}{confirmed && <div className="inline-notice success-notice">Your action is recorded as user-confirmed. Delivery and opens remain unverified.</div>}</> : <><div className="inline-notice">Add your own address in your profile to enable this test-only step.</div><Link className="secondary-button" href="/app/profile">Add my email <ArrowUpRight size={12} /></Link></>}
        </div></section>
        <section className="panel"><div className="panel-heading"><div><h2>Add a private note</h2><p>Keep a reminder with this contact.</p></div></div><div className="panel-body"><form className="note-form" onSubmit={saveNote}><input className="input" aria-label="Outreach note" placeholder="What should you remember?" value={note} onChange={(event) => setNote(event.target.value)} disabled={!hydrated} /><button className="secondary-button button-small" type="submit" disabled={busy || !hydrated || !note.trim()}>Save note</button></form></div></section>
        <section className="panel"><div className="panel-heading"><div><h2>Original sources</h2><p>Open and verify the underlying facts.</p></div><ExternalLink size={14} className="muted" /></div><div className="panel-body source-list">{draft.sourceEvidence.map((source: any) => <EvidenceLink key={source.id} url={source.url} label={source.label} scope={source.factScope} />)}<EvidenceLink url={draft.startup.website} label={`${draft.startup.name} website`} scope="Official company website" /></div></section>
      </div>
    </div>
    <AnimatePresence>{testOpen && <motion.div className="dialog-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(event) => event.target === event.currentTarget && setTestOpen(false)}><motion.div className="dialog" initial={{ opacity: 0, y: 12, scale: .98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 8, scale: .99 }} transition={{ duration: .2 }} role="dialog" aria-modal="true" aria-labelledby="test-email-title"><h2 id="test-email-title">Open a Gmail draft to yourself</h2><p>This opens Gmail with the current subject and message prefilled to your profile address. It will not send until you choose Send.</p><span className="dialog-email">{profile?.email ?? "No profile email saved"}</span><div className="inline-notice"><ShieldCheck size={13} />The recipient is locked to your own profile. No founder address can be selected here.</div><div className="dialog-actions"><button type="button" className="secondary-button" onClick={() => setTestOpen(false)}>Cancel</button><button type="button" className="primary-button" disabled={busy || !profile?.email} onClick={async () => { setTestOpen(false); await openTest(); }}><ExternalLink size={13} />Open Gmail compose</button></div></motion.div></motion.div>}</AnimatePresence>
  </>;
}

