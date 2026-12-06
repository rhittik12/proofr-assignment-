"use client";

import Link from "next/link";
import { ExternalLink, MapPin, Search, UsersRound } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { EmptyState, Loading, PageHeading } from "@/components/app-ui";

type Startup = { id: string; name: string; description: string; website: string; industry: string; stage: string | null; headquarters: string | null; productTags: string[]; founderCount: number };
type Filters = { industries: string[]; stages: string[]; locations: string[] };

export default function StartupExplorerPage() {
  const [rows, setRows] = useState<Startup[]>([]);
  const [filters, setFilters] = useState<Filters>({ industries: [], stages: [], locations: [] });
  const [draft, setDraft] = useState({ q: "", industry: "", stage: "", location: "", technology: "" });
  const [applied, setApplied] = useState(draft);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const technologies = useMemo(() => [...new Set(rows.flatMap((company) => company.productTags))].sort(), [rows]);

  useEffect(() => {
    let active = true;
    setLoading(true); setError("");
    const params = new URLSearchParams(Object.entries(applied).filter(([, value]) => value));
    fetch(`/api/startups?${params}`).then(async (response) => { const data = await response.json(); if (!response.ok) throw new Error(data.error); return data; })
      .then((data) => { if (active) { setRows(data.startups); setFilters(data.filters); } })
      .catch((cause) => { if (active) setError(cause instanceof Error ? cause.message : "Startups could not be loaded."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [applied]);

  function clearFilters() { const reset = { q: "", industry: "", stage: "", location: "", technology: "" }; setDraft(reset); setApplied(reset); }
  return <>
    <PageHeading eyebrow="A map of Indian-founded builders" title="Explore the landscape." subtitle="Search company facts and product areas. Every record has a source; unknown funding stage, tech stack and founder contact details stay unknown." />
    <div className="panel filter-panel">
      <div className="search-field"><Search size={14} /><input className="input" aria-label="Search startups" placeholder="Search name or product" value={draft.q} onChange={(event) => setDraft({ ...draft, q: event.target.value })} onKeyDown={(event) => event.key === "Enter" && setApplied(draft)} /></div>
      <select className="select" aria-label="Filter by industry" value={draft.industry} onChange={(event) => setDraft({ ...draft, industry: event.target.value })}><option value="">All industries</option>{filters.industries.map((industry) => <option key={industry}>{industry}</option>)}</select>
      <select className="select" aria-label="Filter by stage" value={draft.stage} onChange={(event) => setDraft({ ...draft, stage: event.target.value })}><option value="">Any stage</option>{filters.stages.map((stage) => <option key={stage}>{stage}</option>)}</select>
      <select className="select" aria-label="Filter by location" value={draft.location} onChange={(event) => setDraft({ ...draft, location: event.target.value })}><option value="">All locations</option>{filters.locations.map((location) => <option key={location}>{location}</option>)}</select>
      <select className="select" aria-label="Filter by product area" value={draft.technology} onChange={(event) => setDraft({ ...draft, technology: event.target.value })}><option value="">Any product area</option>{technologies.map((tag) => <option key={tag}>{tag}</option>)}</select>
      <button className="primary-button filter-action" type="button" onClick={() => setApplied(draft)}>Apply filters</button>
    </div>
    <div className="results-meta"><span>{loading ? "Updating the map…" : `${rows.length} ${rows.length === 1 ? "company" : "companies"}`}</span><button className="quiet-button button-small" onClick={clearFilters} type="button">Clear filters</button></div>
    {error && <div className="inline-notice error-notice" style={{ marginBottom: 12 }}>{error}</div>}
    {loading ? <div className="panel panel-body"><Loading label="Loading sourced companies" /></div> : rows.length ? <div className="startup-grid">{rows.map((company) => <article key={company.id} className="startup-card">
      <div className="startup-card-top"><span className="company-monogram">{company.name.slice(0, 1)}</span><span className="pill">{company.industry}</span></div>
      <Link href={`/app/startups/${company.id}`}><h3>{company.name}</h3></Link>
      <p>{company.description}</p>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 5, marginTop: 11 }}>{company.productTags.slice(0, 3).map((tag) => <span key={tag} className="tag">{tag}</span>)}</div>
      <div className="startup-card-foot"><span><MapPin size={12} />{company.headquarters?.split(";")[0] ?? "Location unknown"}</span><span><UsersRound size={12} />{company.founderCount} {company.founderCount === 1 ? "founder" : "founders"}</span><a aria-label={`Visit ${company.name} website`} href={company.website} target="_blank" rel="noreferrer"><ExternalLink size={13} /></a></div>
    </article>)}</div> : <div className="panel"><EmptyState title="No companies match those filters" body="Try a wider search or clear your filters to return to all sourced companies." /></div>}
  </>;
}
