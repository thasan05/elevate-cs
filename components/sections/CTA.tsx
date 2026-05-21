"use client";

import { motion } from "framer-motion";
import { ArrowRight, Zap, Sparkles } from "lucide-react";
import { SectionReveal } from "@/components/shared/SectionReveal";

const steps = [
  { number: "01", title: "Join for free", desc: "No fees, no forms. Just your Discord handle." },
  { number: "02", title: "Pick a path", desc: "Choose workshops, OSS, career prep — or all three." },
  { number: "03", title: "Build in public", desc: "Ship projects, get feedback, grow your reputation." },
  { number: "04", title: "Land your role", desc: "Use our hiring network when you're ready." },
];

export function CTA() {
  return (
    <section id="cta" className="relative py-28 overflow-hidden">
      {/* Dramatic background */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_50%,rgba(99,102,241,0.15)_0%,transparent_70%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_40%_30%_at_30%_70%,rgba(139,92,246,0.1)_0%,transparent_60%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_30%_25%_at_70%_30%,rgba(6,182,212,0.08)_0%,transparent_60%)]" />
      <div className="absolute inset-0 grid-bg opacity-30" />

      {/* Animated orbs */}
      <div className="absolute top-1/4 left-1/4 w-72 h-72 rounded-full bg-indigo-600/10 blur-[80px] orb-1 pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/3 w-60 h-60 rounded-full bg-violet-600/10 blur-[80px] orb-2 pointer-events-none" />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 text-center">
        {/* Badge */}
        <SectionReveal>
          <div className="inline-flex items-center gap-2 px-4 py-2 glass rounded-full border border-indigo-500/20 mb-8">
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            <span className="text-[12px] font-medium text-zinc-300 tracking-wide">
              The next cohort starts June 2026
            </span>
          </div>
        </SectionReveal>

        {/* Headline */}
        <SectionReveal delay={0.1}>
          <h2 className="text-5xl sm:text-6xl lg:text-7xl xl:text-8xl font-black tracking-tighter text-white leading-[1.0] mb-6">
            Your Tech Career{" "}
            <br />
            <span className="text-gradient-brand">Starts Here.</span>
          </h2>
        </SectionReveal>

        {/* Subtext */}
        <SectionReveal delay={0.2}>
          <p className="max-w-2xl mx-auto text-lg sm:text-xl text-zinc-400 leading-relaxed mb-12">
            3,000 students have already made the decision to stop waiting and start building.
            Bangladesh&apos;s tech future is being written right now — and it needs you in the story.
          </p>
        </SectionReveal>

        {/* Primary CTAs */}
        <SectionReveal delay={0.3}>
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-20">
            <motion.a
              href="https://discord.gg/elevatecs"
              whileHover={{ scale: 1.03, y: -2 }}
              whileTap={{ scale: 0.98 }}
              transition={{ type: "spring", stiffness: 400, damping: 25 }}
              className="group relative flex items-center justify-center gap-2.5 px-8 py-4 bg-indigo-500 hover:bg-indigo-600
                         text-white font-bold text-base rounded-2xl shadow-2xl shadow-indigo-500/30 hover:shadow-indigo-500/50 transition-colors"
            >
              {/* Pulse ring */}
              <span className="absolute inset-0 rounded-2xl ring-2 ring-indigo-400/50 animate-ping opacity-20" />
              <Zap className="w-5 h-5" />
              Join the Community
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </motion.a>

            <motion.a
              href="#events"
              whileHover={{ scale: 1.02, y: -2 }}
              whileTap={{ scale: 0.98 }}
              transition={{ type: "spring", stiffness: 400, damping: 25 }}
              className="flex items-center justify-center gap-2.5 px-8 py-4 glass hover:bg-zinc-800/50
                         text-zinc-300 hover:text-white font-semibold text-base rounded-2xl transition-all"
            >
              Browse Events
            </motion.a>
          </div>
        </SectionReveal>

        {/* How it works */}
        <SectionReveal delay={0.15}>
          <div className="relative">
            <div className="section-divider mb-14" />

            <p className="text-xs text-zinc-600 uppercase tracking-widest font-semibold mb-10">
              How it works
            </p>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 text-left">
              {steps.map((step, i) => (
                <motion.div
                  key={step.number}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-40px" }}
                  transition={{ delay: i * 0.1, duration: 0.5, ease: [0.19, 1, 0.22, 1] }}
                  className="relative p-5 rounded-2xl border border-white/[0.05] bg-zinc-900/20 hover:border-white/[0.09] transition-colors"
                >
                  <div className="text-4xl font-black text-zinc-800 mb-4 leading-none">{step.number}</div>
                  <h3 className="text-sm font-bold text-white mb-1.5">{step.title}</h3>
                  <p className="text-xs text-zinc-500 leading-relaxed">{step.desc}</p>

                  {i < steps.length - 1 && (
                    <div className="hidden lg:block absolute top-1/2 -right-3 w-6 h-px bg-gradient-to-r from-zinc-700 to-transparent" />
                  )}
                </motion.div>
              ))}
            </div>
          </div>
        </SectionReveal>

        {/* Fine print */}
        <SectionReveal delay={0.2}>
          <p className="mt-12 text-xs text-zinc-600">
            Always free to join · No experience required · Open to all Bangladeshi students
          </p>
        </SectionReveal>
      </div>
    </section>
  );
}
