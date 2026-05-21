"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import {
  BookOpen, GitBranch, Layout, Briefcase, Calendar, Users, ArrowRight
} from "lucide-react";
import { initiatives } from "@/lib/data/initiatives";
import { SectionReveal } from "@/components/shared/SectionReveal";
import { cn } from "@/lib/utils";

const iconMap: Record<string, React.ReactNode> = {
  BookOpen: <BookOpen className="w-5 h-5" />,
  GitBranch: <GitBranch className="w-5 h-5" />,
  Layout: <Layout className="w-5 h-5" />,
  Briefcase: <Briefcase className="w-5 h-5" />,
  Calendar: <Calendar className="w-5 h-5" />,
  Users: <Users className="w-5 h-5" />,
};

function InitiativeCard({ initiative, index }: { initiative: (typeof initiatives)[0]; index: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-60px" });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 28 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{
        delay: (index % 3) * 0.1,
        duration: 0.6,
        ease: [0.19, 1, 0.22, 1],
      }}
      className="group relative rounded-2xl border border-white/[0.06] bg-zinc-900/30 overflow-hidden
                 hover:border-white/[0.12] hover:-translate-y-1 transition-all duration-500 cursor-default"
    >
      {/* Gradient hover glow */}
      <div
        className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
        style={{
          background: `radial-gradient(ellipse 60% 40% at 50% 0%, ${initiative.glowColor.replace("0.3", "0.12")} 0%, transparent 70%)`,
        }}
      />

      {/* Top gradient strip */}
      <div className={cn("h-px w-full bg-gradient-to-r", initiative.gradient.replace("to-transparent", "to-transparent"), "via-white/10")} />

      <div className="relative p-6">
        {/* Header */}
        <div className="flex items-start justify-between mb-5">
          <div
            className="p-2.5 rounded-xl bg-zinc-800/60 group-hover:bg-zinc-800 transition-colors"
            style={{
              boxShadow: `0 0 20px ${initiative.glowColor.replace("0.3", "0")} group-hover:${initiative.glowColor.replace("0.3", "0.2")}`,
            }}
          >
            <span
              style={{
                color: initiative.glowColor.replace("rgba(", "rgba(").replace(", 0.3)", ""),
              }}
              className="transition-all"
            >
              {iconMap[initiative.icon]}
            </span>
          </div>

          {initiative.badge && (
            <span className="text-[10px] font-semibold px-2.5 py-1 rounded-full bg-indigo-500/15 text-indigo-300 border border-indigo-500/20">
              {initiative.badge}
            </span>
          )}
        </div>

        {/* Title */}
        <h3 className="text-base font-bold text-white mb-2.5 tracking-tight">{initiative.title}</h3>

        {/* Description */}
        <p className="text-sm text-zinc-400 leading-relaxed mb-5">{initiative.description}</p>

        {/* Feature list */}
        <ul className="space-y-2 mb-6">
          {initiative.features.map((f) => (
            <li key={f} className="flex items-start gap-2 text-xs text-zinc-500">
              <div className="w-1 h-1 rounded-full bg-zinc-600 mt-1.5 flex-shrink-0" />
              {f}
            </li>
          ))}
        </ul>

        {/* CTA */}
        <a
          href={initiative.ctaHref}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-400 hover:text-white transition-colors group/link"
        >
          {initiative.cta}
          <ArrowRight className="w-3.5 h-3.5 -translate-x-0.5 opacity-0 group-hover/link:translate-x-0.5 group-hover/link:opacity-100 transition-all duration-200" />
        </a>
      </div>
    </motion.div>
  );
}

export function Initiatives() {
  return (
    <section id="initiatives" className="relative py-28 overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_50%,rgba(139,92,246,0.04)_0%,transparent_70%)]" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="max-w-2xl mb-16">
          <SectionReveal>
            <div className="flex items-center gap-2 mb-5">
              <div className="h-px w-8 bg-violet-500/50" />
              <span className="text-xs font-semibold text-violet-400 tracking-widest uppercase">
                Programs
              </span>
            </div>
          </SectionReveal>

          <SectionReveal delay={0.1}>
            <h2 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tighter text-white leading-[1.08] mb-6">
              Everything You Need{" "}
              <span className="text-gradient-brand">to Grow</span>
            </h2>
          </SectionReveal>

          <SectionReveal delay={0.2}>
            <p className="text-lg text-zinc-400 leading-relaxed">
              Six programs built to take students from curious to career-ready.
              Not theory — real skills, real projects, real connections.
            </p>
          </SectionReveal>
        </div>

        {/* Cards grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {initiatives.map((initiative, i) => (
            <InitiativeCard key={initiative.id} initiative={initiative} index={i} />
          ))}
        </div>

        {/* Bottom CTA row */}
        <SectionReveal delay={0.2}>
          <div className="mt-14 flex flex-col sm:flex-row items-center justify-between gap-6 p-6 rounded-2xl border border-white/[0.06] bg-zinc-900/20">
            <div>
              <div className="text-base font-semibold text-white mb-1">
                All programs are free to join
              </div>
              <p className="text-sm text-zinc-500">
                No fees, no gatekeeping. Just bring your ambition.
              </p>
            </div>
            <a
              href="#cta"
              className="flex-shrink-0 flex items-center gap-2 px-5 py-2.5 bg-indigo-500 hover:bg-indigo-600 text-white text-sm font-semibold rounded-xl transition-colors shadow-lg shadow-indigo-500/20"
            >
              Get Started Free
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        </SectionReveal>
      </div>
    </section>
  );
}
