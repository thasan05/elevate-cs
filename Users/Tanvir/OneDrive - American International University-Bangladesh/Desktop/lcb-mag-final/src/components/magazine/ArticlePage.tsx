'use client';

import { Article } from '@/types/magazine';
import { splitBodyIntoParagraphs, injectPullQuotes, computeLayout } from '@/lib/layoutEngine';
import Badge from '@/components/ui/Badge';
import { motion } from 'framer-motion';

interface ArticlePageProps {
  article: Article;
  pageNumber?: number;
  themeColor?: string;
}

export default function ArticlePage({ article, pageNumber, themeColor = '#0077b5' }: ArticlePageProps) {
  const layout = computeLayout(article);
  const paragraphs = splitBodyIntoParagraphs(article.body);
  const content = injectPullQuotes(paragraphs, article.pullQuotes);
  const heroImage = article.images.find((img) => img.placement === 'hero') || article.images[0];

  return (
    <div className="relative w-full h-full bg-white overflow-hidden" data-magazine-page="article">
      {/* Top accent */}
      <div className="absolute top-0 left-0 right-0 h-1" style={{ background: `linear-gradient(90deg, ${themeColor}, #00c6ff)` }} />

      <div className="p-10 h-full flex flex-col">
        {/* Category + meta */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <Badge variant="blue">{article.category}</Badge>
            {article.featured && <Badge variant="gold">Featured</Badge>}
            {article.tags.slice(0, 2).map((tag) => (
              <Badge key={tag} variant="outline">{tag}</Badge>
            ))}
          </div>
          {article.readingTime && (
            <span className="text-xs text-gray-400 font-medium">{article.readingTime} min read</span>
          )}
        </div>

        {/* Title block */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-6"
        >
          <h1
            className="font-editorial text-[#0a0f1e] leading-tight mb-3"
            style={{ fontSize: 'clamp(1.75rem, 3.5vw, 3rem)' }}
          >
            {article.title}
          </h1>
          {article.subtitle && (
            <p className="text-lg text-gray-500 font-light leading-relaxed">{article.subtitle}</p>
          )}
          <div className="mt-4 h-0.5 w-16" style={{ background: `linear-gradient(90deg, ${themeColor}, transparent)` }} />
        </motion.div>

        {/* Author + hero layout */}
        <div className={layout.variant === 'editorial-left' || layout.variant === 'two-column' ? 'grid grid-cols-12 gap-8 flex-1' : 'flex-1'}>
          {/* Main content column */}
          <div className={layout.columns === 2 ? 'col-span-8' : 'col-span-12'}>
            {/* Hero image */}
            {heroImage && (layout.heroSize === 'large' || layout.heroSize === 'full' || layout.columns === 1) && (
              <div className="mb-6 rounded-xl overflow-hidden" style={{ aspectRatio: '16/7' }}>
                <img
                  src={heroImage.src}
                  alt={heroImage.alt}
                  className="w-full h-full object-cover"
                />
                {heroImage.caption && (
                  <p className="text-xs text-gray-400 mt-2 italic">{heroImage.caption}</p>
                )}
              </div>
            )}

            {/* Body */}
            <div className="prose prose-sm max-w-none">
              {content.map((item, idx) => {
                if (item.type === 'quote') {
                  return (
                    <motion.blockquote
                      key={item.id || idx}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.05 }}
                      className="pull-quote my-6"
                      style={{ borderLeftColor: themeColor }}
                    >
                      {item.content}
                      {item.attribution && (
                        <footer className="mt-2 text-sm font-sans not-italic text-gray-500 font-medium">
                          — {item.attribution}
                        </footer>
                      )}
                    </motion.blockquote>
                  );
                }

                return (
                  <p
                    key={idx}
                    className={`text-[15px] text-[#2d3748] leading-[1.85] mb-4 ${
                      idx === 0 && layout.dropCap ? 'drop-cap' : ''
                    }`}
                    style={idx === 0 && layout.dropCap ? ({ '--tw-drop-cap-color': themeColor } as React.CSSProperties) : {}}
                  >
                    {item.content}
                  </p>
                );
              })}
            </div>
          </div>

          {/* Sidebar */}
          {layout.columns === 2 && (
            <div className="col-span-4 flex flex-col gap-5">
              {/* Author card */}
              <AuthorCard author={article.author} themeColor={themeColor} />

              {/* Side image */}
              {heroImage && layout.imagePosition === 'right' && layout.heroSize !== 'large' && (
                <div className="rounded-xl overflow-hidden">
                  <img src={heroImage.src} alt={heroImage.alt} className="w-full object-cover" style={{ aspectRatio: '4/3' }} />
                  {heroImage.caption && <p className="text-xs text-gray-400 mt-2 italic px-1">{heroImage.caption}</p>}
                </div>
              )}

              {/* Additional images */}
              {article.images.filter((img) => img.placement !== 'hero').slice(0, 2).map((img) => (
                <div key={img.id} className="rounded-xl overflow-hidden">
                  <img src={img.src} alt={img.alt} className="w-full object-cover" style={{ aspectRatio: '4/3' }} />
                  {img.caption && <p className="text-xs text-gray-400 mt-1.5 italic px-1">{img.caption}</p>}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Author footer for single column */}
        {layout.columns === 1 && (
          <div className="mt-8 pt-6 border-t border-gray-100">
            <AuthorCard author={article.author} themeColor={themeColor} horizontal />
          </div>
        )}

        {/* Page number */}
        {pageNumber && (
          <div className="absolute bottom-6 right-10 text-xs text-gray-300 font-medium">{pageNumber}</div>
        )}
      </div>
    </div>
  );
}

function AuthorCard({ author, themeColor, horizontal }: {
  author: Article['author'];
  themeColor: string;
  horizontal?: boolean;
}) {
  return (
    <div className={`${horizontal ? 'flex items-center gap-4' : 'p-4 rounded-xl bg-[#f8faff] border border-[#e2e8f0]'}`}>
      <div className={`shrink-0 ${horizontal ? 'w-14 h-14' : 'w-12 h-12 mb-3'} rounded-full overflow-hidden`}
        style={{ background: `linear-gradient(135deg, ${themeColor}, #00c6ff)` }}>
        {author.photo ? (
          <img src={author.photo} alt={author.name} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-white font-bold text-lg">
            {author.name.charAt(0)}
          </div>
        )}
      </div>
      <div>
        <div className="font-semibold text-[#0a0f1e] text-sm">{author.name}</div>
        <div className="text-xs text-gray-500 mt-0.5">{author.designation}</div>
        {author.company && <div className="text-xs text-gray-400">{author.company}</div>}
        {author.linkedinUrl && !horizontal && (
          <a href={author.linkedinUrl} className="text-xs mt-2 inline-flex items-center gap-1" style={{ color: themeColor }}>
            <svg viewBox="0 0 24 24" fill="currentColor" className="w-3.5 h-3.5">
              <path d="M19 0H5C2.24 0 0 2.24 0 5v14c0 2.76 2.24 5 5 5h14c2.76 0 5-2.24 5-5V5c0-2.76-2.24-5-5-5zM8 19H5V8h3v11zM6.5 6.73c-.97 0-1.75-.79-1.75-1.75S5.53 3.23 6.5 3.23s1.75.79 1.75 1.75S7.47 6.73 6.5 6.73zM20 19h-3v-5.6c0-3.37-4-3.12-4 0V19h-3V8h3v1.77c1.4-2.58 7-2.77 7 2.47V19z" />
            </svg>
            LinkedIn
          </a>
        )}
      </div>
    </div>
  );
}
