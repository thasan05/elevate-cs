"use client";

import { motion } from "framer-motion";
import { ArrowRight, Zap, Users, BookOpen, Star, Globe } from "lucide-react";
import { AnimatedCounter } from "@/components/shared/AnimatedCounter";

const stats = [
  { value: 3000, suffix: "+", label: "Students" },
  { value: 18, suffix: "+", label: "Universities" },
  { value: 80, suffix: "+", label: "Workshops" },
  { value: 95, suffix: "%", label: "Employment Rate" },
];

const floatingCards = [
  {
    id: "a",
    icon: <Users className="w-4 h-4 text-indigo-400" />,
    title: "3,000+ Members",
    sub: "Active community",
    position: "top-[18%] left-[4%]",
    delay: 0.8,
    color: "from-indigo-500/10",
  },
  {
    id: "b",
    icon: <BookOpen className="w-4 h-4 text-violet-400" />,
    title: "Next Workshop",
    sub: "Full-Stack Bootcamp",
    position: "top-[22%] right-[4%]",
    delay: 1.0,
    color: "from-violet-500/10",
  },
  {
    id: "c",
    icon: <Star className="w-4 h-4 text-cyan-400" />,
    title: "Top Rated",
    sub: "4.9 / 5.0 avg",
    position: "bottom-[28%] left-[3%]",
    delay: 1.2,
    color: "from-cyan-500/10",
  },
  {
    id: "d",
    icon: <Globe className="w-4 h-4 text-emerald-400" />,
    title: "Global Network",
    sub: "Alumni in 12 countries",
    position: "bottom-[25%] right-[3%]",
    delay: 1.4,
    color: "from-emerald-500/10",
  },
];

export function Hero() {
  return (
    <section
      id="hero"
      className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden"
      aria-label="Hero section"
    >
      {/* ─── Background layers ─── */}
      <div className="absolute inset-0 grid-bg" />

      {/* Radial gradient fade from center */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-10%,rgba(99,102,241,0.18)_0%,transparent_60%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_40%_30%_at_50%_50%,rgba(139,92,246,0.06)_0%,transparent_70%)]" />

      {/* Bottom fade to section */}
      <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#030305] to-transparent" />

      {/* Animated orbs */}
      <div className="absolute top-1/4 left-1/3 w-[500px] h-[500px] rounded-full bg-indigo-600/8 blur-[100px] orb-1 pointer-events-none" />
      <div className="absolute bottom-1/3 right-1/4 w-[400px] h-[400px] rounded-full bg-violet-600/8 blur-[100px] orb-2 pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-cyan-600/4 blur-[120px] orb-3 pointer-events-none" />

      {/* Floating side cards */}
      {floatingCards.map((card) => (
        <motion.div
          key={card.id}
          initial={{ opacity: 0, scale: 0.85, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{
            delay: card.delay,
            duration: 0.7,
            ease: [0.19, 1, 0.22, 1],
          }}
          className={`absolute ${card.position} hidden xl:flex flex-col gap-1 glass rounded-xl px-4 py-3 animate-float`}
          style={{ animationDelay: `${card.delay}s` }}
          aria-hidden="true"
        >
          <div className={`absolute inset-0 rounded-xl bg-gradient-to-br ${card.color} to-transparent`} />
          <div className="relative flex items-center gap-2">
            {card.icon}
            <span className="text-[13px] font-semibold text-zinc-200">{card.title}</span>
          </div>
          <p className="relative text-[11px] text-zinc-500 pl-6">{card.sub}</p>
        </motion.div>
      ))}

      {/* ─── Main content ─── */}
      <div className="relative z-10 w-full max-w-5xl mx-auto px-4 sm:px-6 flex flex-col items-center text-center pt-24 pb-16">

        {/* Eyebrow badge */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.19, 1, 0.22, 1] }}
          className="mb-8"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 glass rounded-full border border-indigo-500/20">
            <Zap className="w-3.5 h-3.5 text-indigo-400" />
            <span className="text-[12px] font-medium text-zinc-300 tracking-wide">
              Bangladesh&apos;s Premier Student Tech Community
            </span>
            <span className="flex h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
          </div>
        </motion.div>

        {/* Headline */}
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15, duration: 0.8, ease: [0.19, 1, 0.22, 1] }}
          className="text-5xl sm:text-6xl lg:text-7xl xl:text-8xl font-black tracking-tighter leading-[1.0] mb-6"
        >
          <span className="text-white">Build the </span>
          <span className="text-gradient-brand">Future</span>
          <br />
          <span className="text-white">You Were </span>
          <span className="relative">
            <span className="text-white">Meant For.</span>
            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ delay: 0.9, duration: 0.8, ease: [0.19, 1, 0.22, 1] }}
              className="absolute -bottom-1 left-0 right-0 h-[3px] bg-gradient-to-r from-indigo-500 to-violet-500 rounded-full origin-left"
            />
          </span>
        </motion.h1>

        {/* Subheadline */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.7, ease: [0.19, 1, 0.22, 1] }}
          className="max-w-2xl text-lg sm:text-xl text-zinc-400 leading-relaxed mb-10"
        >
          ElevateCS empowers Bangladeshi students to master modern technology, build world-class portfolios,
          and break into the global tech industry — together.
        </motion.p>

        {/* CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45, duration: 0.7, ease: [0.19, 1, 0.22, 1] }}
          className="flex flex-col sm:flex-row gap-4 mb-16"
        >
          <a
            href="#cta"
            className="group relative flex items-center gap-2.5 px-7 py-3.5 bg-indigo-500 hover:bg-indigo-600 text-white font-semibold rounded-2xl transition-all duration-300 shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/40 hover:-translate-y-0.5"
          >
            <span>Join the Community</span>
            <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
            {/* Glow pulse */}
            <div className="absolute inset-0 rounded-2xl bg-indigo-400/20 blur-lg opacity-0 group-hover:opacity-100 transition-opacity -z-10" />
          </a>

          <a
            href="#initiatives"
            className="group flex items-center gap-2.5 px-7 py-3.5 glass text-zinc-300 hover:text-white font-medium rounded-2xl transition-all duration-300 hover:border-white/15 hover:-translate-y-0.5"
          >
            <span>Explore Programs</span>
            <ArrowRight className="w-4 h-4 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200" />
          </a>
        </motion.div>

        {/* Stats row */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.7, ease: [0.19, 1, 0.22, 1] }}
          className="grid grid-cols-2 sm:grid-cols-4 gap-6 sm:gap-10 w-full max-w-2xl"
        >
          {stats.map((stat, i) => (
            <div
              key={i}
              className="flex flex-col items-center gap-1"
            >
              <div className="text-3xl sm:text-4xl font-black tracking-tight text-white">
                <AnimatedCounter
                  end={stat.value}
                  suffix={stat.suffix}
                  duration={2200}
                />
              </div>
              <div className="text-xs text-zinc-500 font-medium tracking-wide">{stat.label}</div>
            </div>
          ))}
        </motion.div>

        {/* Social proof logos strip */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.9, duration: 0.8 }}
          className="mt-16 flex flex-col items-center gap-4"
        >
          <p className="text-[11px] text-zinc-600 uppercase tracking-widest font-medium">
            Our members work at
          </p>
          <div className="flex items-center gap-6 sm:gap-10 flex-wrap justify-center">
            {["bKash", "ShopUp", "Pathao", "Chaldal", "Kaan Pete Roi"].map((co) => (
              <span key={co} className="text-sm font-semibold text-zinc-600 hover:text-zinc-400 transition-colors">
                {co}
              </span>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Scroll indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.5, duration: 0.6 }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
        aria-hidden="true"
      >
        <span className="text-[10px] text-zinc-600 tracking-widest uppercase">Scroll</span>
        <div className="w-px h-10 bg-gradient-to-b from-zinc-600 to-transparent" />
      </motion.div>
    </section>
  );
}
