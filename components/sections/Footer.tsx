"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  Zap, Twitter, Github, Linkedin, Youtube,
  ArrowRight, Mail, MapPin, ExternalLink
} from "lucide-react";
import { cn } from "@/lib/utils";

const footerLinks = {
  Programs: [
    { label: "Skill Workshops", href: "#initiatives" },
    { label: "Open Source", href: "#initiatives" },
    { label: "Portfolio Reviews", href: "#initiatives" },
    { label: "Career Resources", href: "#initiatives" },
    { label: "Tech Events", href: "#events" },
    { label: "Student Network", href: "#initiatives" },
  ],
  Community: [
    { label: "Discord", href: "#", external: true },
    { label: "GitHub Organization", href: "#", external: true },
    { label: "Events Calendar", href: "#events" },
    { label: "Newsroom", href: "#news" },
    { label: "Alumni Network", href: "#" },
    { label: "University Chapters", href: "#" },
  ],
  Organization: [
    { label: "About ElevateCS", href: "#about" },
    { label: "Meet the Team", href: "#team" },
    { label: "Our Impact", href: "#impact" },
    { label: "Partner With Us", href: "mailto:partnerships@elevatecs.dev" },
    { label: "Press Kit", href: "#" },
    { label: "Contact", href: "mailto:hello@elevatecs.dev" },
  ],
};

const socialLinks = [
  { icon: Twitter, href: "#", label: "Twitter", color: "hover:text-sky-400" },
  { icon: Github, href: "#", label: "GitHub", color: "hover:text-zinc-200" },
  { icon: Linkedin, href: "#", label: "LinkedIn", color: "hover:text-blue-400" },
  { icon: Youtube, href: "#", label: "YouTube", color: "hover:text-red-400" },
];

function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) setSubmitted(true);
  };

  if (submitted) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex items-center gap-2 text-sm text-emerald-400"
      >
        <div className="w-4 h-4 rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center">
          <div className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
        </div>
        You&apos;re on the list. Welcome!
      </motion.div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex gap-2">
      <input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Your student email"
        required
        className="flex-1 min-w-0 px-4 py-2.5 rounded-xl bg-zinc-800/60 border border-white/[0.06]
                   text-sm text-zinc-200 placeholder:text-zinc-600 outline-none
                   focus:border-indigo-500/50 focus:bg-zinc-800 transition-all"
      />
      <button
        type="submit"
        className="flex-shrink-0 p-2.5 rounded-xl bg-indigo-500 hover:bg-indigo-600 text-white transition-colors"
        aria-label="Subscribe"
      >
        <ArrowRight className="w-4 h-4" />
      </button>
    </form>
  );
}

export function Footer() {
  return (
    <footer className="relative border-t border-white/[0.05] overflow-hidden">
      {/* Subtle top glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1/2 h-px bg-gradient-to-r from-transparent via-indigo-500/30 to-transparent" />
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-32 bg-indigo-500/4 blur-3xl rounded-full pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-16 pb-10">
        {/* Top section: brand + newsletter */}
        <div className="grid lg:grid-cols-[1fr,auto] gap-12 mb-14">
          {/* Brand */}
          <div className="max-w-sm">
            <a href="#" className="inline-flex items-center gap-2.5 mb-5 group">
              <div className="relative w-8 h-8 flex items-center justify-center">
                <div className="absolute inset-0 rounded-lg bg-indigo-500/20 group-hover:bg-indigo-500/30 transition-colors" />
                <div className="absolute inset-0 rounded-lg ring-1 ring-indigo-500/30" />
                <Zap className="w-4 h-4 text-indigo-400 relative z-10" />
              </div>
              <span className="font-bold text-base text-white">
                Elevate<span className="text-indigo-400">CS</span>
              </span>
            </a>

            <p className="text-sm text-zinc-500 leading-relaxed mb-5">
              Bangladesh&apos;s student-led technology community. We exist to make
              world-class tech careers accessible to every student in Bangladesh.
            </p>

            <div className="flex items-center gap-2 text-xs text-zinc-600 mb-2">
              <MapPin className="w-3 h-3 flex-shrink-0" />
              Dhaka, Bangladesh
            </div>
            <div className="flex items-center gap-2 text-xs text-zinc-600">
              <Mail className="w-3 h-3 flex-shrink-0" />
              hello@elevatecs.dev
            </div>
          </div>

          {/* Newsletter */}
          <div className="max-w-xs w-full">
            <div className="text-sm font-semibold text-white mb-1.5">Stay in the loop</div>
            <p className="text-xs text-zinc-500 mb-4 leading-relaxed">
              Get workshop drops, event invites, and community updates — no spam, unsubscribe anytime.
            </p>
            <NewsletterForm />
          </div>
        </div>

        {/* Link columns */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-8 mb-14">
          {Object.entries(footerLinks).map(([section, links]) => (
            <div key={section}>
              <div className="text-[11px] font-semibold text-zinc-500 uppercase tracking-widest mb-4">
                {section}
              </div>
              <ul className="space-y-2.5">
                {links.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      className={cn(
                        "text-sm text-zinc-500 hover:text-zinc-200 transition-colors flex items-center gap-1 group"
                      )}
                      {...("external" in link && link.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    >
                      {link.label}
                      {"external" in link && link.external && (
                        <ExternalLink className="w-2.5 h-2.5 opacity-0 group-hover:opacity-50 transition-opacity" />
                      )}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-6 border-t border-white/[0.04]">
          <div className="text-xs text-zinc-700">
            © 2024–2026 ElevateCS. Built with care for Bangladesh&apos;s tech community.
          </div>

          {/* Social links */}
          <div className="flex items-center gap-3">
            {socialLinks.map((social) => (
              <a
                key={social.label}
                href={social.href}
                aria-label={social.label}
                className={cn("p-2 rounded-lg glass text-zinc-600 transition-colors", social.color)}
              >
                <social.icon className="w-3.5 h-3.5" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
