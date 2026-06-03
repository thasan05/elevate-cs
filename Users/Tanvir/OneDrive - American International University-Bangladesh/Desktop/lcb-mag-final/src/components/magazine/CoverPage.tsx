'use client';

import { CoverConfig } from '@/types/magazine';
import { motion } from 'framer-motion';

interface CoverPageProps {
  config: CoverConfig;
  isPreview?: boolean;
}

export default function CoverPage({ config, isPreview = false }: CoverPageProps) {
  const scale = isPreview ? 'scale-100' : '';

  return (
    <div
      className={`relative w-full h-full overflow-hidden ${scale}`}
      style={{ background: 'linear-gradient(160deg, #0a0f1e 0%, #0d1b2a 40%, #0f3460 70%, #0077b5 100%)' }}
      data-magazine-page="cover"
    >
      {/* Cover image */}
      {config.coverImage && (
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: `url(${config.coverImage})`,
            opacity: 1 - (config.overlayOpacity ?? 0.6),
          }}
        />
      )}

      {/* Gradient overlay */}
      <div
        className="absolute inset-0"
        style={{
          background: `linear-gradient(160deg, rgba(10,15,30,${config.overlayOpacity ?? 0.85}) 0%, rgba(13,27,42,${(config.overlayOpacity ?? 0.85) * 0.9}) 50%, rgba(0,119,181,${(config.overlayOpacity ?? 0.85) * 0.6}) 100%)`,
        }}
      />

      {/* Decorative grid lines */}
      <div className="absolute inset-0 opacity-[0.04]" style={{
        backgroundImage: 'linear-gradient(0deg, transparent 24%, rgba(255,255,255,0.8) 25%, rgba(255,255,255,0.8) 26%, transparent 27%, transparent 74%, rgba(255,255,255,0.8) 75%, rgba(255,255,255,0.8) 76%, transparent 77%), linear-gradient(90deg, transparent 24%, rgba(255,255,255,0.8) 25%, rgba(255,255,255,0.8) 26%, transparent 27%, transparent 74%, rgba(255,255,255,0.8) 75%, rgba(255,255,255,0.8) 76%, transparent 77%)',
        backgroundSize: '60px 60px',
      }} />

      {/* Decorative circles */}
      <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full opacity-10"
        style={{ background: 'radial-gradient(circle, #00c6ff 0%, transparent 70%)' }} />
      <div className="absolute -bottom-32 -left-32 w-[500px] h-[500px] rounded-full opacity-8"
        style={{ background: 'radial-gradient(circle, #0077b5 0%, transparent 70%)' }} />

      {/* Top accent bar */}
      <div className="absolute top-0 left-0 right-0 h-1.5"
        style={{ background: 'linear-gradient(90deg, #0077b5, #00c6ff, #0077b5)' }} />

      {/* Content */}
      <div className="relative h-full flex flex-col justify-between p-10">
        {/* Header: logo + edition */}
        <div className="flex items-start justify-between">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="flex items-center gap-3"
          >
            <div className="w-10 h-10 rounded-lg flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, #0077b5, #00c6ff)' }}>
              <svg viewBox="0 0 24 24" fill="white" className="w-6 h-6">
                <path d="M19 0H5C2.24 0 0 2.24 0 5v14c0 2.76 2.24 5 5 5h14c2.76 0 5-2.24 5-5V5c0-2.76-2.24-5-5-5zM8 19H5V8h3v11zM6.5 6.73c-.97 0-1.75-.79-1.75-1.75S5.53 3.23 6.5 3.23s1.75.79 1.75 1.75S7.47 6.73 6.5 6.73zM20 19h-3v-5.6c0-3.37-4-3.12-4 0V19h-3V8h3v1.77c1.4-2.58 7-2.77 7 2.47V19z" />
              </svg>
            </div>
            <div>
              <div className="text-white font-bold text-sm tracking-wider uppercase">LinkedIn Community</div>
              <div className="text-[#00c6ff] text-xs tracking-[0.2em] uppercase font-medium">Bangladesh</div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-right"
          >
            <div className="text-white/60 text-xs uppercase tracking-widest font-medium">{config.edition}</div>
            <div className="text-white/40 text-xs mt-0.5">{config.date}</div>
          </motion.div>
        </div>

        {/* Center: main title area */}
        <div className="flex-1 flex flex-col justify-center py-8">
          {config.tagline && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="flex items-center gap-3 mb-6"
            >
              <div className="h-px w-12 bg-gradient-to-r from-transparent to-[#00c6ff]" />
              <span className="text-[#00c6ff] text-sm font-medium tracking-[0.2em] uppercase">{config.tagline}</span>
            </motion.div>
          )}

          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.4 }}
            className="font-editorial text-white leading-none mb-4"
            style={{
              fontSize: 'clamp(2.5rem, 6vw, 5rem)',
              textShadow: '0 4px 20px rgba(0,0,0,0.4)',
            }}
          >
            {config.title}
          </motion.h1>

          {config.subtitle && (
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.5 }}
              className="text-white/70 text-lg font-light leading-relaxed max-w-xl"
            >
              {config.subtitle}
            </motion.p>
          )}

          <motion.div
            initial={{ opacity: 0, scaleX: 0 }}
            animate={{ opacity: 1, scaleX: 1 }}
            transition={{ duration: 0.8, delay: 0.6 }}
            className="mt-8 h-0.5 w-24 origin-left"
            style={{ background: 'linear-gradient(90deg, #0077b5, #00c6ff)' }}
          />
        </div>

        {/* Bottom: magazine branding */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.7 }}
          className="flex items-end justify-between"
        >
          <div>
            <div className="text-white font-bold text-2xl tracking-tight" style={{ fontFamily: 'Georgia, serif' }}>
              LCB <span className="font-light">Magazine</span>
            </div>
            <div className="text-white/40 text-xs mt-1 tracking-wider">linkedincommunitybangladesh.com</div>
          </div>

          <div className="text-right">
            <div className="text-white/40 text-xs uppercase tracking-widest">Official Publication</div>
          </div>
        </motion.div>
      </div>

      {/* Bottom accent bar */}
      <div className="absolute bottom-0 left-0 right-0 h-1"
        style={{ background: 'linear-gradient(90deg, #00c6ff, #0077b5, #00c6ff)' }} />
    </div>
  );
}
