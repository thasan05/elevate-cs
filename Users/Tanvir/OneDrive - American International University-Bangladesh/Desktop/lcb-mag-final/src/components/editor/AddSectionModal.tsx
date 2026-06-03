'use client';

import { useState } from 'react';
import { useMagazineStore } from '@/store/magazineStore';
import { SectionType } from '@/types/magazine';
import { generateId } from '@/lib/magazineDefaults';
import Button from '@/components/ui/Button';
import { X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface AddSectionModalProps {
  open: boolean;
  onClose: () => void;
}

const SECTION_TYPES: Array<{
  type: SectionType;
  label: string;
  description: string;
  icon: string;
  color: string;
}> = [
  { type: 'article', label: 'Article', description: 'Full editorial article with author, body, images, pull quotes', icon: '📝', color: '#0077b5' },
  { type: 'stats', label: 'Stats Block', description: 'Community statistics with large numbers and icons', icon: '📊', color: '#7c3aed' },
  { type: 'contributors', label: 'Contributors', description: 'Team member and contributor showcase grid', icon: '👥', color: '#059669' },
  { type: 'table-of-contents', label: 'Table of Contents', description: 'Elegant page listing with section titles', icon: '📋', color: '#d97706' },
  { type: 'event-gallery', label: 'Event Gallery', description: 'Photo gallery for events and highlights', icon: '🖼️', color: '#dc2626' },
  { type: 'divider', label: 'Divider Page', description: 'Section break page with decorative elements', icon: '➖', color: '#6b7280' },
  { type: 'closing', label: 'Closing Page', description: 'Final page with message and social links', icon: '🎯', color: '#0a0f1e' },
  { type: 'announcement', label: 'Announcement', description: 'Bold announcement or call-to-action page', icon: '📢', color: '#e11d48' },
];

export default function AddSectionModal({ open, onClose }: AddSectionModalProps) {
  const { addSection, magazine } = useMagazineStore();

  const handleAdd = (type: SectionType) => {
    const id = generateId();
    const order = magazine.sections.length;

    let data: Record<string, unknown> = {};
    switch (type) {
      case 'article':
        data = {
          id: generateId(), title: 'New Article', subtitle: '', body: 'Start writing your article here...',
          author: { id: generateId(), name: 'Author Name', designation: 'Designation', company: 'Company', bio: '', linkedinUrl: '' },
          images: [], pullQuotes: [], tags: [], category: 'Feature', readingTime: 3, featured: false, layout: 'editorial-left',
        };
        break;
      case 'stats':
        data = { title: 'Community by the Numbers', stats: [
          { id: generateId(), label: 'Members', value: '0+', icon: '👥' },
          { id: generateId(), label: 'Events', value: '0', icon: '🎯' },
          { id: generateId(), label: 'Partners', value: '0+', icon: '🏢' },
          { id: generateId(), label: 'Cities', value: '0', icon: '🗺️' },
        ]};
        break;
      case 'contributors':
        data = { title: 'Our Contributors', contributors: [] };
        break;
      case 'table-of-contents':
        data = { title: 'In This Edition', items: [{ title: 'Section Title', page: 2 }] };
        break;
      case 'divider':
        data = {};
        break;
      case 'closing':
        data = { message: 'Thank you for reading LCB Magazine.', nextEdition: 'Next Edition Coming Soon', socialLinks: {} };
        break;
      case 'announcement':
        data = { title: 'Announcement Title', subtitle: 'Subtitle or description', body: 'Announcement body text...', cta: '' };
        break;
      default:
        data = { title: 'New Section' };
    }

    addSection({ id, type, order, visible: true, data });
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[85vh] overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-100">
              <div>
                <h2 className="text-lg font-semibold text-[#0a0f1e]">Add Section</h2>
                <p className="text-sm text-gray-500 mt-0.5">Choose a page type to add to your magazine</p>
              </div>
              <button onClick={onClose} className="w-8 h-8 rounded-lg bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors">
                <X size={16} />
              </button>
            </div>

            {/* Grid */}
            <div className="p-6 grid grid-cols-2 gap-3 overflow-y-auto max-h-[60vh]">
              {SECTION_TYPES.map((item) => (
                <button
                  key={item.type}
                  onClick={() => handleAdd(item.type)}
                  className="flex items-start gap-3 p-4 rounded-xl border border-gray-100 hover:border-[#0077b5] hover:bg-blue-50/30 transition-all text-left group"
                >
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center text-xl shrink-0 transition-transform group-hover:scale-110"
                    style={{ background: `${item.color}15` }}
                  >
                    {item.icon}
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-[#0a0f1e] group-hover:text-[#0077b5] transition-colors">
                      {item.label}
                    </div>
                    <div className="text-xs text-gray-400 mt-0.5 leading-snug">{item.description}</div>
                  </div>
                </button>
              ))}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
