'use client';

import { useRef } from 'react';
import { DragDropContext, Droppable, Draggable, DropResult } from '@hello-pangea/dnd';
import { useMagazineStore } from '@/store/magazineStore';
import SectionRenderer from '@/components/magazine/SectionRenderer';
import { cn } from '@/lib/utils';
import { GripVertical, Eye, EyeOff, Trash2, Copy, Plus } from 'lucide-react';

interface MagazineCanvasProps {
  onAddSection?: () => void;
}

export default function MagazineCanvas({ onAddSection }: MagazineCanvasProps) {
  const {
    magazine,
    selectedSectionId,
    previewMode,
    zoom,
    selectSection,
    reorderSections,
    removeSection,
    duplicateSection,
    toggleSectionVisibility,
  } = useMagazineStore();

  const containerRef = useRef<HTMLDivElement>(null);

  const visibleSections = [...magazine.sections].sort((a, b) => a.order - b.order);

  const handleDragEnd = (result: DropResult) => {
    if (!result.destination) return;
    const items = Array.from(visibleSections);
    const [moved] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, moved);
    reorderSections(items.map((s, i) => ({ ...s, order: i })));
  };

  const pageWidth = 794;
  const pageHeight = 1123;

  if (previewMode) {
    return (
      <div className="flex-1 overflow-auto bg-[#f1f5f9] flex flex-col items-center py-8 gap-4">
        <div id="magazine-export-root">
          {visibleSections.filter(s => s.visible).map((section, i) => (
            <div
              key={section.id}
              className="mb-4 shadow-xl rounded-sm overflow-hidden bg-white"
              style={{ width: pageWidth * zoom, height: pageHeight * zoom }}
              data-magazine-page={`page-${i}`}
            >
              <div style={{ transform: `scale(${zoom})`, transformOrigin: 'top left', width: pageWidth, height: pageHeight }}>
                <SectionRenderer
                  section={section}
                  theme={magazine.theme}
                  pageNumber={i + 1}
                  isPreview
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="flex-1 overflow-auto bg-[#1e2433] flex flex-col items-center py-8 gap-2"
    >
      <DragDropContext onDragEnd={handleDragEnd}>
        <Droppable droppableId="magazine-sections">
          {(provided) => (
            <div
              {...provided.droppableProps}
              ref={provided.innerRef}
              className="flex flex-col gap-3 items-center"
            >
              {visibleSections.map((section, i) => (
                <Draggable key={section.id} draggableId={section.id} index={i}>
                  {(drag, snapshot) => (
                    <div
                      ref={drag.innerRef}
                      {...drag.draggableProps}
                      className={cn(
                        'relative group',
                        snapshot.isDragging && 'opacity-90 rotate-1'
                      )}
                      style={drag.draggableProps.style}
                    >
                      {/* Page container */}
                      <div
                        className={cn(
                          'relative overflow-hidden bg-white cursor-pointer transition-all duration-200',
                          selectedSectionId === section.id
                            ? 'ring-2 ring-[#0077b5] ring-offset-2 ring-offset-[#1e2433]'
                            : 'ring-1 ring-white/10 hover:ring-white/30',
                          !section.visible && 'opacity-40'
                        )}
                        style={{
                          width: pageWidth * zoom,
                          height: pageHeight * zoom,
                          boxShadow: selectedSectionId === section.id
                            ? '0 0 30px rgba(0,119,181,0.3)'
                            : '0 4px 20px rgba(0,0,0,0.4)',
                        }}
                        onClick={() => selectSection(section.id)}
                      >
                        {/* Scaled page content */}
                        <div
                          style={{
                            transform: `scale(${zoom})`,
                            transformOrigin: 'top left',
                            width: pageWidth,
                            height: pageHeight,
                          }}
                        >
                          <SectionRenderer
                            section={section}
                            theme={magazine.theme}
                            pageNumber={i + 1}
                          />
                        </div>
                      </div>

                      {/* Controls overlay */}
                      <div className="absolute -right-12 top-1/2 -translate-y-1/2 flex flex-col gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                        {/* Drag handle */}
                        <div
                          {...drag.dragHandleProps}
                          className="w-9 h-9 bg-white/10 hover:bg-white/20 rounded-lg flex items-center justify-center cursor-grab text-white/60 hover:text-white transition-all"
                          title="Drag to reorder"
                        >
                          <GripVertical size={16} />
                        </div>

                        <button
                          onClick={(e) => { e.stopPropagation(); toggleSectionVisibility(section.id); }}
                          className="w-9 h-9 bg-white/10 hover:bg-white/20 rounded-lg flex items-center justify-center text-white/60 hover:text-white transition-all"
                          title={section.visible ? 'Hide' : 'Show'}
                        >
                          {section.visible ? <Eye size={14} /> : <EyeOff size={14} />}
                        </button>

                        <button
                          onClick={(e) => { e.stopPropagation(); duplicateSection(section.id); }}
                          className="w-9 h-9 bg-white/10 hover:bg-white/20 rounded-lg flex items-center justify-center text-white/60 hover:text-white transition-all"
                          title="Duplicate"
                        >
                          <Copy size={14} />
                        </button>

                        <button
                          onClick={(e) => { e.stopPropagation(); removeSection(section.id); }}
                          className="w-9 h-9 bg-red-500/20 hover:bg-red-500/40 rounded-lg flex items-center justify-center text-red-400 hover:text-red-300 transition-all"
                          title="Delete"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>

                      {/* Page number badge */}
                      <div className="absolute -left-8 top-1/2 -translate-y-1/2 text-white/30 text-xs font-mono">
                        {i + 1}
                      </div>
                    </div>
                  )}
                </Draggable>
              ))}
              {provided.placeholder}
            </div>
          )}
        </Droppable>
      </DragDropContext>

      {/* Add section button */}
      <button
        onClick={onAddSection}
        className="mt-4 flex items-center gap-2 px-4 py-2.5 rounded-lg border border-dashed border-white/20 text-white/40 hover:text-white/70 hover:border-white/40 transition-all text-sm"
        style={{ width: pageWidth * zoom }}
      >
        <Plus size={16} />
        Add Section
      </button>
    </div>
  );
}
