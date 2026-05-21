"use client";

import { useRef, useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, Quote } from "lucide-react";
import { SectionReveal } from "@/components/shared/SectionReveal";
import { cn } from "@/lib/utils";

const testimonials = [
  {
    id: 1,
    quote:
      "ElevateCS didn't just teach me React — it changed how I think about my career. Six months after the bootcamp I landed a role at a Dhaka startup I genuinely love. The community made the difference.",
    name: "Anika Sultana",
    role: "Frontend Engineer",
    company: "ShopUp",
    avatar: "AS",
    gradient: "from-indigo-500 to-violet-600",
    university: "BUET, CSE '25",
  },
  {
    id: 2,
    quote:
      "I was about to give up on open source — the codebase felt overwhelming. ElevateCS's OSS program paired me with a maintainer, and two months later I had four merged PRs. Now I contribute weekly.",
    name: "Mahbubur Rahman",
    role: "Software Engineer",
    company: "bKash",
    avatar: "MR",
    gradient: "from-violet-500 to-purple-600",
    university: "NSU, CSE '24",
  },
  {
    id: 3,
    quote:
      "The portfolio review was brutal in the best way. They told me exactly what needed to change, I rebuilt everything in 3 weeks, and I started getting interview calls immediately after.",
    name: "Farida Begum",
    role: "Full-Stack Developer",
    company: "Pathao",
    avatar: "FB",
    gradient: "from-cyan-500 to-blue-600",
    university: "DU, IIT '25",
  },
  {
    id: 4,
    quote:
      "BanglaHack was the most professionally run student hackathon I've been to — and I've been to a dozen. The mentorship, the energy, the sponsors. It felt like a global event. I'll be back every year.",
    name: "Saiful Islam",
    role: "Backend Engineer",
    company: "Chaldal",
    avatar: "SI",
    gradient: "from-emerald-500 to-teal-600",
    university: "KUET, CSE '24",
  },
  {
    id: 5,
    quote:
      "I was ready to settle for a role I didn't want. ElevateCS showed me what I was worth and helped me negotiate a 40% higher offer. That conversation with a mentor changed my entire trajectory.",
    name: "Rabeya Khatun",
    role: "Data Engineer",
    company: "DataPath BD",
    avatar: "RK",
    gradient: "from-rose-500 to-pink-600",
    university: "RUET, EEE '24",
  },
];

function TestimonialCard({ testimonial, active }: { testimonial: (typeof testimonials)[0]; active: boolean }) {
  return (
    <div
      className={cn(
        "relative rounded-3xl border overflow-hidden p-8 transition-all duration-500",
        active
          ? "border-white/[0.1] bg-zinc-900/60 shadow-2xl shadow-black/30"
          : "border-white/[0.04] bg-zinc-900/20 opacity-40 scale-95"
      )}
    >
      {/* Background gradient */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_50%_at_0%_0%,rgba(99,102,241,0.08)_0%,transparent_70%)]" />

      {/* Quote icon */}
      <Quote className="w-8 h-8 text-indigo-500/30 mb-5 relative" />

      {/* Quote text */}
      <blockquote className="relative text-base sm:text-lg text-zinc-300 leading-relaxed mb-8 font-medium">
        &ldquo;{testimonial.quote}&rdquo;
      </blockquote>

      {/* Author */}
      <div className="relative flex items-center gap-4">
        <div className={cn(
          "w-12 h-12 rounded-2xl bg-gradient-to-br flex-shrink-0 flex items-center justify-center",
          "text-sm font-black text-white shadow-lg",
          testimonial.gradient
        )}>
          {testimonial.avatar}
        </div>
        <div>
          <div className="text-sm font-bold text-white">{testimonial.name}</div>
          <div className="text-xs text-zinc-400">
            {testimonial.role} · {testimonial.company}
          </div>
          <div className="text-[10px] text-zinc-600 mt-0.5">{testimonial.university}</div>
        </div>
      </div>
    </div>
  );
}

export function Testimonials() {
  const [current, setCurrent] = useState(0);
  const [autoplay, setAutoplay] = useState(true);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const prev = () => {
    setCurrent((c) => (c - 1 + testimonials.length) % testimonials.length);
    setAutoplay(false);
  };

  const next = () => {
    setCurrent((c) => (c + 1) % testimonials.length);
    setAutoplay(false);
  };

  useEffect(() => {
    if (!autoplay) return;
    intervalRef.current = setInterval(() => {
      setCurrent((c) => (c + 1) % testimonials.length);
    }, 5000);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [autoplay]);

  return (
    <section id="testimonials" className="relative py-28 overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_40%_at_50%_100%,rgba(99,102,241,0.06)_0%,transparent_70%)]" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-14">
          <div className="max-w-xl">
            <SectionReveal>
              <div className="flex items-center gap-2 mb-5">
                <div className="h-px w-8 bg-violet-500/50" />
                <span className="text-xs font-semibold text-violet-400 tracking-widest uppercase">
                  Testimonials
                </span>
              </div>
            </SectionReveal>
            <SectionReveal delay={0.1}>
              <h2 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tighter text-white leading-[1.08]">
                Straight from{" "}
                <span className="text-gradient-brand">Our Community</span>
              </h2>
            </SectionReveal>
          </div>

          {/* Controls */}
          <SectionReveal delay={0.2}>
            <div className="flex items-center gap-3">
              <button
                onClick={prev}
                className="p-2.5 rounded-xl glass text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/60 transition-all"
                aria-label="Previous testimonial"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <div className="flex items-center gap-2">
                {testimonials.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => { setCurrent(i); setAutoplay(false); }}
                    className={cn(
                      "rounded-full transition-all duration-300",
                      i === current
                        ? "w-6 h-2 bg-indigo-400"
                        : "w-2 h-2 bg-zinc-700 hover:bg-zinc-500"
                    )}
                    aria-label={`Go to testimonial ${i + 1}`}
                  />
                ))}
              </div>
              <button
                onClick={next}
                className="p-2.5 rounded-xl glass text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/60 transition-all"
                aria-label="Next testimonial"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </SectionReveal>
        </div>

        {/* Testimonial display */}
        <div className="grid lg:grid-cols-3 gap-5">
          {/* Main (active) */}
          <SectionReveal className="lg:col-span-2">
            <AnimatePresence mode="wait">
              <motion.div
                key={current}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.4, ease: [0.19, 1, 0.22, 1] }}
              >
                <TestimonialCard testimonial={testimonials[current]} active={true} />
              </motion.div>
            </AnimatePresence>
          </SectionReveal>

          {/* Side peek */}
          <SectionReveal delay={0.1} className="hidden lg:block">
            <TestimonialCard
              testimonial={testimonials[(current + 1) % testimonials.length]}
              active={false}
            />
          </SectionReveal>
        </div>

        {/* Bottom: social proof numbers */}
        <SectionReveal delay={0.2}>
          <div className="mt-14 grid grid-cols-3 gap-6 max-w-lg">
            {[
              { value: "3,000+", label: "Community members" },
              { value: "4.9/5", label: "Program rating" },
              { value: "95%", label: "Recommend us" },
            ].map((s) => (
              <div key={s.label} className="text-center">
                <div className="text-2xl font-black text-white mb-0.5">{s.value}</div>
                <div className="text-xs text-zinc-600">{s.label}</div>
              </div>
            ))}
          </div>
        </SectionReveal>
      </div>
    </section>
  );
}
