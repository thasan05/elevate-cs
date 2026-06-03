import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Magazine, MagazineSection, ThemeConfig, TemplateId, EditorState } from '@/types/magazine';
import { createDefaultMagazine } from '@/lib/magazineDefaults';

interface MagazineStore extends EditorState {
  // Magazine actions
  setMagazine: (magazine: Magazine) => void;
  updateMagazineField: <K extends keyof Magazine>(key: K, value: Magazine[K]) => void;
  setTemplate: (templateId: TemplateId) => void;
  updateTheme: (theme: Partial<ThemeConfig>) => void;

  // Section actions
  addSection: (section: MagazineSection) => void;
  updateSection: (id: string, data: Partial<MagazineSection>) => void;
  removeSection: (id: string) => void;
  reorderSections: (sections: MagazineSection[]) => void;
  duplicateSection: (id: string) => void;
  toggleSectionVisibility: (id: string) => void;

  // Editor state
  selectSection: (id: string | null) => void;
  setPreviewMode: (preview: boolean) => void;
  setExportMode: (exportMode: boolean) => void;
  setZoom: (zoom: number) => void;
  setActivePage: (page: number) => void;
  markClean: () => void;

  // Magazine management
  magazines: Magazine[];
  saveMagazine: () => void;
  loadMagazine: (id: string) => void;
  createMagazine: () => void;
  deleteMagazine: (id: string) => void;
}

export const useMagazineStore = create<MagazineStore>()(
  persist(
    (set, get) => ({
      magazine: createDefaultMagazine(),
      selectedSectionId: null,
      previewMode: false,
      exportMode: false,
      isDirty: false,
      zoom: 0.8,
      activePage: 0,
      magazines: [],

      setMagazine: (magazine) => set({ magazine, isDirty: false }),

      updateMagazineField: (key, value) =>
        set((state) => ({
          magazine: { ...state.magazine, [key]: value, updatedAt: new Date() },
          isDirty: true,
        })),

      setTemplate: (templateId) =>
        set((state) => ({
          magazine: { ...state.magazine, template: templateId, updatedAt: new Date() },
          isDirty: true,
        })),

      updateTheme: (theme) =>
        set((state) => ({
          magazine: {
            ...state.magazine,
            theme: { ...state.magazine.theme, ...theme },
            updatedAt: new Date(),
          },
          isDirty: true,
        })),

      addSection: (section) =>
        set((state) => ({
          magazine: {
            ...state.magazine,
            sections: [...state.magazine.sections, section],
            updatedAt: new Date(),
          },
          isDirty: true,
        })),

      updateSection: (id, data) =>
        set((state) => ({
          magazine: {
            ...state.magazine,
            sections: state.magazine.sections.map((s) =>
              s.id === id ? { ...s, ...data } : s
            ),
            updatedAt: new Date(),
          },
          isDirty: true,
        })),

      removeSection: (id) =>
        set((state) => ({
          magazine: {
            ...state.magazine,
            sections: state.magazine.sections.filter((s) => s.id !== id),
            updatedAt: new Date(),
          },
          selectedSectionId: state.selectedSectionId === id ? null : state.selectedSectionId,
          isDirty: true,
        })),

      reorderSections: (sections) =>
        set((state) => ({
          magazine: { ...state.magazine, sections, updatedAt: new Date() },
          isDirty: true,
        })),

      duplicateSection: (id) =>
        set((state) => {
          const section = state.magazine.sections.find((s) => s.id === id);
          if (!section) return state;
          const newSection = { ...section, id: `${section.id}-copy-${Date.now()}` };
          const idx = state.magazine.sections.findIndex((s) => s.id === id);
          const sections = [...state.magazine.sections];
          sections.splice(idx + 1, 0, newSection);
          return {
            magazine: { ...state.magazine, sections, updatedAt: new Date() },
            isDirty: true,
          };
        }),

      toggleSectionVisibility: (id) =>
        set((state) => ({
          magazine: {
            ...state.magazine,
            sections: state.magazine.sections.map((s) =>
              s.id === id ? { ...s, visible: !s.visible } : s
            ),
            updatedAt: new Date(),
          },
          isDirty: true,
        })),

      selectSection: (id) => set({ selectedSectionId: id }),
      setPreviewMode: (previewMode) => set({ previewMode }),
      setExportMode: (exportMode) => set({ exportMode }),
      setZoom: (zoom) => set({ zoom }),
      setActivePage: (activePage) => set({ activePage }),
      markClean: () => set({ isDirty: false }),

      saveMagazine: () => {
        const { magazine, magazines } = get();
        const existing = magazines.findIndex((m) => m.id === magazine.id);
        const updated = existing >= 0
          ? magazines.map((m) => (m.id === magazine.id ? magazine : m))
          : [...magazines, magazine];
        set({ magazines: updated, isDirty: false });
      },

      loadMagazine: (id) => {
        const { magazines } = get();
        const mag = magazines.find((m) => m.id === id);
        if (mag) set({ magazine: mag, isDirty: false, selectedSectionId: null });
      },

      createMagazine: () => {
        set({ magazine: createDefaultMagazine(), isDirty: false, selectedSectionId: null });
      },

      deleteMagazine: (id) =>
        set((state) => ({
          magazines: state.magazines.filter((m) => m.id !== id),
        })),
    }),
    {
      name: 'lcb-magazine-store',
      partialize: (state) => ({ magazines: state.magazines }),
    }
  )
);
