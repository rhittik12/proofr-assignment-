"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArrowUpRight, Archive, FileText, Mail, Sparkles } from "lucide-react";
import { EmptyState, Loading, PageHeading } from "@/components/app-ui";

export default function DraftListPage() {
  const [drafts, setDrafts] = useState<any[]>([]);
  const [includeArchived, setIncludeArchived] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const visible = useMemo(() => drafts.filter((draft) => includeArchived ? draft.archived : !draft.archived), [drafts, includeArchived]);
  async function load() {
    setLoading(true); setError("");
    try { const response = await fetch("/api/drafts?archived=true"); const data = await response.json(); if (!response.ok) throw new Error(data.error); setDrafts(data.drafts ?? []); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Drafts could not be loaded."); }
    finally { setLoading(false); }
  }
  useEffect(() => { void load(); }, []);
  async function archive(id: string) {
    try { const response = await fetch(`/api/drafts/${id}`, { method: "PATCH" }); const data = await response.json(); if (!response.ok) throw new Error(data.error); await load(); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Draft could not be archived."); }
  }
  return <>
    <PageHeading eyebrow="Personal, not automated" title="Email studio." subtitle="Every draft is editable and saved locally. A test can only be addressed to the email in your profile; the app does not send to founders." />
    <div className="row-actions" style={{ justifyContent: "space-between", marginBottom: 13 }}><div className="row-actions"><button type="button" className={`quiet-button button-small ${!includeArchived ? "active" : ""}`} onClick={() => setIncludeArchived(false)}>Current</button><button type="button" className={`quiet-button button-small ${includeArchived ? "active" : ""}`} onClick={() => setIncludeArchived(true)}>Archived</button></div><span className="muted" style={{ fontSize: 10 }}>{visible.length} drafts</span></div>
    {error && <div className="inline-notice error-notice" style={{ marginBottom: 12 }}>{error}</div>}
    {loading ? <div className="panel panel-body"><Loading label="Loading saved drafts" /></div> : visible.length ? <section className="panel"><div className="table-wrap"><table className="tracker-table"><thead><tr><th>Founder</th><th>Company</th><th>Subject</th><th>Created</th><th>Status</th><th>Action</th></tr></thead><tbody>
      {visible.map((draft) => <tr key={draft.id}><td><Link href={`/app/founders/${draft.founder.id}`} className="table-name">{draft.founder.fullName}</Link></td><td>{draft.startup.name}</td><td><Link href={`/app/drafts/${draft.id}`}>{draft.subject}</Link></td><td>{new Date(draft.createdAt).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata" })}</td><td><span className="pill">{draft.archived ? "Archived" : "Draft"}</span></td><td><div className="row-actions"><Link className="link-arrow" href={`/app/drafts/${draft.id}`} aria-label="Edit draft"><ArrowUpRight size={13} /></Link>{!draft.archived && <button type="button" className="quiet-button button-small" onClick={() => archive(draft.id)}><Archive size={12} />Archive</button>}</div></td></tr>)}
    </tbody></table></div></section> : <div className="panel"><EmptyState title={includeArchived ? "Nothing archived yet" : "Your studio is ready"} body={includeArchived ? "When you archive a draft, it will stay here for reference." : "Open a founder profile and choose “Create grounded email”. The draft will appear here for editing."} href="/app/matches" action="Browse founder matches" /></div>}
  </>;
}
