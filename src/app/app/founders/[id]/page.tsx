"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowUpRight, FileText, Mail, MapPin } from "lucide-react";
import { EvidenceLink, Loading, Notice, PageHeading, StatusPill } from "@/components/app-ui";

export default function FounderProfilePage() {
  const { id } = useParams<{ id: string }>();
  const [founder, setFounder] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    fetch(`/api/founders/${encodeURIComponent(id)}`).then(async (response) => { const data = await response.json(); if (!response.ok) throw new Error(data.error); return data; })
      .then((data) => { if (active) setFounder(data.founder); }).catch((cause) => { if (active) setError(cause instanceof Error ? cause.message : "Founder profile could not be loaded."); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id]);
  async function createDraft() {
    setBusy(true); setError("");
    try {
      const response = await fetch("/api/drafts", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ founderId: id }) });
      const data = await response.json(); if (!response.ok) throw new Error(data.error ?? "Draft could not be created.");
      window.location.assign(`/app/drafts/${data.draft.id}`);
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Draft could not be created."); }
    finally { setBusy(false); }
  }
  if (loading) return <div className="panel panel-body"><Loading label="Loading the sourced founder profile" /></div>;
  if (!founder) return <><PageHeading eyebrow="Founder profile" title="Profile unavailable." subtitle={error} /><Link className="secondary-button" href="/app/matches"><ArrowLeft size={13} />Back to matches</Link></>;
  return <>
    <div style={{ marginBottom: 17 }}><Link className="text-link" href="/app/matches"><ArrowLeft size={14} />Back to matches</Link></div>
    <PageHeading eyebrow={founder.startup.name} title={founder.fullName} subtitle={founder.position} action={<button className="primary-button" type="button" onClick={createDraft} disabled={busy}><FileText size={14} />{busy ? "Building your draft…" : "Create grounded email"}</button>} />
    {error && <div style={{ marginBottom: 13 }}><Notice kind="error">{error}</Notice></div>}
    <div className="founder-detail-grid">
      <div className="stack">
        <section className="panel"><div className="panel-body">
          <div className="founder-profile-hero"><div className="founder-avatar-large">{founder.fullName.slice(0, 1)}</div><div style={{ flex: 1 }}><h2>{founder.fullName}</h2><p>{founder.position} · <Link className="text-link" href={`/app/startups/${founder.startup.id}`}>{founder.startup.name} <ArrowUpRight size={12} /></Link></p></div></div>
          <p style={{ margin: "20px 0 0", color: "#6f808c", fontSize: 11, lineHeight: 1.8 }}>{founder.background}</p>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 15, marginTop: 19 }}><div><div className="tiny-label">Education</div><p style={{ color: "#70828e", fontSize: 10, lineHeight: 1.6 }}>{founder.education ?? "Not found in reviewed sources"}</p></div><div><div className="tiny-label">Previous company</div><p style={{ color: "#70828e", fontSize: 10, lineHeight: 1.6 }}>{founder.priorCompany ?? "Not found in reviewed sources"}</p></div></div>
          <div style={{ marginTop: 10 }}><div className="tiny-label" style={{ marginBottom: 8 }}>Sourced profile areas</div><div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>{founder.expertiseTags.length ? founder.expertiseTags.map((tag: string) => <span className="tag" key={tag}>{tag}</span>) : <span className="muted" style={{ fontSize: 10 }}>No founder-specific expertise tags available.</span>}</div></div>
        </div></section>
      </div>
      <div className="stack">
        <section className="panel"><div className="panel-heading"><div><h2>Contact details</h2><p>No guessed addresses or founder sends.</p></div><Mail size={15} className="muted" /></div><div className="panel-body stack">
          <div><StatusPill status={founder.email?.status ?? "not_found"} /></div>
          {founder.email?.email ? <div className="email-evidence-item"><strong>{founder.email.email}</strong><p>{founder.email.discoveryMethod}</p>{founder.email.sourceUrl && <EvidenceLink url={founder.email.sourceUrl} label="Email source" />}</div> : <p style={{ margin: 0, color: "#82909a", fontSize: 10, lineHeight: 1.7 }}>A direct professional email was not found in the reviewed public sources. No pattern-based guess was saved.</p>}
          {founder.linkedinUrl ? <a className="text-link" href={founder.linkedinUrl} target="_blank" rel="noreferrer">Public profile <ArrowUpRight size={12} /></a> : <span className="muted" style={{ fontSize: 10 }}>A LinkedIn profile link was not verified.</span>}
          <div className="inline-notice">Test-only send is available in the email studio and will use your own profile address. Real-founder send is disabled.</div>
        </div></section>
        <section className="panel"><div className="panel-heading"><div><h2>Evidence</h2><p>Reviewed {founder.researchedAt}</p></div></div><div className="panel-body source-list">{founder.sourceEvidence.map((source: any) => <EvidenceLink key={source.id} url={source.url} label={source.label} scope={source.factScope} />)}<EvidenceLink url={founder.startup.website} label="Company website" scope="Product and company context" /></div></section>
        <section className="panel"><div className="panel-heading"><div><h2>Company context</h2><p>{founder.startup.industry}</p></div></div><div className="panel-body"><p style={{ margin: 0, color: "#71828c", fontSize: 10, lineHeight: 1.75 }}>{founder.startup.productDescription}</p><p style={{ margin: "10px 0 0", color: "#91a0a8", fontSize: 9 }}><MapPin size={11} style={{ verticalAlign: "-2px", marginRight: 4 }} />{founder.startup.headquarters ?? "Location unknown"}</p></div></section>
      </div>
    </div>
  </>;
}
