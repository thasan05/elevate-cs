'use client';

import { Contributor } from '@/types/magazine';
import { motion } from 'framer-motion';

interface ContributorsPageProps {
  title: string;
  contributors: Contributor[];
  themeColor?: string;
}

export default function ContributorsPage({ title, contributors, themeColor = '#0077b5' }: ContributorsPageProps) {
  const placeholder = contributors.length === 0;
  const displayContributors = placeholder
    ? Array.from({ length: 6 }, (_, i) => ({
        id: `placeholder-${i}`,
        role: 'Contributor',
        contribution: 'Content Writing',
        author: {
          id: `a-${i}`,
          name: 'Your Name Here',
          designation: 'Professional Title',
          company: 'Organization',
          bio: '',
          photo: '',
          linkedinUrl: '',
        },
      }))
    : contributors;

  return (
    <div className="relative w-full h-full bg-white overflow-hidden" data-magazine-page="contributors">
      {/* Top accent */}
      <div className="absolute top-0 left-0 right-0 h-1"
        style={{ background: `linear-gradient(90deg, ${themeColor}, #00c6ff)` }} />

      <div className="p-10 h-full flex flex-col">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center gap-3 mb-2">
            <div className="h-0.5 w-8" style={{ background: themeColor }} />
            <span className="text-xs uppercase tracking-[0.2em] font-medium" style={{ color: themeColor }}>Meet the Team</span>
          </div>
          <h2 className="text-3xl font-editorial text-[#0a0f1e]">{title}</h2>
        </motion.div>

        {/* Contributors grid */}
        <div className="grid grid-cols-3 gap-5 flex-1 content-start">
          {displayContributors.map((contributor, i) => (
            <motion.div
              key={contributor.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.06 * i }}
              className={`rounded-xl p-4 border transition-all ${
                placeholder ? 'border-dashed border-gray-200 bg-gray-50/50' : 'border-gray-100 bg-[#f8faff]'
              }`}
            >
              {/* Avatar */}
              <div
                className="w-14 h-14 rounded-full mb-3 overflow-hidden flex items-center justify-center text-white font-bold text-xl"
                style={{
                  background: placeholder
                    ? '#e2e8f0'
                    : `linear-gradient(135deg, ${themeColor}, #00c6ff)`,
                }}
              >
                {!placeholder && contributor.author.photo ? (
                  <img src={contributor.author.photo} alt={contributor.author.name} className="w-full h-full object-cover" />
                ) : (
                  <span className={placeholder ? 'text-gray-300' : ''}>
                    {placeholder ? '?' : contributor.author.name.charAt(0)}
                  </span>
                )}
              </div>

              <div className="font-semibold text-sm text-[#0a0f1e] leading-snug">
                {contributor.author.name}
              </div>
              <div className="text-xs text-gray-500 mt-0.5">{contributor.author.designation}</div>
              <div className="text-xs text-gray-400">{contributor.author.company}</div>

              <div
                className="mt-2 text-xs font-medium px-2 py-0.5 rounded-full inline-block"
                style={{ background: `${themeColor}15`, color: themeColor }}
              >
                {contributor.role}
              </div>

              {contributor.author.linkedinUrl && (
                <a
                  href={contributor.author.linkedinUrl}
                  className="mt-2 flex items-center gap-1 text-xs text-gray-400 hover:text-[#0077b5] transition-colors"
                >
                  <svg viewBox="0 0 24 24" fill="currentColor" className="w-3 h-3">
                    <path d="M19 0H5C2.24 0 0 2.24 0 5v14c0 2.76 2.24 5 5 5h14c2.76 0 5-2.24 5-5V5c0-2.76-2.24-5-5-5zM8 19H5V8h3v11zM6.5 6.73c-.97 0-1.75-.79-1.75-1.75S5.53 3.23 6.5 3.23s1.75.79 1.75 1.75S7.47 6.73 6.5 6.73zM20 19h-3v-5.6c0-3.37-4-3.12-4 0V19h-3V8h3v1.77c1.4-2.58 7-2.77 7 2.47V19z" />
                  </svg>
                  LinkedIn
                </a>
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
