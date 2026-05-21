"use client";

import { useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import { ArrowRight, Clock, ChevronRight } from "lucide-react";
import { newsArticles, featuredArticle, latestArticles, type NewsCategory } from "@/lib/data/news";
import { SectionReveal } from "@/components/shared/SectionReveal";
import { formatDate } from "@/lib/utils";
import { cn } from "@/lib/utils";

const categoryConfig: Record<NewsCategory, { label: string; color: string; bg: string }> = {
  announcement: { label: "Announcement", color: "text-indigo-300", bg: "bg-indigo-500/10 border-indigo-500/20" },
  community: { label: "Community", color: "text-violet-300", bg: "bg-violet-500/10 border-violet-500/20" },
  industry: { label: "Industry", color: "text-cyan-300", bg: "bg-cyan-500/10 border-cyan-500/20" },
  spotlight: { label: "Spotlight", color: "text-amber-300", bg: "bg-amber-500/10 border-amber-500/20" },
  resources: { label: "Resources", color: "text-emerald-300", bg: "bg-emerald-500/10 border-emerald-500/20" },
  events: { label: "Events", color: "text-rose-300", bg: "bg-rose-500/10 border-rose-500/20" },
};

function AuthorAvatar({ initials, className }: { initials: string; className?: string }) {
  return (
    <div className={cn("flex-shrink-0 rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center font-bold text-white", className)}>
      {initials}
    </div>
  );
}

function FeaturedArticle({ article }: { article: typeof featuredArticle }) {
  const cfg = categoryConfig[article.category];
  return (
    <div className="group relative rounded-3xl border border-white/[0.08] bg-zinc-900/40 overflow-hidden hover:border-white/[0.14] transition-all duration-500 cursor-pointer">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_0%_0%,rgba(99,102,241,0.1)_0%,transparent_70%)]" />
      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-[radial-gradient(ellipse_60%_60%_at_100%_100%,rgba(139,92,246,0.08)_0%,transparent_70%)]" />

      <div className="relative grid lg:grid-cols-[1fr_auto] gap-0">
        {/* Content */}
        <div className="p-8 lg:p-10">
          <div className="flex items-center gap-3 mb-6">
            <span className={cn("text-[10px] font-semibold px-2.5 py-1 rounded-full border", cfg.bg, cfg.color)}>
              {cfg.label.toUpperCase()}
            </span>
            <span className="text-xs text-zinc-600 flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {article.readTime} min read
            </span>
          </div>

          <h3 className="text-2xl sm:text-3xl font-black tracking-tight text-white mb-3 leading-snug group-hover:text-zinc-100 transition-colors">
            {article.title}
          </h3>

          <p className="text-sm font-medium text-zinc-400 mb-4">{article.subtitle}</p>

          <p className="text-sm text-zinc-500 leading-relaxed mb-8 max-w-2xl">{article.excerpt}</p>

          {/* Author + date */}
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2.5">
              <AuthorAvatar initials={article.author.avatar} className="w-8 h-8 text-xs" />
              <div>
                <div className="text-xs font-semibold text-zinc-300">{article.author.name}</div>
                <div className="text-[10px] text-zinc-600">{article.author.role}</div>
              </div>
            </div>
            <div className="h-3 w-px bg-zinc-700" />
            <span className="text-xs text-zinc-600">{formatDate(article.publishedAt)}</span>
          </div>
        </div>

        {/* Read indicator */}
        <div className="hidden lg:flex flex-col items-center justify-center p-8">
          <div className="w-12 h-12 rounded-full glass flex items-center justify-center group-hover:bg-indigo-500/20 transition-colors">
            <ChevronRight className="w-5 h-5 text-zinc-500 group-hover:text-indigo-300 transition-colors" />
          </div>
        </div>
      </div>
    </div>
  );
}

function ArticleCard({ article, index }: { article: (typeof latestArticles)[0]; index: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-50px" });
  const cfg = categoryConfig[article.category];

  return (
    <motion.article
      ref={ref}
      initial={{ opacity: 0, y: 20 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ delay: index * 0.07, duration: 0.5, ease: [0.19, 1, 0.22, 1] }}
      className="group flex flex-col gap-3 p-5 rounded-2xl border border-white/[0.05]
                 hover:border-white/[0.10] hover:bg-zinc-900/40 transition-all duration-300 cursor-pointer"
    >
      <div className="flex items-center justify-between">
        <span className={cn("text-[10px] font-semibold px-2 py-0.5 rounded-full border", cfg.bg, cfg.color)}>
          {cfg.label}
        </span>
        <span className="text-[10px] text-zinc-600 flex items-center gap-1">
          <Clock className="w-2.5 h-2.5" />
          {article.readTime}m
        </span>
      </div>

      <div>
        <h4 className="text-sm font-bold text-zinc-200 leading-snug group-hover:text-white transition-colors mb-1.5">
          {article.title}
        </h4>
        <p className="text-xs text-zinc-600 leading-relaxed line-clamp-2">{article.excerpt}</p>
      </div>

      {/* Tags */}
      <div className="flex flex-wrap gap-1.5">
        {article.tags.slice(0, 3).map((tag) => (
          <span key={tag} className="text-[10px] px-2 py-0.5 rounded-md bg-zinc-800/60 text-zinc-600">
            {tag}
          </span>
        ))}
      </div>

      <div className="flex items-center justify-between pt-2 border-t border-white/[0.04]">
        <div className="flex items-center gap-2">
          <AuthorAvatar initials={article.author.avatar} className="w-5 h-5 text-[8px]" />
          <span className="text-[10px] text-zinc-600">{article.author.name}</span>
        </div>
        <span className="text-[10px] text-zinc-700">{formatDate(article.publishedAt)}</span>
      </div>
    </motion.article>
  );
}

export function News() {
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const categories = ["all", ...Object.keys(categoryConfig)] as const;

  const filtered = activeCategory === "all"
    ? newsArticles.filter((a) => !a.featured)
    : newsArticles.filter((a) => !a.featured && a.category === activeCategory);

  return (
    <section id="news" className="relative py-28 overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_40%_at_50%_100%,rgba(139,92,246,0.05)_0%,transparent_70%)]" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-14">
          <div className="max-w-xl">
            <SectionReveal>
              <div className="flex items-center gap-2 mb-5">
                <div className="h-px w-8 bg-rose-500/50" />
                <span className="text-xs font-semibold text-rose-400 tracking-widest uppercase">Newsroom</span>
              </div>
            </SectionReveal>
            <SectionReveal delay={0.1}>
              <h2 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tighter text-white leading-[1.08]">
                Latest from{" "}
                <span className="text-gradient-brand">ElevateCS</span>
              </h2>
            </SectionReveal>
          </div>
          <SectionReveal delay={0.2}>
            <a href="#" className="text-sm text-zinc-500 hover:text-zinc-200 transition-colors flex items-center gap-1.5">
              All articles <ArrowRight className="w-4 h-4" />
            </a>
          </SectionReveal>
        </div>

        {/* Featured */}
        <SectionReveal className="mb-10">
          <FeaturedArticle article={featuredArticle} />
        </SectionReveal>

        {/* Category filter */}
        <SectionReveal delay={0.1} className="mb-8">
          <div className="flex items-center gap-2 flex-wrap">
            {categories.map((cat) => {
              const cfg = cat === "all" ? null : categoryConfig[cat as NewsCategory];
              return (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={cn(
                    "px-4 py-1.5 rounded-full text-xs font-semibold capitalize transition-all duration-200",
                    activeCategory === cat
                      ? "bg-indigo-500 text-white shadow-lg shadow-indigo-500/20"
                      : "glass text-zinc-500 hover:text-zinc-200"
                  )}
                >
                  {cat === "all" ? "All" : cfg?.label}
                </button>
              );
            })}
          </div>
        </SectionReveal>

        {/* Articles grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.slice(0, 6).map((article, i) => (
            <ArticleCard key={article.id} article={article} index={i} />
          ))}
        </div>

        {/* Load more hint */}
        <SectionReveal delay={0.2}>
          <div className="mt-10 text-center">
            <button className="inline-flex items-center gap-2 text-sm text-zinc-500 hover:text-zinc-200 transition-colors">
              Load more articles
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </SectionReveal>
      </div>
    </section>
  );
}
