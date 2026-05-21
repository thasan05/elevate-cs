"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence, useScroll } from "framer-motion";
import { Menu, X, Zap } from "lucide-react";
import { cn } from "@/lib/utils";
import { CommandMenu } from "@/components/shared/CommandMenu";

const navLinks = [
  { label: "Programs", href: "#initiatives" },
  { label: "Events", href: "#events" },
  { label: "News", href: "#news" },
  { label: "Team", href: "#team" },
  { label: "Impact", href: "#impact" },
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { scrollY } = useScroll();

  useEffect(() => {
    return scrollY.on("change", (y) => setScrolled(y > 20));
  }, [scrollY]);

  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  return (
    <>
      <motion.header
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: [0.19, 1, 0.22, 1] }}
        className={cn(
          "fixed top-0 left-0 right-0 z-50 transition-all duration-500",
          scrolled
            ? "py-3 bg-[#030305]/90 backdrop-blur-xl border-b border-white/[0.05] shadow-2xl shadow-black/20"
            : "py-5"
        )}
      >
        <nav className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between gap-4">
          {/* Logo */}
          <a
            href="#"
            className="flex items-center gap-2.5 flex-shrink-0 group"
            aria-label="ElevateCS Home"
          >
            <div className="relative w-8 h-8 flex items-center justify-center">
              <div className="absolute inset-0 rounded-lg bg-indigo-500/20 group-hover:bg-indigo-500/30 transition-colors" />
              <div className="absolute inset-0 rounded-lg ring-1 ring-indigo-500/30 group-hover:ring-indigo-500/50 transition-colors" />
              <Zap className="w-4 h-4 text-indigo-400 relative z-10" />
            </div>
            <span className="font-semibold text-[15px] tracking-tight text-white">
              Elevate<span className="text-indigo-400">CS</span>
            </span>
          </a>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="px-3.5 py-2 text-sm text-zinc-400 hover:text-zinc-100 rounded-lg hover:bg-white/[0.04] transition-all duration-200"
              >
                {link.label}
              </a>
            ))}
          </div>

          {/* Right side */}
          <div className="flex items-center gap-3">
            <CommandMenu />

            <a
              href="#cta"
              className="hidden sm:flex items-center gap-2 px-4 py-2 text-sm font-medium text-white rounded-xl bg-indigo-500/90 hover:bg-indigo-500 transition-colors shadow-lg shadow-indigo-500/20 hover:shadow-indigo-500/30"
            >
              Join Community
            </a>

            {/* Mobile menu button */}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="md:hidden p-2 rounded-lg glass text-zinc-400 hover:text-zinc-200 transition-colors"
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </nav>
      </motion.header>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25, ease: [0.19, 1, 0.22, 1] }}
            className="fixed inset-0 z-40 bg-[#030305]/98 backdrop-blur-2xl flex flex-col pt-20 pb-8 px-6"
          >
            {/* Gradient orb */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-64 bg-indigo-500/10 blur-3xl rounded-full pointer-events-none" />

            <nav className="flex flex-col gap-1 relative z-10">
              {navLinks.map((link, i) => (
                <motion.a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.06, duration: 0.4, ease: [0.19, 1, 0.22, 1] }}
                  className="px-4 py-3.5 text-xl font-medium text-zinc-300 hover:text-white rounded-xl hover:bg-white/[0.04] transition-all border-b border-white/[0.04]"
                >
                  {link.label}
                </motion.a>
              ))}
            </nav>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35, duration: 0.4 }}
              className="mt-auto"
            >
              <a
                href="#cta"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-center gap-2 w-full px-6 py-4 text-base font-semibold text-white rounded-2xl bg-indigo-500 hover:bg-indigo-600 transition-colors shadow-lg shadow-indigo-500/25"
              >
                Join Community
              </a>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
