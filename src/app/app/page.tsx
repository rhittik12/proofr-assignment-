"use client";

import Link from "next/link";
import { ArrowRight, ArrowUpRight, BriefcaseBusiness, Compass, FileText, MailCheck, MailSearch, ShieldCheck, UsersRound } from "lucide-react";
import { useEffect, useState } from "react";
import { EmptyState, Loading, Notice, PageHeading } from "@/components/app-ui";

type Overview = { profile: any; startupCount: number; founderCount: number; matchCount: number; draftCount: number; recentActivity: any[]; emailAvailableCount: number; testSendCount: number; activityCount: number; loading: boolean };

export default function OverviewPage() {
  const [data, setData] = useState<Overview>({ profile: null, startupCount: 0, founderCount: 0, matchCount: 0, draftCount: 0, recentActivity: [], emailAvailableCount: 0, testSendCount: 0, activityCount: 0, loading: true });
  const [loadError, setLoadError] = useState("");
  useEffect(() => {
    let active = true;
    fetch("/api/dashboard").then(async (response) => {
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Overview data could not be loaded.");
      return result;
    }).then((result) => {
      if (!active) return;
      setData({
        profile: result.profile ?? null,
        startupCount: Number.isFinite(result.startupCount) ? result.startupCount : 0,
        founderCount: Number.isFinite(result.founderCount) ? result.founderCount : 0,
        matchCount: Number.isFinite(result.matchCount) ? result.matchCount : 0,
        draftCount: Number.isFinite(result.draftCount) ? result.draftCount : 0,
        recentActivity: Array.isArray(result.recentActivity) ? result.recentActivity : [],
        emailAvailableCount: Number.isFinite(result.emailAvailableCount) ? result.emailAvailableCount : 0,
        testSendCount: Number.isFinite(result.testSendCount) ? result.testSendCount : 0,
        activityCount: Number.isFinite(result.activityCount) ? result.activityCount : 0,
        loading: false,
      });
    }).catch(() => {
      if (active) { setLoadError("Overview data could not be loaded. Please refresh and try again."); setData((current) => ({ ...current, loading: false })); }
    });
    return () => { active = false; };
  }, []);
  const events = data.recentActivity.slice(0, 5);
  return <>
    <PageHeading eyebrow="Your starting point" title="A little momentum." subtitle="A focused place to find your fit, shape a thoughtful introduction, and keep track of the conversations you choose to start." />
    {loadError && <div style={{ marginBottom: 14 }}><Notice kind="error">{loadError}</Notice></div>}
    <section className="welcome-strip">
      <div className="welcome-copy"><div className="page-eyebrow">{data.profile ? "YOUR NEXT CHAPTER" : "START WITH YOUR STORY"}</div><h2>{data.profile?.fullName ? `Good to see you, ${data.profile.fullName.split(" ")[0]}.` : "The right fit starts with you."}</h2><p>{data.profile ? "Your profile is saved privately in this local workspace. Explore the companies, then see which founders connect with your actual experience." : "Add a resume or jot down a few details. Nothing is guessed or saved until you review and choose to save."}</p></div>
      <Link className="primary-button welcome-cta" href={data.profile ? "/app/matches" : "/app/profile"}>{data.profile ? "See your matches" : "Build your profile"}<ArrowRight size={15} /></Link>
    </section>
    <section className="stats-grid" aria-label="Workspace summary">
      {[
        { label: "Startups sourced", value: data.loading ? "—" : data.startupCount, note: "Company facts link to sources", icon: Compass },
        { label: "Founders in the map", value: data.loading ? "—" : data.founderCount, note: "Emails are never guessed", icon: UsersRound },
        { label: "Profile-fit matches", value: data.loading ? "—" : data.matchCount, note: data.profile ? "Based on your saved profile" : "Add your profile to rank", icon: BriefcaseBusiness },
        { label: "Saved drafts", value: data.loading ? "—" : data.draftCount, note: "Test emails go only to you", icon: FileText },
        { label: "Public emails available", value: data.loading ? "—" : data.emailAvailableCount, note: "Directly published only", icon: MailSearch },
        { label: "Test-send confirmations", value: data.loading ? "—" : data.testSendCount, note: "User-confirmed, not delivery proof", icon: MailCheck },
        { label: "Outreach activity", value: data.loading ? "—" : data.activityCount, note: "Drafts, notes and test actions", icon: ShieldCheck },
      ].map(({ label, value, note, icon: Icon }) => <article className="panel stat-card" key={label}><div className="stat-top"><span>{label}</span><Icon size={15} /></div><div className="stat-value">{value}</div><div className="stat-foot">{note}</div></article>)}
    </section>
    <div className="overview-grid">
      <section className="panel">
        <div className="panel-heading"><div><h2>Recent activity</h2><p>Only actions recorded in this workspace.</p></div><Link className="text-link" href="/app/activity">See all <ArrowRight size={13} /></Link></div>
        {data.loading ? <div className="panel-body"><Loading /></div> : events.length ? <div className="activity-list">{events.map((item: any) => <div className="activity-item" key={item.event.id}><div className="activity-dot"><MailCheck size={13} /></div><div><p>{eventDescription(item.event.eventType)} · {item.founder.fullName} at {item.startup.name}</p><small>{new Date(item.event.createdAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" })} IST</small></div></div>)}</div> : <EmptyState title="Your log is ready" body="Saved drafts, test-email steps and notes will appear here as you use the workspace." />}
      </section>
      <section className="panel">
        <div className="panel-heading"><div><h2>Take a next step</h2><p>Make progress at your pace.</p></div></div>
        <div className="panel-body quick-links">
          <Link className="quick-link" href="/app/profile"><span className="quick-link-icon"><BriefcaseBusiness size={15} /></span><span><strong>Your story</strong><small>Review skills, experience and goals</small></span><ArrowUpRight size={14} /></Link>
          <Link className="quick-link" href="/app/startups"><span className="quick-link-icon"><Compass size={15} /></span><span><strong>Explore startups</strong><small>Search the sourced company map</small></span><ArrowUpRight size={14} /></Link>
        </div>
      </section>
    </div>
  </>;
}

function eventDescription(type: string) {
  const descriptions: Record<string, string> = { draft_created: "Draft created", draft_updated: "Draft edited", test_email_opened: "Test email opened", test_send_confirmed: "Test send confirmed by you", draft_archived: "Draft archived", note_added: "Note added" };
  return descriptions[type] ?? "Activity recorded";
}
