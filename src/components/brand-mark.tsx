import Link from "next/link";

export function BrandMark({ href = "/", light = false }: { href?: string; light?: boolean }) {
  return <Link className={`brand ${light ? "brand-light" : ""}`} href={href} aria-label="Updraft home">
    <span className="brand-icon" aria-hidden="true"><svg viewBox="0 0 36 36" fill="none"><path d="M18 4.75 30.3 27.5H5.7L18 4.75Z" fill="currentColor"/><path d="M18 18.25v9.1" stroke="var(--brand-mark-line,#fff)" strokeWidth="2.2" strokeLinecap="round"/><path d="M11.8 29.5h12.4" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"/></svg></span>
    <span>updraft</span>
  </Link>;
}
