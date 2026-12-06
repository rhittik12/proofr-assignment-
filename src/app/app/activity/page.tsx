"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArrowUpRight, FileText, MessageSquareText, Send, Sparkles } from "lucide-react";
import { DateLabel, EmptyState, Loading, PageHeading } from "@/components/app-ui";

const labels: Record<string, string> = {
  draft_created: "Draft created", draft_updated: "Draft edited", draft_archived: "Draft archived",
  test_email_opened: "Test email opened", test_send_confirmed: "Test send confirmed by you", note_added: "Private note",
};
const icons: Record<string, typeof FileText> = { draft_created: FileText, draft_updated: FileText, draft_archived: FileText, test_email_opened: Send, test_send_confirmed: Send, note_added: MessageSquareText };

export default function ActivityPage() {
  const [activity, setActivity] = useState<any[]>([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    fetch("/api/activity").then(async (response) => { const data = await response.json(); if (!response.ok) throw new Error(data.error); setActivity(data.activity ?? []); })
      .catch((cause) => setError(cause instanceof Error ? cause.message : "Activity could not be loaded.")).finally(() => setLoading(false));
  }, []);
  const shown = useMemo(() => activity.filter((item) => filter === "all" || item.event.eventType.startsWith(filter)), [activity, filter]);
  return <>
    <PageHeading eyebrow="A record of your choices" title="Outreach log." subtitle="This tracks drafts and user actions only. It never claims an email was delivered or opened." action={<Link className="secondary-button" href="/app/drafts">Open email studio <ArrowUpRight size={13} /></Link>} />
    <div className="panel" style={{ padding: 12, marginBottom: 14, display: "flex", justifyContent: "space-between", alignItems: "center" }}><span className="muted" style={{ fontSize: 10 }}>{shown.length} recorded actions</span><select className="select" style={{ maxWidth: 210 }} value={filter} onChange={(event) => setFilter(event.target.value)} aria-label="Filter activity"><option value="all">All activity</option><option value="draft_">Drafts</option><option value="test_">Test-email steps</option><option value="note_">Notes</option></select></div>
    {error && <div className="inline-notice error-notice" style={{ marginBottom: 12 }}>{error}</div>}
    {loading ? <div className="panel panel-body"><Loading label="Loading your outreach log" /></div> : shown.length ? <section className="panel"><div className="panel-heading"><div><h2>Your timeline</h2><p>Newest first · times displayed in India Standard Time</p></div><Sparkles size={15} className="muted" /></div><div className="panel-body timeline">{shown.map((item) => { const Icon = icons[item.event.eventType] ?? Sparkles; return <article className="timeline-item" key={item.event.id}><span className="timeline-dot"><Icon size={11} /></span><div className="timeline-content"><strong>{labels[item.event.eventType] ?? "Activity recorded"} · <Link href={`/app/founders/${item.founder.id}`}>{item.founder.fullName}</Link> at {item.startup.name}</strong><p>{item.event.note}</p><DateLabel value={item.event.createdAt} />{item.draft && <Link className="text-link" style={{ marginTop: 7 }} href={`/app/drafts/${item.draft.id}`}>Open draft <ArrowUpRight size={11} /></Link>}</div></article>; })}</div></section> : <div className="panel"><EmptyState title="Nothing in the log yet" body="Create a draft, add a note or test the draft with your own email address. Each action will be recorded here." href="/app/matches" action="See your matches" /></div>}
  </>;
}
