"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { TrendingUp, Award, MapPin, Star, Zap, Users } from "lucide-react";
import { AnimatedCounter } from "@/components/shared/AnimatedCounter";
import { SectionReveal } from "@/components/shared/SectionReveal";
import { cn } from "@/lib/utils";

const metrics = [
  {
    value: 3000,
    suffix: "+",
    label: "Students Reached",
    sub: "Across Bangladesh",
    icon: Users,
    color: "text-indigo-400",
    bg: "bg-indigo-500/10",
    glow: "shadow-indigo-500/20",
  },
  {
    value: 80,
    suffix: "+",
    label: "Workshops Delivered",
    sub: "Since 2024",
    icon: Zap,
    color: "text-violet-400",
    bg: "bg-violet-500/10",
    glow: "shadow-violet-500/20",
  },
  {
    value: 18,
    suffix: "+",
    label: "Universities",
    sub: "Represented",
    icon: MapPin,
    color: "text-cyan-400",
    bg: "bg-cyan-500/10",
    glow: "shadow-cyan-500/20",
  },
  {
    value: 95,
    suffix: "%",
    label: "Employment Rate",
    sub: "Among graduates",
    icon: TrendingUp,
    color: "text-emerald-400",
    bg: "bg-emerald-500/10",
    glow: "shadow-emerald-500/20",
  },
  {
    value: 4.9,
    suffix: "/5",
    label: "Average Rating",
    sub: "Across all programs",
    icon: Star,
    color: "text-amber-400",
    bg: "bg-amber-500/10",
    glow: "shadow-amber-500/20",
    decimals: 1,
  },
  {
    value: 25,
    suffix: "+",
    label: "Company Partners",
    sub: "Hiring directly",
    icon: Award,
    color: "text-rose-400",
    bg: "bg-rose-500/10",
    glow: "shadow-rose-500/20",
  },
];

const achievements = [
  { title: "BanglaHack 2025", desc: "Bangladesh's largest student hackathon — 280 participants, 70 projects, $10K in prizes" },
  { title: "Open Source Impact", desc: "Community members have merged PRs into React, Next.js, Tailwind, and 30+ major repos" },
  { title: "Media Recognition", desc: "Featured in Prothom Alo Tech, The Daily Star, and TechCrunch's Asia Spotlight" },
  { title: "International Reach", desc: "Alumni now working in the US, UK, Canada, Germany, Singapore, and beyond" },
];

const growthData = [
  { label: "Jan 2024", value: 12 },
  { label: "Apr 2024", value: 180 },
  { label: "Jul 2024", value: 500 },
  { label: "Oct 2024", value: 1100 },
  { label: "Jan 2025", value: 1800 },
  { label: "Apr 2025", value: 2500 },
  { label: "May 2026", value: 3100 },
];

function GrowthChart() {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-80px" });
  const max = Math.max(...growthData.map((d) => d.value));

  return (
    <div ref={ref} className="relative h-40 flex items-end gap-3">
      {growthData.map((point, i) => {
        const height = (point.value / max) * 100;
        return (
          <div key={point.label} className="flex-1 flex flex-col items-center gap-2 group">
            <div className="relative w-full flex items-end justify-center" style={{ height: "120px" }}>
              <motion.div
                initial={{ height: 0 }}
                animate={isInView ? { height: `${height}%` } : {}}
                transition={{ delay: i * 0.08, duration: 0.8, ease: [0.19, 1, 0.22, 1] }}
                className="w-full rounded-t-lg bg-gradient-to-t from-indigo-500/60 to-violet-500/40 relative overflow-hidden"
              >
                {/* Shimmer */}
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
              </motion.div>

              {/* Tooltip */}
              <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-zinc-800 text-[9px] text-zinc-300 px-2 py-1 rounded-md opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
                {point.value.toLocaleString()}
              </div>
            </div>
            <span className="text-[9px] text-zinc-600 text-center leading-tight hidden sm:block">
              {point.label.split(" ")[0]}
            </span>
          </div>
        );
      })}
    </div>
  );
}

export function Impact() {
  return (
    <section id="impact" className="relative py-28 overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 grid-bg opacity-50" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_50%_at_50%_50%,rgba(99,102,241,0.07)_0%,transparent_70%)]" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="max-w-2xl mb-16">
          <SectionReveal>
            <div className="flex items-center gap-2 mb-5">
              <div className="h-px w-8 bg-amber-500/50" />
              <span className="text-xs font-semibold text-amber-400 tracking-widest uppercase">
                Impact
              </span>
            </div>
          </SectionReveal>

          <SectionReveal delay={0.1}>
            <h2 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tighter text-white leading-[1.08] mb-6">
              Numbers That{" "}
              <span className="text-gradient-brand">Tell the Story</span>
            </h2>
          </SectionReveal>

          <SectionReveal delay={0.2}>
            <p className="text-lg text-zinc-400 leading-relaxed">
              Two years in. Here&apos;s what happens when you give talented students
              the resources, community, and belief they deserve.
            </p>
          </SectionReveal>
        </div>

        {/* Metrics grid */}
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 mb-16">
          {metrics.map((metric, i) => (
            <SectionReveal key={metric.label} delay={i * 0.07}>
              <div className={cn(
                "relative p-6 rounded-2xl border border-white/[0.06] bg-zinc-900/30",
                "hover:-translate-y-0.5 hover:border-white/[0.1] transition-all duration-300 group"
              )}>
                {/* Icon */}
                <div className={cn("inline-flex p-2.5 rounded-xl mb-4 shadow-lg", metric.bg, metric.glow)}>
                  <metric.icon className={cn("w-5 h-5", metric.color)} />
                </div>

                {/* Number */}
                <div className="text-3xl sm:text-4xl font-black text-white mb-1 tracking-tight">
                  <AnimatedCounter
                    end={metric.value}
                    suffix={metric.suffix}
                    decimals={metric.decimals ?? 0}
                    duration={2000}
                  />
                </div>

                <div className="text-sm font-semibold text-zinc-300 mb-0.5">{metric.label}</div>
                <div className="text-xs text-zinc-600">{metric.sub}</div>

                {/* Hover glow */}
                <div className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500
                                bg-[radial-gradient(ellipse_60%_50%_at_50%_0%,rgba(99,102,241,0.05)_0%,transparent_70%)]" />
              </div>
            </SectionReveal>
          ))}
        </div>

        {/* Growth chart + achievements */}
        <div className="grid lg:grid-cols-[1fr,1fr] gap-8">
          {/* Chart */}
          <SectionReveal direction="left">
            <div className="p-6 sm:p-8 rounded-3xl border border-white/[0.06] bg-zinc-900/30">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-base font-bold text-white mb-1">Community Growth</h3>
                  <p className="text-xs text-zinc-500">Member count over time</p>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-black text-white">3,100+</div>
                  <div className="text-xs text-emerald-400 flex items-center gap-1 justify-end">
                    <TrendingUp className="w-3 h-3" />
                    +72% this year
                  </div>
                </div>
              </div>
              <GrowthChart />
            </div>
          </SectionReveal>

          {/* Achievements */}
          <SectionReveal direction="right">
            <div className="flex flex-col gap-4">
              <h3 className="text-base font-bold text-white">Milestones</h3>
              {achievements.map((ach, i) => (
                <motion.div
                  key={ach.title}
                  initial={{ opacity: 0, x: 20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, margin: "-40px" }}
                  transition={{ delay: i * 0.1, duration: 0.5, ease: [0.19, 1, 0.22, 1] }}
                  className="flex gap-4 p-4 rounded-xl border border-white/[0.05] bg-zinc-900/20
                             hover:border-white/[0.09] transition-colors group"
                >
                  <div className="w-1.5 flex-shrink-0 rounded-full bg-gradient-to-b from-indigo-500 to-violet-500 mt-1" />
                  <div>
                    <div className="text-sm font-bold text-zinc-200 mb-1 group-hover:text-white transition-colors">
                      {ach.title}
                    </div>
                    <p className="text-xs text-zinc-500 leading-relaxed">{ach.desc}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </SectionReveal>
        </div>
      </div>
    </section>
  );
}
