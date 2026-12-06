"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, ArrowUpRight, Building2, MapPin, UsersRound } from "lucide-react";
import { useEffect, useState } from "react";
import { EvidenceLink, Loading, PageHeading, StatusPill } from "@/components/app-ui";

export default function StartupDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [company, setCompany] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    fetch(`/api/startups/${encodeURIComponent(id)}`).then(async (response) => { const data = await response.json(); if (!response.ok) throw new Error(data.error); return data.startup; })
      .then((row) => { if (active) setCompany(row); }).catch((cause) => { if (active) setError(cause instanceof Error ? cause.message : "Company details could not be loaded."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id]);
  if (loading) return <div className="panel panel-body"><Loading label="Loading the company record" /></div>;
  if (error || !company) return <><PageHeading eyebrow="Startup map" title="Company not found." subtitle={error} /><Link className="secondary-button" href="/app/startups"><ArrowLeft size={14} />Back to the startup map</Link></>;
  return <>
    <div style={{ marginBottom: 17 }}><Link className="text-link" href="/app/startups"><ArrowLeft size={14} />Back to the startup map</Link></div>
    <PageHeading eyebrow={company.industry} title={company.name} subtitle={company.description} action={<a className="secondary-button" href={company.website} target="_blank" rel="noreferrer">Company website <ArrowUpRight size={14} /></a>} />
    <div className="founder-detail-grid">
      <div className="stack">
        <section className="panel"><div className="panel-heading"><div><h2>Company at a glance</h2><p>Known product details from the company source.</p></div><Building2 size={16} className="muted" /></div><div className="panel-body stack">
          <p style={{ margin: 0, color: "#6f808c", fontSize: 11, lineHeight: 1.75 }}>{company.productDescription}</p>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}><div><div className="tiny-label">Sourced location</div><div style={{ marginTop: 7, color: "#647785", fontSize: 11 }}><MapPin size={12} style={{ verticalAlign: "-2px", marginRight: 5 }} />{company.headquarters ?? "Unknown"}</div></div><div><div className="tiny-label">Stage</div><div style={{ marginTop: 7, color: "#647785", fontSize: 11 }}>{company.stage ?? "Not stated in source"}</div></div></div>
          <div><div className="tiny-label" style={{ marginBottom: 8 }}>Product areas</div><div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>{company.productTags.map((tag: string) => <span className="tag" key={tag}>{tag}</span>)}</div></div>
          {company.technologyInfo ? <div><div className="tiny-label">Technology information</div><p style={{ color: "#748590", fontSize: 10 }}>{company.technologyInfo}</p></div> : <div className="inline-notice">The company’s internal technology stack was not verified in the reviewed sources.</div>}
        </div></section>
        <section className="panel"><div className="panel-heading"><div><h2>Founder directory</h2><p>Each profile includes the exact source used for its biography.</p></div><UsersRound size={16} className="muted" /></div><div className="panel-body">
          {company.founders.map((person: any) => <div className="founder-row" key={person.id}><span className="founder-avatar">{person.fullName.slice(0, 1)}</span><div className="founder-row-content"><strong>{person.fullName}</strong><small>{person.position}</small></div><StatusPill status={person.email?.status ?? "not_found"} /><Link className="link-arrow" aria-label={`Open ${person.fullName} profile`} href={`/app/founders/${person.id}`}><ArrowUpRight size={14} /></Link></div>)}
        </div></section>
      </div>
      <div className="stack">
        <section className="panel"><div className="panel-heading"><div><h2>Source notes</h2><p>Last researched {company.researchedAt}</p></div></div><div className="panel-body source-list">{company.sourceEvidence.map((source: any) => <EvidenceLink key={source.id} url={source.url} label={source.label} scope={source.factScope} />)}</div></section>
        <div className="inline-notice">We do not infer email addresses or represent company leaders as reachable. The email field shows “Not found” where a direct public address was not in the reviewed sources.</div>
      </div>
    </div>
  </>;
}
