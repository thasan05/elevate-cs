"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { Zap, Target, Heart, Globe } from "lucide-react";
import { SectionReveal } from "@/components/shared/SectionReveal";
import { cn } from "@/lib/utils";

const pillars = [
  {
    icon: Target,
    title: "Mission-Driven",
    text: "We exist to close the gap between Bangladeshi university education and the global tech industry — making world-class skills genuinely accessible.",
    color: "text-indigo-400",
    bg: "bg-indigo-500/10",
    border: "border-indigo-500/20",
  },
  {
    icon: Heart,
    title: "Community-First",
    text: "Everything we build starts with the community. Our programs are shaped by students, for students — because the best mentors are those who just walked the same path.",
    color: "text-violet-400",
    bg: "bg-violet-500/10",
    border: "border-violet-500/20",
  },
  {
    icon: Globe,
    title: "Globally Minded",
    text: "We think globally while acting locally. Every workshop, every project, every connection is designed to prepare Bangladeshi students for the international stage.",
    color: "text-cyan-400",
    bg: "bg-cyan-500/10",
    border: "border-cyan-500/20",
  },
];

const milestones = [
  { year: "2024", event: "Founded by 12 BUET students in a Dhaka coffee shop", accent: "bg-indigo-500" },
  { year: "Early 2024", event: "First workshop — 30 students, sold-out in 24 hours", accent: "bg-violet-500" },
  { year: "Mid 2024", event: "Reached 500 members across 5 universities", accent: "bg-cyan-500" },
  { year: "Late 2024", event: "Hosted BanglaHack — Bangladesh's largest student hackathon", accent: "bg-emerald-500" },
  { year: "2025", event: "Signed 5 company partnerships for student hiring pipelines", accent: "bg-amber-500" },
  { year: "2026", event: "3,000+ members, 18 universities, global alumni network", accent: "bg-rose-500" },
];

export function About() {
  const timelineRef = useRef<HTMLDivElement>(null);
  const timelineInView = useInView(timelineRef, { once: true, margin: "-80px" });

  return (
    <section id="about" className="relative py-28 overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_40%_at_50%_100%,rgba(99,102,241,0.06)_0%,transparent_70%)]" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6">

        {/* Section header */}
        <div className="max-w-3xl mb-20">
          <SectionReveal>
            <div className="flex items-center gap-2 mb-5">
              <div className="h-px w-8 bg-indigo-500/50" />
              <span className="text-xs font-semibold text-indigo-400 tracking-widest uppercase">
                About
              </span>
            </div>
          </SectionReveal>

          <SectionReveal delay={0.1}>
            <h2 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tighter text-white leading-[1.08] mb-6">
              A Different Kind of{" "}
              <span className="text-gradient-brand">Tech Community</span>
            </h2>
          </SectionReveal>

          <SectionReveal delay={0.2}>
            <p className="text-lg text-zinc-400 leading-relaxed">
              We didn&apos;t build another coding club. We built an ecosystem — one where students
              learn by doing, ship real products, and graduate into careers they&apos;re genuinely
              proud of. ElevateCS exists because we believe Bangladesh&apos;s tech potential is
              vastly underestimated.
            </p>
          </SectionReveal>
        </div>

        {/* Two-column: pillars + visual */}
        <div className="grid lg:grid-cols-2 gap-16 items-start mb-24">

          {/* Pillars */}
          <div className="space-y-5">
            {pillars.map((pillar, i) => (
              <SectionReveal key={pillar.title} delay={0.1 * i} direction="left">
                <div
                  className={cn(
                    "p-6 rounded-2xl border transition-all duration-300 hover:-translate-y-0.5 group",
                    "bg-zinc-900/30",
                    pillar.border
                  )}
                >
                  <div className="flex items-start gap-4">
                    <div className={cn("p-2.5 rounded-xl flex-shrink-0", pillar.bg)}>
                      <pillar.icon className={cn("w-5 h-5", pillar.color)} />
                    </div>
                    <div>
                      <h3 className="text-base font-semibold text-white mb-2">{pillar.title}</h3>
                      <p className="text-sm text-zinc-400 leading-relaxed">{pillar.text}</p>
                    </div>
                  </div>
                </div>
              </SectionReveal>
            ))}
          </div>

          {/* Visual panel */}
          <SectionReveal direction="right" delay={0.2}>
            <div className="relative">
              {/* Main card */}
              <div className="relative rounded-3xl overflow-hidden border border-white/[0.06] bg-zinc-900/40 p-8">
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_0%,rgba(99,102,241,0.12)_0%,transparent_70%)]" />

                {/* Quote */}
                <div className="relative">
                  <div className="text-6xl font-black text-indigo-500/20 leading-none mb-2">&ldquo;</div>
                  <blockquote className="text-xl font-medium text-zinc-200 leading-relaxed mb-6">
                    We started with a simple question: why do Bangladeshi CS graduates struggle
                    to get roles they&apos;re qualified for? The answer wasn&apos;t talent —
                    it was access. So we built the bridge.
                  </blockquote>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-sm font-bold text-white">
                      TH
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-white">Tasfia Hasan</div>
                      <div className="text-xs text-zinc-500">Founder, ElevateCS</div>
                    </div>
                  </div>
                </div>

                {/* Stats grid */}
                <div className="relative mt-8 pt-8 border-t border-white/[0.05] grid grid-cols-3 gap-4">
                  {[
                    { n: "2024", label: "Founded" },
                    { n: "18+", label: "Universities" },
                    { n: "$0", label: "To Join" },
                  ].map((s) => (
                    <div key={s.label} className="text-center">
                      <div className="text-2xl font-black text-white mb-0.5">{s.n}</div>
                      <div className="text-xs text-zinc-500">{s.label}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Floating accent */}
              <div className="absolute -top-3 -right-3 w-24 h-24 rounded-full bg-indigo-500/10 blur-2xl pointer-events-none" />
              <div className="absolute -bottom-3 -left-3 w-20 h-20 rounded-full bg-violet-500/10 blur-2xl pointer-events-none" />
            </div>
          </SectionReveal>
        </div>

        {/* Timeline */}
        <div ref={timelineRef}>
          <SectionReveal>
            <div className="flex items-center gap-3 mb-10">
              <Zap className="w-5 h-5 text-indigo-400" />
              <h3 className="text-xl font-bold text-white">Our Journey</h3>
            </div>
          </SectionReveal>

          <div className="relative">
            {/* Vertical line */}
            <motion.div
              initial={{ scaleY: 0 }}
              animate={timelineInView ? { scaleY: 1 } : {}}
              transition={{ duration: 1.4, ease: [0.19, 1, 0.22, 1] }}
              className="absolute left-[15px] top-2 bottom-2 w-px bg-gradient-to-b from-indigo-500/60 via-violet-500/40 to-transparent origin-top"
            />

            <div className="space-y-6 pl-10">
              {milestones.map((m, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -16 }}
                  animate={timelineInView ? { opacity: 1, x: 0 } : {}}
                  transition={{ delay: i * 0.12, duration: 0.5, ease: [0.19, 1, 0.22, 1] }}
                  className="relative flex gap-4 group"
                >
                  {/* Dot */}
                  <div className={cn("absolute -left-10 top-1 w-2 h-2 rounded-full mt-1 flex-shrink-0", m.accent)} />

                  <div className="flex-1">
                    <span className="text-[11px] font-semibold text-zinc-500 tracking-widest uppercase">
                      {m.year}
                    </span>
                    <p className="text-sm text-zinc-300 leading-relaxed mt-0.5">{m.event}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
