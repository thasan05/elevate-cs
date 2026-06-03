'use client';

import { Stat } from '@/types/magazine';
import { motion } from 'framer-motion';

interface StatsPageProps {
  title: string;
  stats: Stat[];
  themeColor?: string;
}

export default function StatsPage({ title, stats, themeColor = '#0077b5' }: StatsPageProps) {
  return (
    <div
      className="relative w-full h-full overflow-hidden"
      data-magazine-page="stats"
      style={{ background: 'linear-gradient(160deg, #0a0f1e 0%, #0d1b2a 60%, #0f3460 100%)' }}
    >
      {/* Decorative background */}
      <div className="absolute inset-0 opacity-5"
        style={{
          backgroundImage: 'radial-gradient(circle at 20% 20%, #00c6ff 0%, transparent 50%), radial-gradient(circle at 80% 80%, #0077b5 0%, transparent 50%)',
        }}
      />
      <div className="absolute top-0 left-0 right-0 h-1"
        style={{ background: `linear-gradient(90deg, ${themeColor}, #00c6ff)` }} />

      <div className="relative h-full flex flex-col justify-center items-center p-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <div className="flex items-center justify-center gap-3 mb-3">
            <div className="h-px w-12" style={{ background: themeColor }} />
            <span className="text-[#00c6ff] text-sm uppercase tracking-[0.2em] font-medium">Community</span>
            <div className="h-px w-12" style={{ background: themeColor }} />
          </div>
          <h2 className="text-white font-editorial text-4xl md:text-5xl">{title}</h2>
        </motion.div>

        <div className="grid grid-cols-2 gap-6 w-full max-w-2xl">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.id}
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ delay: 0.1 * i, duration: 0.5 }}
              className="relative rounded-2xl p-6 text-center overflow-hidden"
              style={{
                background: 'rgba(255,255,255,0.05)',
                border: '1px solid rgba(255,255,255,0.1)',
                backdropFilter: 'blur(10px)',
              }}
            >
              <div className="absolute inset-0 opacity-5"
                style={{ background: `radial-gradient(circle at 50% 0%, ${themeColor}, transparent 70%)` }} />

              {stat.icon && (
                <div className="text-3xl mb-3">{stat.icon}</div>
              )}
              <div
                className="text-5xl font-bold mb-2 leading-none"
                style={{
                  background: `linear-gradient(135deg, #ffffff, ${themeColor === '#0077b5' ? '#00c6ff' : themeColor})`,
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                }}
              >
                {stat.value}
              </div>
              <div className="text-white/60 text-sm font-medium tracking-wide uppercase">
                {stat.label}
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      <div className="absolute bottom-0 left-0 right-0 h-1"
        style={{ background: `linear-gradient(90deg, #00c6ff, ${themeColor})` }} />
    </div>
  );
}
