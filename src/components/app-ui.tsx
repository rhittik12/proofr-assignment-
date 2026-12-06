import Link from "next/link";
import { AlertCircle, ArrowRight, Check, ExternalLink, Sparkles } from "lucide-react";
import type { ReactNode } from "react";

export function PageHeading({ eyebrow, title, subtitle, action }: { eyebrow: string; title: string; subtitle?: string; action?: ReactNode }) {
  return <div className="page-heading"><div><div className="page-eyebrow"><Sparkles size={12} />{eyebrow}</div><h1 className="page-title">{title}</h1>{subtitle && <p className="page-subtitle">{subtitle}</p>}</div>{action}</div>;
}

export function Notice({ children, kind = "info" }: { children: ReactNode; kind?: "info" | "error" | "success" }) {
  const Icon = kind === "error" ? AlertCircle : Check;
  return <div className={`inline-notice ${kind === "error" ? "error-notice" : kind === "success" ? "success-notice" : ""}`}><Icon size={14} />{children}</div>;
}

export function Loading({ label = "Loading" }: { label?: string }) { return <div className="loading-state"><span className="spinner" />{label}…</div>; }

export function EmptyState({ title, body, href, action }: { title: string; body: string; href?: string; action?: string }) {
  return <div className="empty-state"><div className="empty-icon"><Sparkles size={18} /></div><h3>{title}</h3><p>{body}</p>{href && action && <Link className="secondary-button button-small" style={{ marginTop: 15 }} href={href}>{action}<ArrowRight size={13} /></Link>}</div>;
}

export function EvidenceLink({ url, label, scope }: { url: string; label: string; scope?: string }) {
  return <a className="source-link" href={url} target="_blank" rel="noreferrer"><ExternalLink size={13} /><span><strong>{label}</strong>{scope && <small style={{ display: "block", color: "#9ba8ac", fontSize: 9 }}>{scope}</small>}</span></a>;
}

export function StatusPill({ status }: { status: string }) {
  const labels: Record<string, string> = {
    public_published: "Publicly published", domain_verified: "Domain verified", inferred_unverified: "Inferred · unverified",
    catch_all_uncertain: "Catch-all · uncertain", invalid: "Invalid", not_found: "Not found",
  };
  const classes: Record<string, string> = { public_published: "status-public", domain_verified: "status-domain", inferred_unverified: "status-inferred", catch_all_uncertain: "status-catchall", invalid: "status-invalid", not_found: "status-not-found" };
  return <span className={`status-pill ${classes[status] ?? "status-not-found"}`}>{labels[status] ?? status}</span>;
}

export function DateLabel({ value }: { value: string }) {
  const formatted = new Date(value).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" });
  return <time dateTime={value}>{formatted} IST</time>;
}
