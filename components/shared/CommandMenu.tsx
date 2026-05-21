"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  Calendar,
  Users,
  BookOpen,
  GitBranch,
  Newspaper,
  ArrowRight,
  Command,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface CommandItem {
  id: string;
  label: string;
  description: string;
  icon: React.ReactNode;
  href: string;
  category: string;
}

const commandItems: CommandItem[] = [
  {
    id: "1",
    label: "Events",
    description: "View upcoming workshops and hackathons",
    icon: <Calendar className="w-4 h-4" />,
    href: "#events",
    category: "Navigation",
  },
  {
    id: "2",
    label: "Programs",
    description: "Explore our initiatives and programs",
    icon: <BookOpen className="w-4 h-4" />,
    href: "#initiatives",
    category: "Navigation",
  },
  {
    id: "3",
    label: "Team",
    description: "Meet the people behind ElevateCS",
    icon: <Users className="w-4 h-4" />,
    href: "#team",
    category: "Navigation",
  },
  {
    id: "4",
    label: "Open Source",
    description: "Start contributing to open source projects",
    icon: <GitBranch className="w-4 h-4" />,
    href: "#initiatives",
    category: "Programs",
  },
  {
    id: "5",
    label: "Latest News",
    description: "Read our most recent updates",
    icon: <Newspaper className="w-4 h-4" />,
    href: "#news",
    category: "Navigation",
  },
  {
    id: "6",
    label: "Join Community",
    description: "Become part of the ElevateCS community",
    icon: <Users className="w-4 h-4" />,
    href: "#cta",
    category: "Actions",
  },
];

export function CommandMenu() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(0);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || e.key === "/") {
        if (e.key === "/" && (e.target as HTMLElement).tagName === "INPUT") return;
        e.preventDefault();
        setOpen((prev) => !prev);
      }
      if (e.key === "Escape") {
        setOpen(false);
        setQuery("");
      }
    };
    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, []);

  const filtered = commandItems.filter(
    (item) =>
      item.label.toLowerCase().includes(query.toLowerCase()) ||
      item.description.toLowerCase().includes(query.toLowerCase()) ||
      item.category.toLowerCase().includes(query.toLowerCase())
  );

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (!open) return;
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelected((s) => Math.min(s + 1, filtered.length - 1));
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelected((s) => Math.max(s - 1, 0));
      }
      if (e.key === "Enter") {
        const item = filtered[selected];
        if (item) {
          window.location.hash = item.href.slice(1);
          setOpen(false);
          setQuery("");
        }
      }
    };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [open, filtered, selected]);

  useEffect(() => {
    setSelected(0);
  }, [query]);

  const categories = [...new Set(filtered.map((i) => i.category))];

  return (
    <>
      {/* Trigger hint */}
      <button
        onClick={() => setOpen(true)}
        className="hidden md:flex items-center gap-2 px-3 py-1.5 glass rounded-lg text-sm text-zinc-400 hover:text-zinc-200 transition-colors"
        aria-label="Open command menu"
      >
        <Search className="w-3.5 h-3.5" />
        <span className="text-xs">Search</span>
        <kbd className="hidden lg:inline-flex items-center gap-0.5 text-[10px] text-zinc-500 bg-zinc-800/80 px-1.5 py-0.5 rounded-md font-mono">
          <Command className="w-2.5 h-2.5" />K
        </kbd>
      </button>

      <AnimatePresence>
        {open && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              className="fixed inset-0 z-[90] bg-black/60 backdrop-blur-sm"
              onClick={() => {
                setOpen(false);
                setQuery("");
              }}
            />

            {/* Panel */}
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: -8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: -8 }}
              transition={{ duration: 0.18, ease: [0.19, 1, 0.22, 1] }}
              className="fixed top-[15%] left-1/2 -translate-x-1/2 z-[91] w-full max-w-xl mx-4"
              style={{ width: "calc(100% - 2rem)" }}
            >
              <div className="glass-strong rounded-2xl overflow-hidden shadow-2xl shadow-black/50 border border-white/10">
                {/* Search input */}
                <div className="flex items-center gap-3 px-4 py-3.5 border-b border-white/[0.06]">
                  <Search className="w-4 h-4 text-zinc-400 flex-shrink-0" />
                  <input
                    autoFocus
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search pages, programs, resources..."
                    className="flex-1 bg-transparent text-sm text-zinc-200 placeholder:text-zinc-500 outline-none"
                  />
                  <kbd className="text-[10px] text-zinc-600 bg-zinc-800/60 px-2 py-0.5 rounded font-mono">
                    ESC
                  </kbd>
                </div>

                {/* Results */}
                <div className="max-h-72 overflow-y-auto p-2">
                  {filtered.length === 0 ? (
                    <div className="text-center py-8 text-zinc-500 text-sm">
                      No results found
                    </div>
                  ) : (
                    categories.map((cat) => (
                      <div key={cat}>
                        <div className="px-3 py-1.5 text-[10px] font-semibold uppercase tracking-widest text-zinc-600">
                          {cat}
                        </div>
                        {filtered
                          .filter((i) => i.category === cat)
                          .map((item) => {
                            const idx = filtered.indexOf(item);
                            return (
                              <a
                                key={item.id}
                                href={item.href}
                                onClick={() => {
                                  setOpen(false);
                                  setQuery("");
                                }}
                                className={cn(
                                  "flex items-center gap-3 px-3 py-2.5 rounded-lg cursor-pointer transition-colors group",
                                  idx === selected
                                    ? "bg-indigo-500/15 text-zinc-200"
                                    : "text-zinc-400 hover:bg-white/[0.04] hover:text-zinc-200"
                                )}
                                onMouseEnter={() => setSelected(idx)}
                              >
                                <span
                                  className={cn(
                                    "flex-shrink-0 p-1.5 rounded-md",
                                    idx === selected ? "bg-indigo-500/20 text-indigo-400" : "bg-zinc-800 text-zinc-500"
                                  )}
                                >
                                  {item.icon}
                                </span>
                                <div className="flex-1 min-w-0">
                                  <div className="text-sm font-medium truncate">{item.label}</div>
                                  <div className="text-xs text-zinc-500 truncate">{item.description}</div>
                                </div>
                                <ArrowRight
                                  className={cn(
                                    "w-3.5 h-3.5 flex-shrink-0 opacity-0 -translate-x-1 transition-all",
                                    idx === selected && "opacity-100 translate-x-0"
                                  )}
                                />
                              </a>
                            );
                          })}
                      </div>
                    ))
                  )}
                </div>

                {/* Footer hint */}
                <div className="flex items-center gap-4 px-4 py-2.5 border-t border-white/[0.04] text-[10px] text-zinc-600">
                  <span className="flex items-center gap-1">
                    <kbd className="bg-zinc-800/60 px-1.5 py-0.5 rounded font-mono">↑↓</kbd> Navigate
                  </span>
                  <span className="flex items-center gap-1">
                    <kbd className="bg-zinc-800/60 px-1.5 py-0.5 rounded font-mono">↵</kbd> Select
                  </span>
                  <span className="flex items-center gap-1">
                    <kbd className="bg-zinc-800/60 px-1.5 py-0.5 rounded font-mono">ESC</kbd> Close
                  </span>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
