"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArrowUpRight, Search, UsersRound } from "lucide-react";
import { EmptyState, Loading, PageHeading, StatusPill } from "@/components/app-ui";

export default function ContactsPage() {
  const [contacts, setContacts] = useState<any[]>([]);
  const [query, setQuery] = useState("");
  const [industry, setIndustry] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    fetch("/api/contacts").then(async (response) => { const data = await response.json(); if (!response.ok) throw new Error(data.error); setContacts(data.contacts ?? []); })
      .catch((cause) => setError(cause instanceof Error ? cause.message : "Saved contacts could not be loaded.")).finally(() => setLoading(false));
  }, []);
  const industries = [...new Set(contacts.map((contact) => contact.startup.industry))].sort();
  const shown = useMemo(() => contacts.filter((contact) => {
    const text = `${contact.founder.fullName} ${contact.startup.name} ${contact.founder.position}`.toLocaleLowerCase();
    return (!query || text.includes(query.toLocaleLowerCase())) && (!industry || contact.startup.industry === industry);
  }), [contacts, query, industry]);
  return <>
    <PageHeading eyebrow="Contacts you chose to keep" title="Saved founder contacts." subtitle="A founder enters this list when you create a saved draft. Search and filter your shortlist; no message is sent by saving a contact or draft." />
    <section className="panel filter-panel" style={{ gridTemplateColumns: "minmax(220px,1fr) minmax(190px,.6fr) auto", marginBottom: 13 }}>
      <div className="search-field"><Search size={14} /><input className="input" aria-label="Search saved contacts" placeholder="Search founder, company or role" value={query} onChange={(event) => setQuery(event.target.value)} /></div>
      <select className="select" aria-label="Filter saved contacts by industry" value={industry} onChange={(event) => setIndustry(event.target.value)}><option value="">All industries</option>{industries.map((item) => <option key={item}>{item}</option>)}</select>
      <button className="quiet-button button-small" type="button" onClick={() => { setQuery(""); setIndustry(""); }}>Clear</button>
    </section>
    <div className="results-meta"><span>{loading ? "Updating your list…" : `${shown.length} saved ${shown.length === 1 ? "contact" : "contacts"}`}</span><Link href="/app/matches" className="text-link">Discover founders <ArrowUpRight size={12} /></Link></div>
    {error && <div className="inline-notice error-notice" style={{ marginBottom: 13 }}>{error}</div>}
    {loading ? <div className="panel panel-body"><Loading label="Loading saved contacts" /></div> : shown.length ? <section className="panel"><div className="table-wrap"><table className="tracker-table"><thead><tr><th>Founder</th><th>Company</th><th>Role</th><th>Email</th><th>Drafts</th><th>Latest</th><th>Open</th></tr></thead><tbody>
      {shown.map((contact) => <tr key={contact.founder.id}><td><Link className="table-name" href={`/app/founders/${contact.founder.id}`}>{contact.founder.fullName}</Link></td><td>{contact.startup.name}<small style={{ display: "block", marginTop: 4, color: "#9aa5aa" }}>{contact.startup.industry}</small></td><td>{contact.founder.position}</td><td><StatusPill status={contact.email?.status ?? "not_found"} /></td><td>{contact.draftCount}</td><td>{new Date(contact.latestDraft.updatedAt).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata" })}</td><td><Link className="link-arrow" href={`/app/drafts/${contact.latestDraft.id}`} aria-label={`Open ${contact.founder.fullName} latest email draft`}><ArrowUpRight size={13} /></Link></td></tr>)}
    </tbody></table></div></section> : contacts.length ? <div className="panel"><EmptyState title="No saved contacts match" body="Try a wider search or clear the industry filter." /></div> : <div className="panel"><EmptyState title="Your shortlist starts with a draft" body="Create a personalized draft from a founder profile to save that founder here. You can edit, archive and track it later." href="/app/matches" action="See your founder matches" /></div>}
  </>;
}
