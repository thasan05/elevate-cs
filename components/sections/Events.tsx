"use client";

import { useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import { Calendar, MapPin, Clock, Users, ArrowRight, ExternalLink, Wifi, Building2 } from "lucide-react";
import { events, type Event } from "@/lib/data/events";
import { SectionReveal } from "@/components/shared/SectionReveal";
import { formatDate } from "@/lib/utils";
import { cn } from "@/lib/utils";

const categoryColors: Record<string, { bg: string; text: string; border: string }> = {
  workshop: { bg: "bg-indigo-500/10", text: "text-indigo-300", border: "border-indigo-500/20" },
  hackathon: { bg: "bg-violet-500/10", text: "text-violet-300", border: "border-violet-500/20" },
  talk: { bg: "bg-cyan-500/10", text: "text-cyan-300", border: "border-cyan-500/20" },
  bootcamp: { bg: "bg-amber-500/10", text: "text-amber-300", border: "border-amber-500/20" },
  networking: { bg: "bg-emerald-500/10", text: "text-emerald-300", border: "border-emerald-500/20" },
};

const locationIcon = {
  online: <Wifi className="w-3 h-3" />,
  "in-person": <Building2 className="w-3 h-3" />,
  hybrid: <Globe className="w-3 h-3" />,
};

function Globe({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
      <circle cx="12" cy="12" r="10" />
      <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" />
      <path d="M2 12h20" />
    </svg>
  );
}

function FeaturedEventCard({ event }: { event: Event }) {
  const spotsLeft = event.capacity - event.registered;
  const fillPercent = (event.registered / event.capacity) * 100;
  const colors = categoryColors[event.category];

  return (
    <div className="relative rounded-3xl border border-white/[0.08] overflow-hidden bg-zinc-900/40 group">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_50%_at_0%_50%,rgba(99,102,241,0.12)_0%,transparent_70%)]" />

      {/* Glow on hover */}
      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-[radial-gradient(ellipse_60%_60%_at_50%_0%,rgba(99,102,241,0.08)_0%,transparent_70%)]" />

      <div className="relative grid lg:grid-cols-[1fr,auto] gap-8 p-8 lg:p-10">
        <div>
          {/* Badges */}
          <div className="flex items-center gap-2 mb-5">
            <span className={cn("text-[10px] font-semibold px-2.5 py-1 rounded-full border", colors.bg, colors.text, colors.border)}>
              {event.category.toUpperCase()}
            </span>
            <span className="text-[10px] font-semibold px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-300 border border-emerald-500/20">
              FEATURED
            </span>
          </div>

          <h3 className="text-2xl sm:text-3xl font-black tracking-tight text-white mb-2">
            {event.title}
          </h3>
          <p className="text-base text-indigo-300 font-medium mb-4">{event.subtitle}</p>
          <p className="text-sm text-zinc-400 leading-relaxed mb-6 max-w-xl">{event.description}</p>

          {/* Meta */}
          <div className="flex flex-wrap gap-4 mb-6">
            {[
              { icon: <Calendar className="w-3.5 h-3.5" />, text: formatDate(event.date) },
              { icon: <Clock className="w-3.5 h-3.5" />, text: event.time },
              { icon: <MapPin className="w-3.5 h-3.5" />, text: event.location },
            ].map(({ icon, text }) => (
              <div key={text} className="flex items-center gap-1.5 text-xs text-zinc-400">
                <span className="text-zinc-600">{icon}</span>
                {text}
              </div>
            ))}
          </div>

          {/* Speakers */}
          {event.speakers && (
            <div className="flex items-center gap-3 mb-6">
              <div className="flex -space-x-2">
                {event.speakers.map((s) => (
                  <div
                    key={s.name}
                    className="w-7 h-7 rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 border-2 border-[#030305] flex items-center justify-center text-[9px] font-bold text-white"
                  >
                    {s.name.split(" ").map((n) => n[0]).join("")}
                  </div>
                ))}
              </div>
              <span className="text-xs text-zinc-500">
                {event.speakers.map((s) => s.name).join(" & ")}
              </span>
            </div>
          )}

          <a
            href={event.registrationUrl}
            className="inline-flex items-center gap-2 px-6 py-3 bg-indigo-500 hover:bg-indigo-600 text-white text-sm font-semibold rounded-xl transition-all duration-300 shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/40 hover:-translate-y-0.5"
          >
            Register Now
            <ArrowRight className="w-4 h-4" />
          </a>
        </div>

        {/* Right: capacity widget */}
        <div className="flex flex-col gap-4 min-w-[160px]">
          <div className="glass rounded-2xl p-5 flex flex-col gap-3">
            <div className="flex items-center gap-2 text-xs text-zinc-500">
              <Users className="w-3.5 h-3.5" />
              Capacity
            </div>
            <div className="text-2xl font-black text-white">{event.registered}</div>
            <div className="text-xs text-zinc-500">of {event.capacity} spots filled</div>

            {/* Progress bar */}
            <div className="h-1.5 bg-zinc-800 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${fillPercent}%` }}
                transition={{ duration: 1.2, ease: [0.19, 1, 0.22, 1], delay: 0.5 }}
                className="h-full bg-gradient-to-r from-indigo-500 to-violet-500 rounded-full"
              />
            </div>

            <div className="text-xs font-semibold text-amber-400">
              Only {spotsLeft} spots left
            </div>
          </div>

          {/* Tags */}
          <div className="flex flex-wrap gap-1.5">
            {event.tags.map((tag) => (
              <span key={tag} className="text-[10px] px-2 py-0.5 rounded-md bg-zinc-800/60 text-zinc-500">
                {tag}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function EventCard({ event, index }: { event: Event; index: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-60px" });
  const colors = categoryColors[event.category];
  const fillPercent = (event.registered / event.capacity) * 100;

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 20 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ delay: index * 0.08, duration: 0.6, ease: [0.19, 1, 0.22, 1] }}
      className="group relative rounded-2xl border border-white/[0.06] bg-zinc-900/30
                 hover:border-white/[0.1] hover:-translate-y-0.5 transition-all duration-300 overflow-hidden"
    >
      <div className="p-5">
        {/* Category + location type */}
        <div className="flex items-center justify-between mb-4">
          <span className={cn("text-[10px] font-semibold px-2.5 py-1 rounded-full border", colors.bg, colors.text, colors.border)}>
            {event.category.toUpperCase()}
          </span>
          <div className="flex items-center gap-1 text-[10px] text-zinc-500">
            {locationIcon[event.locationType]}
            <span className="capitalize">{event.locationType}</span>
          </div>
        </div>

        <h4 className="text-sm font-bold text-white mb-1 leading-snug">{event.title}</h4>
        <p className="text-xs text-indigo-300 mb-3">{event.subtitle}</p>
        <p className="text-xs text-zinc-500 leading-relaxed mb-4 line-clamp-2">{event.description}</p>

        {/* Meta row */}
        <div className="space-y-1.5 mb-4">
          <div className="flex items-center gap-1.5 text-[11px] text-zinc-500">
            <Calendar className="w-3 h-3 text-zinc-600" />
            {formatDate(event.date)}
          </div>
          <div className="flex items-center gap-1.5 text-[11px] text-zinc-500">
            <MapPin className="w-3 h-3 text-zinc-600" />
            {event.location}
          </div>
        </div>

        {/* Capacity mini bar */}
        <div className="h-0.5 bg-zinc-800 rounded-full overflow-hidden mb-1">
          <motion.div
            initial={{ width: 0 }}
            animate={isInView ? { width: `${fillPercent}%` } : {}}
            transition={{ duration: 1, ease: [0.19, 1, 0.22, 1], delay: 0.4 + index * 0.08 }}
            className="h-full bg-gradient-to-r from-indigo-500 to-violet-500 rounded-full"
          />
        </div>
        <div className="flex items-center justify-between text-[10px] text-zinc-600 mb-4">
          <span>{event.registered} registered</span>
          <span>{event.capacity - event.registered} left</span>
        </div>

        <a
          href={event.registrationUrl}
          className="flex items-center justify-between w-full px-3.5 py-2.5 rounded-lg bg-zinc-800/60 hover:bg-zinc-800 text-xs font-medium text-zinc-300 hover:text-white transition-colors group/btn"
        >
          Register
          <ExternalLink className="w-3 h-3 opacity-0 group-hover/btn:opacity-100 transition-opacity" />
        </a>
      </div>
    </motion.div>
  );
}

export function Events() {
  const [filter, setFilter] = useState<string>("all");
  const categories = ["all", "workshop", "hackathon", "bootcamp", "networking"];

  const filtered = filter === "all"
    ? events.filter((e) => !e.featured)
    : events.filter((e) => !e.featured && e.category === filter);

  const featuredEvent = events.find((e) => e.featured)!;

  return (
    <section id="events" className="relative py-28 overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_50%_0%,rgba(99,102,241,0.05)_0%,transparent_70%)]" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-14">
          <div className="max-w-xl">
            <SectionReveal>
              <div className="flex items-center gap-2 mb-5">
                <div className="h-px w-8 bg-emerald-500/50" />
                <span className="text-xs font-semibold text-emerald-400 tracking-widest uppercase">Events</span>
              </div>
            </SectionReveal>
            <SectionReveal delay={0.1}>
              <h2 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tighter text-white leading-[1.08]">
                What&apos;s{" "}
                <span className="text-gradient-brand">Happening</span>
              </h2>
            </SectionReveal>
          </div>
          <SectionReveal delay={0.2}>
            <a href="#" className="text-sm text-zinc-500 hover:text-zinc-200 transition-colors flex items-center gap-1.5">
              View all events <ArrowRight className="w-4 h-4" />
            </a>
          </SectionReveal>
        </div>

        {/* Featured event */}
        <SectionReveal className="mb-10">
          <FeaturedEventCard event={featuredEvent} />
        </SectionReveal>

        {/* Filter tabs */}
        <SectionReveal delay={0.1} className="mb-8">
          <div className="flex items-center gap-2 flex-wrap">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setFilter(cat)}
                className={cn(
                  "px-4 py-1.5 rounded-full text-xs font-semibold capitalize transition-all duration-200",
                  filter === cat
                    ? "bg-indigo-500 text-white shadow-lg shadow-indigo-500/20"
                    : "glass text-zinc-500 hover:text-zinc-200"
                )}
              >
                {cat}
              </button>
            ))}
          </div>
        </SectionReveal>

        {/* Events grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((event, i) => (
            <EventCard key={event.id} event={event} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
