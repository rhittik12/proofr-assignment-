"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { EmptyState, EvidenceLink, Loading, PageHeading, StatusPill } from "@/components/app-ui";

export default function MatchesPage() {
  const [matches, setMatches] = useState<any[]>([]);
  const [needsProfile, setNeedsProfile] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    fetch("/api/matches").then(async (response) => { const data = await response.json(); if (!response.ok) throw new Error(data.error); return data; })
      .then((data) => { setMatches(data.matches ?? []); setNeedsProfile(data.needsProfile); }).catch((cause) => setError(cause instanceof Error ? cause.message : "Matches could not be loaded.")).finally(() => setLoading(false));
  }, []);
  return <>
    <PageHeading eyebrow="Founder directory" title="People worth a closer look." subtitle="Browse sourced founders and open a profile to review their background, company, and public contact details." />
    {error && <div className="inline-notice error-notice">{error}</div>}
    {loading ? <div className="panel panel-body"><Loading label="Comparing your profile with the founder map" /></div>
      : needsProfile ? <div className="panel"><EmptyState title="Your story comes first" body="Add your skills, interests, previous companies, education and preferred roles. Updraft will only rank from facts you choose to save." href="/app/profile" action="Add your profile" /></div>
      : matches.length ? <div className="stack">{matches.map((item) => <article className="panel" key={item.founderId}>
        <div className="panel-body" style={{ display: "grid", gridTemplateColumns: "minmax(0,1fr) auto", gap: 18, alignItems: "start" }}>
          <div>
            <div className="founder-profile-hero"><div className="founder-avatar-large">{item.founderName.slice(0, 1)}</div><div style={{ flex: 1 }}><div className="tiny-label">{item.startup.name} / {item.startup.industry}</div><h2 style={{ fontSize: 25, marginTop: 5 }}><Link href={`/app/founders/${item.founderId}`}>{item.founderName}</Link></h2><p>{item.founderPosition}</p></div><StatusPill status={item.email?.status ?? "not_found"} /></div>
            <div className="row-actions" style={{ marginTop: 16 }}><Link className="secondary-button button-small" href={`/app/founders/${item.founderId}`}>Open founder profile <ArrowUpRight size={13} /></Link>{item.sourceEvidence.slice(0, 1).map((source: any) => <EvidenceLink key={source.id} url={source.url} label="Founder source" />)}</div>
          </div>
        </div>
      </article>)}</div> : <div className="panel"><EmptyState title="No founders to show" body="There are no founder profiles available right now. Explore the startup directory to browse the company list." href="/app/startups" action="Explore startups" /></div>}
  </>;
}
