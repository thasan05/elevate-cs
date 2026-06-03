'use client';

import { useMagazineStore } from '@/store/magazineStore';
import { TemplateId } from '@/types/magazine';
import { Input } from '@/components/ui/Input';

const TEMPLATES: Array<{ id: TemplateId; label: string; description: string; preview: string }> = [
  { id: 'corporate-editorial', label: 'Corporate Editorial', description: 'Professional, clean, authoritative', preview: '#0a0f1e' },
  { id: 'modern-tech', label: 'Modern Tech', description: 'Sleek, minimal, tech-forward', preview: '#0077b5' },
  { id: 'event-recap', label: 'Event Recap', description: 'Photo-centric, vibrant, energetic', preview: '#7c3aed' },
  { id: 'interview-spotlight', label: 'Interview Spotlight', description: 'Quote-focused, conversational', preview: '#059669' },
  { id: 'community-highlights', label: 'Community Highlights', description: 'Warm, inclusive, community feel', preview: '#d97706' },
  { id: 'member-stories', label: 'Member Stories', description: 'Personal, narrative-driven', preview: '#dc2626' },
  { id: 'monthly-newsletter', label: 'Monthly Newsletter', description: 'Digest-style, information-dense', preview: '#0891b2' },
  { id: 'achievement-showcase', label: 'Achievement Showcase', description: 'Awards, milestones, recognition', preview: '#ca8a04' },
];

const HEADING_FONTS = [
  { value: 'editorial', label: 'Editorial (Georgia)' },
  { value: 'display', label: 'Display (Inter)' },
  { value: 'modern', label: 'Modern (System)' },
] as const;

const SPACING_OPTIONS = [
  { value: 'compact', label: 'Compact' },
  { value: 'normal', label: 'Normal' },
  { value: 'spacious', label: 'Spacious' },
] as const;

export default function ThemePanel() {
  const { magazine, updateTheme, setTemplate } = useMagazineStore();
  const { theme } = magazine;

  return (
    <div className="overflow-y-auto pb-6">
      {/* Templates */}
      <div className="p-4 border-b border-gray-100">
        <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Template</h3>
        <div className="space-y-1.5">
          {TEMPLATES.map((tmpl) => (
            <button
              key={tmpl.id}
              onClick={() => setTemplate(tmpl.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left transition-all ${
                magazine.template === tmpl.id
                  ? 'bg-[#0077b5]/10 border border-[#0077b5]/30'
                  : 'hover:bg-gray-50 border border-transparent'
              }`}
            >
              <div
                className="w-5 h-5 rounded-full shrink-0"
                style={{ background: tmpl.preview }}
              />
              <div>
                <div className={`text-sm font-medium ${magazine.template === tmpl.id ? 'text-[#0077b5]' : 'text-[#0a0f1e]'}`}>
                  {tmpl.label}
                </div>
                <div className="text-xs text-gray-400">{tmpl.description}</div>
              </div>
              {magazine.template === tmpl.id && (
                <div className="ml-auto w-4 h-4 rounded-full bg-[#0077b5] flex items-center justify-center">
                  <svg viewBox="0 0 12 12" fill="white" className="w-2.5 h-2.5">
                    <path d="M10 3L5 8.5 2 5.5" stroke="white" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Colors */}
      <div className="p-4 border-b border-gray-100">
        <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Brand Colors</h3>
        <div className="space-y-3">
          <ColorPicker
            label="Primary Color"
            value={theme.primaryColor}
            onChange={(v) => updateTheme({ primaryColor: v })}
          />
          <ColorPicker
            label="Accent Color"
            value={theme.accentColor}
            onChange={(v) => updateTheme({ accentColor: v })}
          />
          <ColorPicker
            label="Text Color"
            value={theme.textColor}
            onChange={(v) => updateTheme({ textColor: v })}
          />
          <ColorPicker
            label="Background"
            value={theme.backgroundColor}
            onChange={(v) => updateTheme({ backgroundColor: v })}
          />
        </div>
      </div>

      {/* Typography */}
      <div className="p-4 border-b border-gray-100">
        <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Typography</h3>
        <div className="space-y-3">
          <div>
            <label className="text-sm font-medium text-gray-700 mb-1.5 block">Heading Font</label>
            <select
              value={theme.headingFont}
              onChange={(e) => updateTheme({ headingFont: e.target.value as typeof theme.headingFont })}
              className="w-full h-9 rounded-lg border border-[#e2e8f0] bg-white px-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#0077b5]"
            >
              {HEADING_FONTS.map((f) => <option key={f.value} value={f.value}>{f.label}</option>)}
            </select>
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700 mb-1.5 block">Spacing</label>
            <div className="flex gap-1.5">
              {SPACING_OPTIONS.map((s) => (
                <button
                  key={s.value}
                  onClick={() => updateTheme({ spacing: s.value })}
                  className={`flex-1 py-1.5 text-xs font-medium rounded-lg transition-colors ${
                    theme.spacing === s.value
                      ? 'bg-[#0077b5] text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ColorPicker({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div>
      <label className="text-sm font-medium text-gray-700 mb-1.5 block">{label}</label>
      <div className="flex items-center gap-2">
        <input
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-9 h-9 rounded-lg cursor-pointer border border-gray-200 p-0.5"
        />
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="flex-1 h-9 rounded-lg border border-[#e2e8f0] bg-white px-3 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#0077b5]"
        />
      </div>
    </div>
  );
}
