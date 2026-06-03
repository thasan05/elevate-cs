'use client';

import { motion } from 'framer-motion';

interface ClosingPageProps {
  message: string;
  nextEdition?: string;
  socialLinks?: { linkedin?: string; website?: string; };
  themeColor?: string;
}

export default function ClosingPage({ message, nextEdition, socialLinks, themeColor = '#0077b5' }: ClosingPageProps) {
  return (
    <div
      className="relative w-full h-full flex flex-col items-center justify-center overflow-hidden"
      data-magazine-page="closing"
      style={{ background: 'linear-gradient(160deg, #0a0f1e 0%, #0d1b2a 50%, #0f3460 100%)' }}
    >
      {/* Decorative circles */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="w-[600px] h-[600px] rounded-full opacity-5"
          style={{ background: `radial-gradient(circle, ${themeColor}, transparent 70%)` }} />
      </div>

      <div className="absolute top-0 left-0 right-0 h-1"
        style={{ background: `linear-gradient(90deg, ${themeColor}, #00c6ff)` }} />

      <div className="relative text-center px-16 max-w-2xl">
        {/* Logo */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-16 h-16 rounded-xl mx-auto mb-8 flex items-center justify-center"
          style={{ background: `linear-gradient(135deg, ${themeColor}, #00c6ff)` }}
        >
          <svg viewBox="0 0 24 24" fill="white" className="w-9 h-9">
            <path d="M19 0H5C2.24 0 0 2.24 0 5v14c0 2.76 2.24 5 5 5h14c2.76 0 5-2.24 5-5V5c0-2.76-2.24-5-5-5zM8 19H5V8h3v11zM6.5 6.73c-.97 0-1.75-.79-1.75-1.75S5.53 3.23 6.5 3.23s1.75.79 1.75 1.75S7.47 6.73 6.5 6.73zM20 19h-3v-5.6c0-3.37-4-3.12-4 0V19h-3V8h3v1.77c1.4-2.58 7-2.77 7 2.47V19z" />
          </svg>
        </motion.div>

        {/* Message */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="text-white/80 text-xl font-light leading-relaxed font-editorial italic mb-8"
        >
          "{message}"
        </motion.p>

        <motion.div
          initial={{ opacity: 0, scaleX: 0 }}
          animate={{ opacity: 1, scaleX: 1 }}
          transition={{ delay: 0.4 }}
          className="h-px w-24 mx-auto mb-6"
          style={{ background: `linear-gradient(90deg, transparent, ${themeColor}, transparent)` }}
        />

        {nextEdition && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="text-white/50 text-sm uppercase tracking-[0.2em] mb-8"
          >
            {nextEdition}
          </motion.p>
        )}

        {/* Social links */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="flex items-center justify-center gap-6 flex-wrap"
        >
          {socialLinks?.linkedin && (
            <a href={socialLinks.linkedin} className="flex items-center gap-2 text-white/50 hover:text-white transition-colors text-sm">
              <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
                <path d="M19 0H5C2.24 0 0 2.24 0 5v14c0 2.76 2.24 5 5 5h14c2.76 0 5-2.24 5-5V5c0-2.76-2.24-5-5-5zM8 19H5V8h3v11zM6.5 6.73c-.97 0-1.75-.79-1.75-1.75S5.53 3.23 6.5 3.23s1.75.79 1.75 1.75S7.47 6.73 6.5 6.73zM20 19h-3v-5.6c0-3.37-4-3.12-4 0V19h-3V8h3v1.77c1.4-2.58 7-2.77 7 2.47V19z" />
              </svg>
              LinkedIn
            </a>
          )}
          {socialLinks?.website && (
            <a href={socialLinks.website} className="text-white/50 hover:text-white transition-colors text-sm">
              {socialLinks.website.replace('https://', '')}
            </a>
          )}
        </motion.div>
      </div>

      <div className="absolute bottom-0 left-0 right-0 h-1"
        style={{ background: `linear-gradient(90deg, #00c6ff, ${themeColor})` }} />
    </div>
  );
}
