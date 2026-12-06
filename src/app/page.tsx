"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { ArrowDown, ArrowRight, ArrowUpRight, Compass, Feather, Sparkles, Sprout } from "lucide-react";
import { BrandMark } from "@/components/brand-mark";

function Cloud({ className = "", delay = 0 }: { className?: string; delay?: number }) {
  const reduce = useReducedMotion();
  return <motion.div className={`cloud ${className}`} aria-hidden="true" animate={reduce ? undefined : { x: [0, 24, 0] }} transition={{ duration: 25 + delay, repeat: Infinity, ease: "easeInOut", delay }}><svg viewBox="0 0 240 120" fill="none"><path d="M50 88c-21 0-37-15-37-34 0-18 15-33 34-34 8-25 31-40 57-35 21 4 34 20 37 38 6-3 13-5 20-5 25 0 45 17 45 39 0 20-18 36-41 36H50Z" fill="white"/></svg></motion.div>;
}

export default function LandingPage() {
  const reduce = useReducedMotion();
  return <main className="landing">
    <section className="hero-sky">
      <div className="sky-grain" aria-hidden="true" />
      <Cloud className="cloud-one" delay={3} /><Cloud className="cloud-two" delay={8} /><Cloud className="cloud-three" delay={4} /><Cloud className="cloud-four" delay={10} />
      <nav className="landing-nav wrap-wide">
        <BrandMark light />
        <div className="landing-links"><a href="#how-it-works">How it works</a><a href="#principles">Our approach</a><Link href="/app/profile">Your profile <ArrowUpRight size={14} /></Link></div>
      </nav>
      <motion.div className="hero-content" initial={reduce ? false : { opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .8, ease: "easeOut" }}>
        <div className="eyebrow hero-eyebrow"><span className="eyebrow-dot" /> A calmer way to find your next team</div>
        <h1>Find the people<br />behind <em>what’s next.</em></h1>
        <p className="hero-copy">Discover thoughtful Indian startups, meet the founders shaping them, and reach out with a note that sounds like you.</p>
        <Link className="hero-cta" href="/app/profile"><span>Find your people</span><span className="cta-arrow"><ArrowRight size={18} /></span></Link>
        <p className="hero-note">A small, sourced founder map. A genuinely personal first hello.</p>
      </motion.div>
      <div className="hero-bottom-line wrap-wide"><span>Built for curious builders</span><a href="#how-it-works">Explore the path <ArrowDown size={14} /></a><span>India · 15 companies mapped</span></div>
    </section>

    <section className="landing-intro wrap" id="how-it-works">
      <div className="section-kicker"><span>01</span><span className="kicker-rule" /> A little more considered</div>
      <div className="intro-grid">
        <h2>Good work starts<br />with a <em>real connection.</em></h2>
        <div className="intro-copy"><p>Updraft helps early-career builders find a way into India's startup ecosystem without sending the same note to a hundred strangers.</p><p>Your story stays yours. Every match comes with a reason. Every draft shows the facts behind it.</p></div>
      </div>
      <motion.div className="steps-grid" initial="hidden" whileInView="show" viewport={{ once: true, amount: .15 }} variants={{ hidden: {}, show: { transition: { staggerChildren: .13 } } }}>
        {[
          { icon: Feather, number: "01", title: "Bring your story", body: "Add your background from a CV or write it down. Review every detail before it becomes part of your profile." },
          { icon: Compass, number: "02", title: "Follow a signal", body: "Explore a sourced set of Indian startups and see which founders align with your skills, interests and path." },
          { icon: Sparkles, number: "03", title: "Start a conversation", body: "Shape a concise, personal note from real details. Edit it, save it, then test it with your own inbox." },
        ].map(({ icon: Icon, number, title, body }) => <motion.article className="step-card" key={number} variants={{ hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0 } }} transition={{ duration: .55 }}><div className="step-top"><span>{number}</span><Icon size={18} strokeWidth={1.65} /></div><h3>{title}</h3><p>{body}</p></motion.article>)}
      </motion.div>
    </section>

    <section className="principles-section" id="principles">
      <div className="wrap principles-grid">
        <div className="principle-note"><Sprout size={20} /><span>Built on a simple idea</span></div>
        <div><h2>Make the first hello<br />feel <em>like yours.</em></h2><p>We keep contact data honest, matching explainable, and the final send in your hands. The demo never contacts a real founder.</p></div>
      </div>
    </section>

    <footer className="landing-footer wrap-wide"><BrandMark /><span>Clear signals. Thoughtful introductions.</span><Link href="/app">Open your workspace <ArrowUpRight size={15} /></Link></footer>
  </main>;
}
