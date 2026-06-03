'use client';

import { useState } from 'react';
import { useMagazineStore } from '@/store/magazineStore';
import EditorToolbar from '@/components/editor/EditorToolbar';
import MagazineCanvas from '@/components/editor/MagazineCanvas';
import SectionEditor from '@/components/editor/SectionEditor';
import ThemePanel from '@/components/editor/ThemePanel';
import AddSectionModal from '@/components/editor/AddSectionModal';
import { motion, AnimatePresence } from 'framer-motion';

export default function EditorPage() {
  const [activePanel, setActivePanel] = useState<'editor' | 'theme'>('editor');
  const [addModalOpen, setAddModalOpen] = useState(false);
  const { previewMode } = useMagazineStore();

  return (
    <div className="h-screen flex flex-col overflow-hidden bg-[#f8faff]">
      {/* Toolbar */}
      <EditorToolbar
        onAddSection={() => setAddModalOpen(true)}
        activePanel={activePanel}
        onPanelChange={setActivePanel}
      />

      {/* Main layout */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Panel */}
        <AnimatePresence>
          {!previewMode && (
            <motion.aside
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 300, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="bg-white border-r border-[#e2e8f0] flex flex-col overflow-hidden shrink-0"
              style={{ width: 300 }}
            >
              {activePanel === 'editor' ? (
                <>
                  <div className="px-4 py-3 border-b border-gray-100 shrink-0">
                    <h2 className="text-sm font-semibold text-[#0a0f1e]">Section Editor</h2>
                    <p className="text-xs text-gray-400 mt-0.5">Select a page to edit its content</p>
                  </div>
                  <div className="flex-1 overflow-hidden">
                    <SectionEditor />
                  </div>
                </>
              ) : (
                <>
                  <div className="px-4 py-3 border-b border-gray-100 shrink-0">
                    <h2 className="text-sm font-semibold text-[#0a0f1e]">Theme & Templates</h2>
                    <p className="text-xs text-gray-400 mt-0.5">Customize design and branding</p>
                  </div>
                  <div className="flex-1 overflow-hidden">
                    <ThemePanel />
                  </div>
                </>
              )}
            </motion.aside>
          )}
        </AnimatePresence>

        {/* Canvas */}
        <MagazineCanvas onAddSection={() => setAddModalOpen(true)} />
      </div>

      {/* Add section modal */}
      <AddSectionModal open={addModalOpen} onClose={() => setAddModalOpen(false)} />
    </div>
  );
}
