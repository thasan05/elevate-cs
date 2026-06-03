'use client';

import { useState } from 'react';
import { useMagazineStore } from '@/store/magazineStore';
import Button from '@/components/ui/Button';
import { motion } from 'framer-motion';
import {
  Eye, EyeOff, Download, Save, ZoomIn, ZoomOut,
  Palette, Layout, Plus, FileText, RotateCcw, Share2
} from 'lucide-react';
import { exportMagazinePdf } from '@/lib/exportPdf';

interface EditorToolbarProps {
  onAddSection: () => void;
  activePanel: 'editor' | 'theme';
  onPanelChange: (panel: 'editor' | 'theme') => void;
}

export default function EditorToolbar({ onAddSection, activePanel, onPanelChange }: EditorToolbarProps) {
  const { magazine, previewMode, setPreviewMode, zoom, setZoom, saveMagazine, isDirty } = useMagazineStore();
  const [exporting, setExporting] = useState(false);

  const handleExport = async () => {
    setExporting(true);
    setPreviewMode(true);
    await new Promise((r) => setTimeout(r, 300));
    try {
      await exportMagazinePdf(
        'magazine-export-root',
        `${magazine.title.replace(/\s+/g, '-').toLowerCase()}-magazine.pdf`
      );
    } catch (e) {
      console.error('Export failed:', e);
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="h-14 bg-white border-b border-[#e2e8f0] flex items-center px-4 gap-3 shrink-0 z-10">
      {/* Logo */}
      <div className="flex items-center gap-2.5 mr-2">
        <div
          className="w-8 h-8 rounded-lg flex items-center justify-center"
          style={{ background: 'linear-gradient(135deg, #0077b5, #00c6ff)' }}
        >
          <svg viewBox="0 0 24 24" fill="white" className="w-4.5 h-4.5">
            <path d="M19 0H5C2.24 0 0 2.24 0 5v14c0 2.76 2.24 5 5 5h14c2.76 0 5-2.24 5-5V5c0-2.76-2.24-5-5-5zM8 19H5V8h3v11zM6.5 6.73c-.97 0-1.75-.79-1.75-1.75S5.53 3.23 6.5 3.23s1.75.79 1.75 1.75S7.47 6.73 6.5 6.73zM20 19h-3v-5.6c0-3.37-4-3.12-4 0V19h-3V8h3v1.77c1.4-2.58 7-2.77 7 2.47V19z" />
          </svg>
        </div>
        <div className="hidden sm:block">
          <div className="text-sm font-bold text-[#0a0f1e] leading-none">LCB</div>
          <div className="text-[10px] text-gray-400 leading-none mt-0.5">Magazine</div>
        </div>
      </div>

      <div className="h-6 w-px bg-gray-100 mx-1" />

      {/* Magazine title + dirty indicator */}
      <div className="flex items-center gap-2">
        <span className="text-sm font-medium text-[#0a0f1e] max-w-[180px] truncate">
          {magazine.title}
        </span>
        {isDirty && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-2 h-2 rounded-full bg-amber-400"
            title="Unsaved changes"
          />
        )}
      </div>

      <div className="h-6 w-px bg-gray-100 mx-1" />

      {/* Panel toggles */}
      <div className="flex bg-gray-100 rounded-lg p-0.5 gap-0.5">
        <button
          onClick={() => onPanelChange('editor')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
            activePanel === 'editor'
              ? 'bg-white text-[#0a0f1e] shadow-sm'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          <Layout size={13} /> Editor
        </button>
        <button
          onClick={() => onPanelChange('theme')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
            activePanel === 'theme'
              ? 'bg-white text-[#0a0f1e] shadow-sm'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          <Palette size={13} /> Theme
        </button>
      </div>

      {/* Add section */}
      <Button size="sm" variant="outline" onClick={onAddSection}>
        <Plus size={14} /> Add Page
      </Button>

      <div className="flex-1" />

      {/* Zoom controls */}
      <div className="hidden md:flex items-center gap-1 bg-gray-100 rounded-lg px-2 py-1">
        <button
          onClick={() => setZoom(Math.max(0.3, zoom - 0.1))}
          className="w-6 h-6 flex items-center justify-center text-gray-500 hover:text-gray-700 transition-colors"
        >
          <ZoomOut size={13} />
        </button>
        <span className="text-xs font-medium text-gray-600 w-12 text-center">
          {Math.round(zoom * 100)}%
        </span>
        <button
          onClick={() => setZoom(Math.min(1.2, zoom + 0.1))}
          className="w-6 h-6 flex items-center justify-center text-gray-500 hover:text-gray-700 transition-colors"
        >
          <ZoomIn size={13} />
        </button>
      </div>

      {/* Preview toggle */}
      <button
        onClick={() => setPreviewMode(!previewMode)}
        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
          previewMode
            ? 'bg-[#0077b5] text-white'
            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
        }`}
      >
        {previewMode ? <EyeOff size={13} /> : <Eye size={13} />}
        {previewMode ? 'Edit' : 'Preview'}
      </button>

      {/* Save */}
      <Button
        size="sm"
        variant="ghost"
        onClick={saveMagazine}
        className="hidden sm:flex"
      >
        <Save size={14} /> Save
      </Button>

      {/* Export PDF */}
      <Button
        size="sm"
        variant="primary"
        onClick={handleExport}
        loading={exporting}
      >
        <Download size={14} />
        {exporting ? 'Exporting...' : 'Export PDF'}
      </Button>
    </div>
  );
}
