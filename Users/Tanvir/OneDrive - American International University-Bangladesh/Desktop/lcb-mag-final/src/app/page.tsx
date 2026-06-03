'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { useMagazineStore } from '@/store/magazineStore';
import Button from '@/components/ui/Button';
import { Plus, Trash2, Edit3, BookOpen, Sparkles, ArrowRight } from 'lucide-react';

export default function HomePage() {
  const { magazines, createMagazine, deleteMagazine, loadMagazine } = useMagazineStore();
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  const handleCreate = () => {
    createMagazine();
    window.location.href = '/editor';
  };

  const handleOpen = (id: string) => {
    loadMagazine(id);
    window.location.href = '/editor';
  };

  return (
    <div className="min-h-screen bg-[#0a0f1e] text-white">
      {/* Hero */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute inset-0 opacity-30"
            style={{ background: 'radial-gradient(ellipse at 20% 50%, #0077b5 0%, transparent 60%), radial-gradient(ellipse at 80% 20%, #00c6ff 0%, transparent 50%)' }} />
          <div className="absolute inset-0 opacity-[0.03]" style={{
            backgroundImage: 'linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)',
            backgroundSize: '40px 40px',
          }} />
        </div>

        {/* Nav */}
        <nav className="relative flex items-center justify-between px-8 py-5 max-w-7xl mx-auto">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, #0077b5, #00c6ff)' }}>
              <svg viewBox="0 0 24 24" fill="white" className="w-5 h-5">
                <path d="M19 0H5C2.24 0 0 2.24 0 5v14c0 2.76 2.24 5 5 5h14c2.76 0 5-2.24 5-5V5c0-2.76-2.24-5-5-5zM8 19H5V8h3v11zM6.5 6.73c-.97 0-1.75-.79-1.75-1.75S5.53 3.23 6.5 3.23s1.75.79 1.75 1.75S7.47 6.73 6.5 6.73zM20 19h-3v-5.6c0-3.37-4-3.12-4 0V19h-3V8h3v1.77c1.4-2.58 7-2.77 7 2.47V19z" />
              </svg>
            </div>
            <div>
              <div className="font-bold text-sm tracking-wide">LinkedIn Community Bangladesh</div>
              <div className="text-[10px] text-[#00c6ff] tracking-[0.2em] uppercase font-medium">Magazine Platform</div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <a href="https://linkedincommunitybangladesh.com" target="_blank" rel="noopener noreferrer"
              className="text-white/50 hover:text-white text-sm transition-colors hidden sm:block">
              lcb.com
            </a>
            <Button variant="primary" size="sm" onClick={handleCreate}>
              <Plus size={14} /> New Magazine
            </Button>
          </div>
        </nav>

        {/* Hero content */}
        <div className="relative max-w-7xl mx-auto px-8 pt-16 pb-28 flex flex-col lg:flex-row items-center gap-16">
          <div className="flex-1 max-w-xl">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-2 mb-6">
              <div className="h-px w-8 bg-[#0077b5]" />
              <span className="text-[#00c6ff] text-xs uppercase tracking-[0.25em] font-medium">Editorial Platform</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
              className="text-5xl lg:text-6xl font-editorial leading-tight mb-6"
            >
              Create Stunning{' '}
              <span style={{ background: 'linear-gradient(135deg, #0077b5, #00c6ff)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
                Digital Magazines
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
              className="text-white/60 text-lg leading-relaxed mb-8"
            >
              Professional editorial magazine builder for LinkedIn Community Bangladesh.
              Auto-layout engine, PDF export, beautiful templates — all in one platform.
            </motion.p>

            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="flex items-center gap-3">
              <Button size="lg" onClick={handleCreate} className="group">
                <Sparkles size={18} />
                Create Magazine
                <ArrowRight size={16} className="ml-1 group-hover:translate-x-0.5 transition-transform" />
              </Button>
            </motion.div>

            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }} className="flex flex-wrap gap-2 mt-8">
              {['Smart Auto-Layout', 'PDF Export', 'Drag & Drop', '8 Templates', 'Live Preview', 'Dark Cover Pages'].map((f) => (
                <span key={f} className="px-3 py-1 rounded-full text-xs font-medium bg-white/5 border border-white/10 text-white/60">{f}</span>
              ))}
            </motion.div>
          </div>

          {/* Mock magazine */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, rotate: -2 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            transition={{ delay: 0.3, duration: 0.6 }}
            className="flex-1 flex items-center justify-center"
          >
            <MagazineMockup />
          </motion.div>
        </div>
      </div>

      {/* Features */}
      <div className="bg-white/[0.02] border-t border-white/5 py-20">
        <div className="max-w-7xl mx-auto px-8">
          <div className="text-center mb-12">
            <div className="flex items-center justify-center gap-3 mb-3">
              <div className="h-px w-12 bg-[#0077b5]" />
              <span className="text-[#00c6ff] text-xs uppercase tracking-[0.25em]">Features</span>
              <div className="h-px w-12 bg-[#0077b5]" />
            </div>
            <h2 className="text-3xl font-editorial text-white">Everything You Need</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map((feat, i) => (
              <motion.div
                key={feat.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.05 * i }}
                className="p-6 rounded-2xl border border-white/5 bg-white/[0.03] hover:bg-white/[0.06] transition-colors"
              >
                <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl mb-4" style={{ background: `${feat.color}20` }}>
                  {feat.icon}
                </div>
                <h3 className="font-semibold text-white mb-2">{feat.title}</h3>
                <p className="text-sm text-white/50 leading-relaxed">{feat.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* Saved magazines */}
      {magazines.length > 0 && (
        <div className="py-16 max-w-7xl mx-auto px-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl font-editorial text-white">Your Magazines</h2>
              <p className="text-white/40 text-sm mt-1">{magazines.length} saved</p>
            </div>
            <Button variant="outline" size="sm" onClick={handleCreate} className="border-white/20 text-white hover:bg-white/10">
              <Plus size={14} /> New
            </Button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {magazines.map((mag) => (
              <motion.div
                key={mag.id}
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                className="group rounded-2xl border border-white/10 bg-white/[0.03] hover:bg-white/[0.07] transition-all cursor-pointer overflow-hidden"
                onClick={() => handleOpen(mag.id)}
              >
                <div className="h-40 flex items-center justify-center relative overflow-hidden"
                  style={{ background: 'linear-gradient(160deg, #0a0f1e, #0077b5)' }}>
                  <div className="absolute inset-0 opacity-20" style={{ background: 'radial-gradient(circle at 70% 30%, #00c6ff, transparent 60%)' }} />
                  <div className="relative text-center px-4">
                    <div className="text-white font-editorial text-lg leading-tight">{mag.title}</div>
                    <div className="text-white/50 text-xs mt-1">{mag.template.replace(/-/g, ' ')}</div>
                  </div>
                </div>
                <div className="p-4">
                  <h3 className="font-medium text-white text-sm truncate">{mag.title}</h3>
                  <p className="text-xs text-white/40 mt-0.5">{mag.sections.length} pages • {new Date(mag.updatedAt).toLocaleDateString()}</p>
                  <div className="flex gap-2 mt-3">
                    <button
                      onClick={() => handleOpen(mag.id)}
                      className="flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-medium text-white bg-[#0077b5] hover:bg-[#006097] transition-colors"
                    >
                      <Edit3 size={12} /> Open
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); setConfirmDelete(mag.id); }}
                      className="w-8 h-8 flex items-center justify-center rounded-lg text-white/30 hover:text-red-400 hover:bg-red-400/10 transition-colors"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {magazines.length === 0 && (
        <div className="py-20 text-center max-w-lg mx-auto px-8">
          <div className="w-16 h-16 rounded-2xl mx-auto mb-6 flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg, #0077b5, #00c6ff)' }}>
            <BookOpen size={28} />
          </div>
          <h2 className="text-2xl font-editorial text-white mb-3">Start Your First Magazine</h2>
          <p className="text-white/50 mb-6">Create beautiful editorial magazines for LinkedIn Community Bangladesh in minutes.</p>
          <Button size="lg" onClick={handleCreate}><Sparkles size={18} /> Create Your Magazine</Button>
        </div>
      )}

      <div className="border-t border-white/5 py-8 text-center">
        <p className="text-white/30 text-sm">
          LinkedIn Community Bangladesh Magazine Platform •{' '}
          <a href="https://linkedincommunitybangladesh.com" className="hover:text-white/60 transition-colors">
            linkedincommunitybangladesh.com
          </a>
        </p>
      </div>

      {confirmDelete && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#0d1b2a] border border-white/10 rounded-2xl p-6 max-w-sm w-full">
            <h3 className="text-white font-semibold mb-2">Delete Magazine?</h3>
            <p className="text-white/50 text-sm mb-6">This action cannot be undone.</p>
            <div className="flex gap-3">
              <Button variant="ghost" size="sm" onClick={() => setConfirmDelete(null)} className="flex-1 text-white hover:bg-white/10">Cancel</Button>
              <Button variant="danger" size="sm" onClick={() => { deleteMagazine(confirmDelete); setConfirmDelete(null); }} className="flex-1">Delete</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function MagazineMockup() {
  return (
    <div className="relative w-72 h-96 rounded-2xl overflow-hidden shadow-2xl"
      style={{
        background: 'linear-gradient(160deg, #0a0f1e 0%, #0d1b2a 40%, #0077b5 100%)',
        boxShadow: '0 30px 80px rgba(0,0,0,0.5), 0 0 60px rgba(0,119,181,0.2)',
      }}>
      <div className="absolute inset-0 opacity-[0.03]" style={{
        backgroundImage: 'linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)',
        backgroundSize: '30px 30px',
      }} />
      <div className="absolute top-0 left-0 right-0 h-1" style={{ background: 'linear-gradient(90deg, #0077b5, #00c6ff)' }} />
      <div className="absolute top-0 right-0 w-40 h-40 opacity-20"
        style={{ background: 'radial-gradient(circle, #00c6ff, transparent 70%)' }} />
      <div className="relative p-7 h-full flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-2 mb-5">
            <div className="w-7 h-7 rounded-lg flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, #0077b5, #00c6ff)' }}>
              <svg viewBox="0 0 24 24" fill="white" className="w-4 h-4">
                <path d="M19 0H5C2.24 0 0 2.24 0 5v14c0 2.76 2.24 5 5 5h14c2.76 0 5-2.24 5-5V5c0-2.76-2.24-5-5-5zM8 19H5V8h3v11zM6.5 6.73c-.97 0-1.75-.79-1.75-1.75S5.53 3.23 6.5 3.23s1.75.79 1.75 1.75S7.47 6.73 6.5 6.73zM20 19h-3v-5.6c0-3.37-4-3.12-4 0V19h-3V8h3v1.77c1.4-2.58 7-2.77 7 2.47V19z" />
              </svg>
            </div>
            <div>
              <div className="text-white text-[10px] font-bold uppercase tracking-wider leading-none">LinkedIn Community</div>
              <div className="text-[#00c6ff] text-[8px] tracking-widest uppercase">Bangladesh</div>
            </div>
          </div>
          <div className="text-[#00c6ff] text-[9px] uppercase tracking-[0.2em] mb-2 flex items-center gap-2">
            <div className="h-px w-6 bg-[#0077b5]" />
            Connecting Professionals
          </div>
          <h2 className="text-white font-editorial text-2xl leading-tight mb-2">Building Bangladesh&apos;s Professional Future</h2>
          <div className="h-0.5 w-10 mt-3" style={{ background: 'linear-gradient(90deg, #0077b5, #00c6ff)' }} />
        </div>
        <div>
          <div className="grid grid-cols-2 gap-2 mb-4">
            {[['10K+', 'Members'], ['48', 'Events'], ['120+', 'Partners'], ['8', 'Cities']].map(([v, l]) => (
              <div key={l} className="text-center p-2 rounded-lg" style={{ background: 'rgba(255,255,255,0.05)' }}>
                <div className="text-white font-bold text-sm">{v}</div>
                <div className="text-white/40 text-[9px] uppercase tracking-wide">{l}</div>
              </div>
            ))}
          </div>
          <div className="text-white font-bold text-base font-editorial">LCB <span className="font-light">Magazine</span></div>
          <div className="text-white/30 text-[9px] mt-0.5">Vol. 1, Issue 1 • 2025</div>
        </div>
      </div>
      <div className="absolute bottom-0 left-0 right-0 h-0.5" style={{ background: 'linear-gradient(90deg, #00c6ff, #0077b5)' }} />
    </div>
  );
}

const FEATURES = [
  { icon: '🎨', title: 'Smart Auto-Layout Engine', description: 'Intelligently arranges content based on article type, image count, and quote density.', color: '#0077b5' },
  { icon: '📄', title: 'PDF Export', description: 'High-quality A4 PDF export with perfect typography and layout preservation.', color: '#7c3aed' },
  { icon: '↕️', title: 'Drag & Drop Reorder', description: 'Visually rearrange pages by dragging. Real-time preview updates instantly.', color: '#059669' },
  { icon: '🎭', title: '8 Editorial Templates', description: 'Corporate, tech, event, interview, and more — switch templates instantly.', color: '#d97706' },
  { icon: '✍️', title: 'Rich Content Editor', description: 'Edit articles, pull quotes, author bios, and statistics with a clean sidebar UI.', color: '#dc2626' },
  { icon: '🌙', title: 'Premium Dark Covers', description: 'LinkedIn-inspired navy and blue gradient cover pages with elegant typography.', color: '#0891b2' },
];
