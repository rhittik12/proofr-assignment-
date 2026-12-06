"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Activity, ArrowUpRight, Compass, FileText, House, Settings2, UsersRound } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { BrandMark } from "@/components/brand-mark";

const links = [
  { href: "/app", label: "Overview", icon: House, exact: true },
  { href: "/app/startups", label: "Startups", icon: Compass },
  { href: "/app/matches", label: "Founder matches", icon: UsersRound },
  { href: "/app/contacts", label: "Contacts", icon: UsersRound },
  { href: "/app/drafts", label: "Email studio", icon: FileText },
  { href: "/app/activity", label: "Outreach log", icon: Activity },
  { href: "/app/profile", label: "Profile", icon: Settings2 },
];

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const reduce = useReducedMotion();
  const [name, setName] = useState("");
  useEffect(() => { fetch("/api/profile").then((r) => r.json()).then((data) => setName(data.profile?.fullName ?? "" )).catch(() => setName("")); }, [pathname]);
  return <div className="product-frame">
    <aside className="app-rail">
      <div className="rail-brand"><BrandMark href="/app" /></div>
      <div className="rail-label">YOUR WORKSPACE</div>
      <nav className="rail-nav" aria-label="Main navigation">
        {links.map(({ href, label, icon: Icon, exact }) => {
          const active = exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
          return <Link href={href} key={href} className={`rail-link ${active ? "active" : ""}`} aria-current={active ? "page" : undefined}><Icon size={17} strokeWidth={1.7} /><span>{label}</span></Link>;
        })}
      </nav>
      <div className="rail-bottom">
        <div className="rail-rule" />
        <div className="user-chip"><div className="avatar-mark">{name ? name.slice(0, 1).toUpperCase() : "Y"}</div><div><strong>{name || "Your profile"}</strong><small>{name ? "Builder · India" : "Not set up yet"}</small></div><ArrowUpRight size={14} /></div>
      </div>
    </aside>
    <div className="app-main-column">
      <header className="app-topbar"><div className="mobile-brand"><BrandMark href="/app" /></div><div className="breadcrumb"><span>Updraft</span><span className="breadcrumb-sep">/</span><strong>{links.find((link) => link.exact ? pathname === link.href : pathname.startsWith(link.href))?.label ?? (pathname.includes("profile") ? "Your profile" : "Workspace")}</strong></div></header>
      <AnimatePresence mode="wait" initial={false}>
        <motion.main key={pathname} className="page-canvas" initial={reduce ? false : { opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? undefined : { opacity: 0, y: -3 }} transition={{ duration: .2, ease: "easeOut" }}>
          {children}
        </motion.main>
      </AnimatePresence>
    </div>
  </div>;
}
