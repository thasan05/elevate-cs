'use client';

import { motion } from 'framer-motion';

interface TocItem { title: string; page: number; subtitle?: string; }

interface TableOfContentsProps {
  title: string;
  items: TocItem[];
  themeColor?: string;
  edition?: string;
}

export default function TableOfContents({ title, items, themeColor = '#0077b5', edition }: TableOfContentsProps) {
  return (
    <div className="relative w-full h-full overflow-hidden bg-[#0a0f1e]" data-magazine-page="toc">
      {/* Decorative */}
      <div className="absolute right-0 top-0 w-64 h-full opacity-10"
        style={{ background: `linear-gradient(180deg, ${themeColor} 0%, transparent 100%)` }} />
      <div className="absolute top-0 left-0 right-0 h-1"
        style={{ background: `linear-gradient(90deg, ${themeColor}, #00c6ff)` }} />

      <div className="relative h-full flex flex-col p-10">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="mb-10"
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="h-0.5 w-8" style={{ background: themeColor }} />
            <span className="text-[#00c6ff] text-xs uppercase tracking-[0.25em] font-medium">
              {edition || 'Contents'}
            </span>
          </div>
          <h2 className="text-white font-editorial text-4xl">{title}</h2>
        </motion.div>

        {/* Items */}
        <div className="flex-1 flex flex-col gap-3">
          {items.map((item, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -15 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.08 * i }}
              className="flex items-center gap-4 group py-3 border-b border-white/5"
            >
              {/* Number */}
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 transition-all"
                style={{ background: `${themeColor}30`, color: themeColor }}
              >
                {String(i + 1).padStart(2, '0')}
              </div>

              {/* Title + dots */}
              <div className="flex-1 flex items-center gap-2 min-w-0">
                <span className="text-white font-medium text-sm truncate">{item.title}</span>
                <div className="flex-1 border-b border-white/10 border-dashed" />
              </div>

              {/* Page */}
              <div
                className="text-sm font-bold shrink-0"
                style={{ color: themeColor }}
              >
                {item.page}
              </div>
            </motion.div>
          ))}
        </div>

        {/* Footer */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-8 pt-6 border-t border-white/10 flex items-center justify-between"
        >
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded flex items-center justify-center"
              style={{ background: `linear-gradient(135deg, ${themeColor}, #00c6ff)` }}>
              <svg viewBox="0 0 24 24" fill="white" className="w-3.5 h-3.5">
                <path d="M19 0H5C2.24 0 0 2.24 0 5v14c0 2.76 2.24 5 5 5h14c2.76 0 5-2.24 5-5V5c0-2.76-2.24-5-5-5zM8 19H5V8h3v11zM6.5 6.73c-.97 0-1.75-.79-1.75-1.75S5.53 3.23 6.5 3.23s1.75.79 1.75 1.75S7.47 6.73 6.5 6.73zM20 19h-3v-5.6c0-3.37-4-3.12-4 0V19h-3V8h3v1.77c1.4-2.58 7-2.77 7 2.47V19z" />
              </svg>
            </div>
            <span className="text-white/60 text-xs">LCB Magazine</span>
          </div>
          <span className="text-white/30 text-xs">linkedincommunitybangladesh.com</span>
        </motion.div>
      </div>
    </div>
  );
}
