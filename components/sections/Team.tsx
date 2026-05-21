"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { Linkedin, Github, Twitter, ArrowUpRight } from "lucide-react";
import { teamMembers, type TeamMember } from "@/lib/data/team";
import { SectionReveal } from "@/components/shared/SectionReveal";
import { cn } from "@/lib/utils";

const departmentColors: Record<string, string> = {
  Leadership: "text-indigo-400 bg-indigo-500/10 border-indigo-500/20",
  Technical: "text-cyan-400 bg-cyan-500/10 border-cyan-500/20",
  Community: "text-violet-400 bg-violet-500/10 border-violet-500/20",
  Design: "text-pink-400 bg-pink-500/10 border-pink-500/20",
  Programs: "text-amber-400 bg-amber-500/10 border-amber-500/20",
  Growth: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
};

const avatarGradients = [
  "from-indigo-500 to-violet-600",
  "from-violet-500 to-purple-600",
  "from-cyan-500 to-blue-600",
  "from-pink-500 to-rose-600",
  "from-amber-500 to-orange-600",
  "from-emerald-500 to-teal-600",
  "from-blue-500 to-indigo-600",
  "from-rose-500 to-pink-600",
];

function TeamCard({ member, index }: { member: TeamMember; index: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-60px" });
  const deptColor = departmentColors[member.department] ?? "text-zinc-400 bg-zinc-500/10 border-zinc-500/20";
  const gradient = avatarGradients[index % avatarGradients.length];

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 24 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ delay: (index % 4) * 0.09, duration: 0.6, ease: [0.19, 1, 0.22, 1] }}
      className="group relative rounded-2xl border border-white/[0.06] bg-zinc-900/30
                 hover:border-white/[0.12] hover:-translate-y-1 transition-all duration-400 overflow-hidden"
    >
      {/* Hover gradient */}
      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500
                      bg-[radial-gradient(ellipse_80%_60%_at_50%_0%,rgba(99,102,241,0.06)_0%,transparent_70%)]" />

      <div className="relative p-6">
        {/* Avatar + social reveal */}
        <div className="relative mb-5">
          <div className={cn(
            "w-14 h-14 rounded-2xl bg-gradient-to-br flex items-center justify-center",
            "text-lg font-black text-white shadow-lg",
            gradient
          )}>
            {member.avatar}
          </div>

          {/* Social icons — revealed on hover */}
          <div className="absolute top-0 right-0 flex items-center gap-1.5 opacity-0 translate-y-1
                          group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
            {member.linkedin && (
              <a
                href={member.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="p-1.5 rounded-lg bg-zinc-800/80 text-zinc-500 hover:text-indigo-300 hover:bg-zinc-800 transition-colors"
                aria-label={`${member.name} LinkedIn`}
              >
                <Linkedin className="w-3.5 h-3.5" />
              </a>
            )}
            {member.github && (
              <a
                href={member.github}
                target="_blank"
                rel="noopener noreferrer"
                className="p-1.5 rounded-lg bg-zinc-800/80 text-zinc-500 hover:text-zinc-200 hover:bg-zinc-800 transition-colors"
                aria-label={`${member.name} GitHub`}
              >
                <Github className="w-3.5 h-3.5" />
              </a>
            )}
            {member.twitter && (
              <a
                href={member.twitter}
                target="_blank"
                rel="noopener noreferrer"
                className="p-1.5 rounded-lg bg-zinc-800/80 text-zinc-500 hover:text-sky-300 hover:bg-zinc-800 transition-colors"
                aria-label={`${member.name} Twitter`}
              >
                <Twitter className="w-3.5 h-3.5" />
              </a>
            )}
          </div>
        </div>

        {/* Info */}
        <div className="mb-3">
          <h3 className="text-sm font-bold text-white mb-0.5">{member.name}</h3>
          <p className="text-xs text-zinc-400 mb-2">{member.role}</p>
          <span className={cn("text-[10px] font-semibold px-2 py-0.5 rounded-full border", deptColor)}>
            {member.department}
          </span>
        </div>

        {/* Bio — reveals on hover */}
        <div className="overflow-hidden transition-all duration-400 max-h-0 group-hover:max-h-24">
          <p className="text-xs text-zinc-500 leading-relaxed pt-3 border-t border-white/[0.05]">
            {member.bio}
          </p>
        </div>
      </div>
    </motion.div>
  );
}

export function Team() {
  return (
    <section id="team" className="relative py-28 overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_50%,rgba(99,102,241,0.04)_0%,transparent_70%)]" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="max-w-2xl mb-16">
          <SectionReveal>
            <div className="flex items-center gap-2 mb-5">
              <div className="h-px w-8 bg-cyan-500/50" />
              <span className="text-xs font-semibold text-cyan-400 tracking-widest uppercase">
                The Team
              </span>
            </div>
          </SectionReveal>

          <SectionReveal delay={0.1}>
            <h2 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tighter text-white leading-[1.08] mb-6">
              Built by Students,{" "}
              <span className="text-gradient-brand">for Students</span>
            </h2>
          </SectionReveal>

          <SectionReveal delay={0.2}>
            <p className="text-lg text-zinc-400 leading-relaxed">
              Every person on this team was once exactly where you are now — a student figuring
              it out. They stayed to make sure the next generation has it easier.
            </p>
          </SectionReveal>
        </div>

        {/* Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-12">
          {teamMembers.map((member, i) => (
            <TeamCard key={member.id} member={member} index={i} />
          ))}
        </div>

        {/* Join the team CTA */}
        <SectionReveal delay={0.15}>
          <div className="flex flex-col sm:flex-row items-center justify-between gap-6 p-6 rounded-2xl border border-white/[0.06] bg-zinc-900/20">
            <div className="flex items-start gap-4">
              <div className="p-2.5 rounded-xl bg-indigo-500/10 flex-shrink-0">
                <ArrowUpRight className="w-5 h-5 text-indigo-400" />
              </div>
              <div>
                <div className="text-base font-semibold text-white mb-1">Want to join the team?</div>
                <p className="text-sm text-zinc-500">
                  We&apos;re always looking for passionate students to help build ElevateCS.
                </p>
              </div>
            </div>
            <a
              href="mailto:team@elevatecs.dev"
              className="flex-shrink-0 flex items-center gap-2 px-5 py-2.5 glass hover:bg-zinc-800/60 text-sm font-medium text-zinc-300 hover:text-white rounded-xl transition-colors"
            >
              Reach out
              <ArrowUpRight className="w-4 h-4" />
            </a>
          </div>
        </SectionReveal>
      </div>
    </section>
  );
}
