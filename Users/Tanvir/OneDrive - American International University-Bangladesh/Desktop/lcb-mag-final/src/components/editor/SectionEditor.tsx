'use client';

import { useState } from 'react';
import { useMagazineStore } from '@/store/magazineStore';
import { Input, Textarea } from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import { Article, CoverConfig, Author, PullQuote } from '@/types/magazine';
import { fileToDataUrl } from '@/lib/utils';
import { Plus, ImagePlus, X } from 'lucide-react';
import { generateId as genId } from '@/lib/magazineDefaults';

export default function SectionEditor() {
  const { magazine, selectedSectionId, updateSection } = useMagazineStore();
  const section = magazine.sections.find((s) => s.id === selectedSectionId);

  if (!section) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-center p-6">
        <div className="w-12 h-12 rounded-xl bg-[#f1f5f9] flex items-center justify-center mb-3">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="w-6 h-6 text-gray-400">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.042 21.672L13.684 16.6m0 0l-2.51 2.225.569-9.47 5.227 7.917-3.286-.672zm-7.518-.267A8.25 8.25 0 1120.25 10.5M8.288 14.212A5.25 5.25 0 1117.25 10.5" />
          </svg>
        </div>
        <p className="text-sm font-medium text-gray-700">Select a page to edit</p>
        <p className="text-xs text-gray-400 mt-1">Click any page in the canvas</p>
      </div>
    );
  }

  switch (section.type) {
    case 'cover':
      return <CoverEditor sectionId={section.id} data={section.data as CoverConfig} />;
    case 'article':
      return <ArticleEditor sectionId={section.id} data={section.data as Article} />;
    case 'stats':
      return <StatsEditor sectionId={section.id} data={section.data as { title: string; stats: Array<{ id: string; label: string; value: string; icon?: string }> }} />;
    case 'contributors':
      return <ContributorsEditor sectionId={section.id} data={section.data as { title: string; contributors: Array<{ id: string; role: string; contribution: string; author: Author }> }} />;
    case 'table-of-contents':
      return <TocEditor sectionId={section.id} data={section.data as { title: string; items: Array<{ title: string; page: number }> }} />;
    default:
      return (
        <div className="p-4">
          <p className="text-sm text-gray-500">No editor for section type: {section.type}</p>
        </div>
      );
  }
}

function EditorSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mb-6">
      <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3 px-4">{title}</h3>
      <div className="px-4 space-y-3">{children}</div>
    </div>
  );
}

function CoverEditor({ sectionId, data }: { sectionId: string; data: CoverConfig }) {
  const { updateSection } = useMagazineStore();

  const update = (field: keyof CoverConfig, value: string | number) =>
    updateSection(sectionId, { data: { ...data, [field]: value } });

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = await fileToDataUrl(file);
    update('coverImage', url);
  };

  return (
    <div className="overflow-y-auto pb-4">
      <EditorSection title="Cover Details">
        <Input label="Magazine Title" value={data.title} onChange={(e) => update('title', e.target.value)} />
        <Input label="Subtitle" value={data.subtitle || ''} onChange={(e) => update('subtitle', e.target.value)} />
        <Input label="Tagline" value={data.tagline || ''} onChange={(e) => update('tagline', e.target.value)} />
        <div className="grid grid-cols-2 gap-2">
          <Input label="Edition" value={data.edition} onChange={(e) => update('edition', e.target.value)} />
          <Input label="Date" value={data.date} onChange={(e) => update('date', e.target.value)} />
        </div>
      </EditorSection>

      <EditorSection title="Cover Image">
        <label className="flex flex-col items-center justify-center h-28 border-2 border-dashed border-gray-200 rounded-xl cursor-pointer hover:border-[#0077b5] transition-colors bg-gray-50/50 hover:bg-blue-50/30">
          {data.coverImage ? (
            <img src={data.coverImage} alt="Cover" className="h-full w-full object-cover rounded-xl" />
          ) : (
            <>
              <ImagePlus size={20} className="text-gray-300 mb-1.5" />
              <span className="text-xs text-gray-400">Upload cover image</span>
            </>
          )}
          <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
        </label>

        <div>
          <label className="text-sm font-medium text-gray-700 mb-1.5 block">
            Overlay Opacity: {Math.round((data.overlayOpacity ?? 0.6) * 100)}%
          </label>
          <input
            type="range" min="0.2" max="0.95" step="0.05"
            value={data.overlayOpacity ?? 0.6}
            onChange={(e) => update('overlayOpacity', parseFloat(e.target.value))}
            className="w-full accent-[#0077b5]"
          />
        </div>

        <div>
          <label className="text-sm font-medium text-gray-700 mb-1.5 block">Accent Color</label>
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={data.accentColor || '#0077b5'}
              onChange={(e) => update('accentColor', e.target.value)}
              className="w-10 h-8 rounded cursor-pointer border border-gray-200"
            />
            <Input
              value={data.accentColor || '#0077b5'}
              onChange={(e) => update('accentColor', e.target.value)}
              className="font-mono text-xs"
            />
          </div>
        </div>
      </EditorSection>
    </div>
  );
}

function ArticleEditor({ sectionId, data }: { sectionId: string; data: Article }) {
  const { updateSection } = useMagazineStore();
  const [activeTab, setActiveTab] = useState<'content' | 'author' | 'media' | 'quotes'>('content');

  const update = (field: keyof Article, value: unknown) =>
    updateSection(sectionId, { data: { ...data, [field]: value } });

  const updateAuthor = (field: keyof Author, value: string) =>
    update('author', { ...data.author, [field]: value });

  const handleHeroUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = await fileToDataUrl(file);
    const newImage = { id: genId(), src: url, alt: file.name, width: 1200, height: 800, placement: 'hero' as const };
    update('images', [newImage, ...data.images.filter(img => img.placement !== 'hero')]);
  };

  const addQuote = () => {
    const newQuote: PullQuote = { id: genId(), text: 'Your inspiring quote here...', attribution: '' };
    update('pullQuotes', [...data.pullQuotes, newQuote]);
  };

  const updateQuote = (id: string, field: keyof PullQuote, value: string) => {
    update('pullQuotes', data.pullQuotes.map(q => q.id === id ? { ...q, [field]: value } : q));
  };

  const removeQuote = (id: string) => {
    update('pullQuotes', data.pullQuotes.filter(q => q.id !== id));
  };

  const tabs = ['content', 'author', 'media', 'quotes'] as const;

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Tabs */}
      <div className="flex border-b border-gray-100 px-4 pt-2 gap-1 shrink-0">
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-3 py-1.5 text-xs font-medium rounded-t-md capitalize transition-colors ${
              activeTab === tab
                ? 'bg-white border border-b-white border-gray-100 text-[#0077b5] -mb-px'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto pb-4">
        {activeTab === 'content' && (
          <div className="p-4 space-y-3">
            <Input label="Article Title" value={data.title} onChange={(e) => update('title', e.target.value)} />
            <Input label="Subtitle" value={data.subtitle || ''} onChange={(e) => update('subtitle', e.target.value)} />
            <Input label="Category" value={data.category} onChange={(e) => update('category', e.target.value)} />
            <Input label="Tags (comma separated)" value={data.tags.join(', ')} onChange={(e) => update('tags', e.target.value.split(',').map(t => t.trim()).filter(Boolean))} />
            <Textarea
              label="Article Body"
              value={data.body}
              onChange={(e) => update('body', e.target.value)}
              rows={12}
              hint="Separate paragraphs with blank lines"
            />
            <div className="flex items-center gap-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={data.featured || false}
                  onChange={(e) => update('featured', e.target.checked)}
                  className="rounded accent-[#0077b5]"
                />
                <span className="text-sm text-gray-700">Featured article</span>
              </label>
            </div>
          </div>
        )}

        {activeTab === 'author' && (
          <div className="p-4 space-y-3">
            <Input label="Author Name" value={data.author.name} onChange={(e) => updateAuthor('name', e.target.value)} />
            <Input label="Designation" value={data.author.designation} onChange={(e) => updateAuthor('designation', e.target.value)} />
            <Input label="Company / Organization" value={data.author.company} onChange={(e) => updateAuthor('company', e.target.value)} />
            <Input label="LinkedIn URL" value={data.author.linkedinUrl || ''} onChange={(e) => updateAuthor('linkedinUrl', e.target.value)} />
            <Textarea label="Bio" value={data.author.bio} onChange={(e) => updateAuthor('bio', e.target.value)} rows={3} />

            <div>
              <label className="text-sm font-medium text-gray-700 mb-1.5 block">Author Photo</label>
              <label className="flex flex-col items-center justify-center h-24 border-2 border-dashed border-gray-200 rounded-xl cursor-pointer hover:border-[#0077b5] transition-colors bg-gray-50/50">
                {data.author.photo ? (
                  <img src={data.author.photo} alt="Author" className="h-full object-cover rounded-xl" />
                ) : (
                  <>
                    <ImagePlus size={18} className="text-gray-300 mb-1" />
                    <span className="text-xs text-gray-400">Upload photo</span>
                  </>
                )}
                <input type="file" accept="image/*" className="hidden" onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  updateAuthor('photo', await fileToDataUrl(file));
                }} />
              </label>
            </div>
          </div>
        )}

        {activeTab === 'media' && (
          <div className="p-4 space-y-3">
            <label className="text-sm font-medium text-gray-700">Hero Image</label>
            <label className="flex flex-col items-center justify-center h-28 border-2 border-dashed border-gray-200 rounded-xl cursor-pointer hover:border-[#0077b5] bg-gray-50/50 transition-colors">
              {data.images.find(img => img.placement === 'hero') ? (
                <img src={data.images.find(img => img.placement === 'hero')!.src} alt="Hero" className="h-full w-full object-cover rounded-xl" />
              ) : (
                <>
                  <ImagePlus size={20} className="text-gray-300 mb-1.5" />
                  <span className="text-xs text-gray-400">Upload hero image</span>
                </>
              )}
              <input type="file" accept="image/*" className="hidden" onChange={handleHeroUpload} />
            </label>
          </div>
        )}

        {activeTab === 'quotes' && (
          <div className="p-4 space-y-4">
            {data.pullQuotes.map((quote) => (
              <div key={quote.id} className="p-3 rounded-xl border border-gray-100 bg-gray-50/50 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <span className="text-xs font-medium text-gray-500">Pull Quote</span>
                  <button onClick={() => removeQuote(quote.id)} className="text-gray-300 hover:text-red-400 transition-colors">
                    <X size={14} />
                  </button>
                </div>
                <Textarea value={quote.text} onChange={(e) => updateQuote(quote.id, 'text', e.target.value)} rows={3} />
                <Input placeholder="Attribution (optional)" value={quote.attribution || ''} onChange={(e) => updateQuote(quote.id, 'attribution', e.target.value)} />
              </div>
            ))}
            <Button variant="outline" size="sm" onClick={addQuote} className="w-full">
              <Plus size={14} /> Add Pull Quote
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

function StatsEditor({ sectionId, data }: {
  sectionId: string;
  data: { title: string; stats: Array<{ id: string; label: string; value: string; icon?: string }> }
}) {
  const { updateSection } = useMagazineStore();

  const updateTitle = (title: string) => updateSection(sectionId, { data: { ...data, title } });
  const updateStat = (id: string, field: string, value: string) =>
    updateSection(sectionId, { data: { ...data, stats: data.stats.map(s => s.id === id ? { ...s, [field]: value } : s) } });
  const addStat = () =>
    updateSection(sectionId, { data: { ...data, stats: [...data.stats, { id: genId(), label: 'New Stat', value: '0', icon: '📊' }] } });
  const removeStat = (id: string) =>
    updateSection(sectionId, { data: { ...data, stats: data.stats.filter(s => s.id !== id) } });

  return (
    <div className="p-4 space-y-4 overflow-y-auto pb-4">
      <Input label="Section Title" value={data.title} onChange={(e) => updateTitle(e.target.value)} />
      <div className="space-y-3">
        {data.stats.map((stat) => (
          <div key={stat.id} className="p-3 rounded-xl border border-gray-100 bg-gray-50/50 space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-xs font-medium text-gray-500">Stat</span>
              <button onClick={() => removeStat(stat.id)} className="text-gray-300 hover:text-red-400"><X size={14} /></button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Input placeholder="Value (e.g. 10,000+)" value={stat.value} onChange={(e) => updateStat(stat.id, 'value', e.target.value)} />
              <Input placeholder="Icon (emoji)" value={stat.icon || ''} onChange={(e) => updateStat(stat.id, 'icon', e.target.value)} />
            </div>
            <Input placeholder="Label" value={stat.label} onChange={(e) => updateStat(stat.id, 'label', e.target.value)} />
          </div>
        ))}
      </div>
      <Button variant="outline" size="sm" onClick={addStat} className="w-full"><Plus size={14} /> Add Stat</Button>
    </div>
  );
}

function ContributorsEditor({ sectionId, data }: {
  sectionId: string;
  data: { title: string; contributors: Array<{ id: string; role: string; contribution: string; author: Author }> }
}) {
  const { updateSection } = useMagazineStore();

  const addContributor = () => updateSection(sectionId, {
    data: {
      ...data,
      contributors: [...data.contributors, {
        id: genId(), role: 'Contributor', contribution: 'Content',
        author: { id: genId(), name: '', designation: '', company: '', bio: '', photo: '', linkedinUrl: '' }
      }]
    }
  });

  const update = (id: string, field: string, value: string) =>
    updateSection(sectionId, {
      data: { ...data, contributors: data.contributors.map(c => c.id === id ? { ...c, [field]: value } : c) }
    });

  const updateAuthorField = (id: string, field: keyof Author, value: string) =>
    updateSection(sectionId, {
      data: { ...data, contributors: data.contributors.map(c => c.id === id ? { ...c, author: { ...c.author, [field]: value } } : c) }
    });

  const remove = (id: string) =>
    updateSection(sectionId, { data: { ...data, contributors: data.contributors.filter(c => c.id !== id) } });

  return (
    <div className="p-4 space-y-4 overflow-y-auto pb-4">
      <Input label="Section Title" value={data.title} onChange={(e) => updateSection(sectionId, { data: { ...data, title: e.target.value } })} />
      {data.contributors.map((c) => (
        <div key={c.id} className="p-3 rounded-xl border border-gray-100 space-y-2">
          <div className="flex justify-between">
            <span className="text-xs font-medium text-gray-500">Contributor</span>
            <button onClick={() => remove(c.id)} className="text-gray-300 hover:text-red-400"><X size={14} /></button>
          </div>
          <Input placeholder="Full Name" value={c.author.name} onChange={(e) => updateAuthorField(c.id, 'name', e.target.value)} />
          <div className="grid grid-cols-2 gap-2">
            <Input placeholder="Designation" value={c.author.designation} onChange={(e) => updateAuthorField(c.id, 'designation', e.target.value)} />
            <Input placeholder="Role" value={c.role} onChange={(e) => update(c.id, 'role', e.target.value)} />
          </div>
          <Input placeholder="Company" value={c.author.company} onChange={(e) => updateAuthorField(c.id, 'company', e.target.value)} />
          <Input placeholder="LinkedIn URL" value={c.author.linkedinUrl || ''} onChange={(e) => updateAuthorField(c.id, 'linkedinUrl', e.target.value)} />
        </div>
      ))}
      <Button variant="outline" size="sm" onClick={addContributor} className="w-full"><Plus size={14} /> Add Contributor</Button>
    </div>
  );
}

function TocEditor({ sectionId, data }: {
  sectionId: string;
  data: { title: string; items: Array<{ title: string; page: number }> }
}) {
  const { updateSection } = useMagazineStore();

  const updateItem = (i: number, field: string, value: string | number) => {
    const items = data.items.map((item, idx) => idx === i ? { ...item, [field]: value } : item);
    updateSection(sectionId, { data: { ...data, items } });
  };

  const addItem = () => updateSection(sectionId, { data: { ...data, items: [...data.items, { title: 'New Section', page: data.items.length + 2 }] } });
  const removeItem = (i: number) => updateSection(sectionId, { data: { ...data, items: data.items.filter((_, idx) => idx !== i) } });

  return (
    <div className="p-4 space-y-3 overflow-y-auto pb-4">
      <Input label="Title" value={data.title} onChange={(e) => updateSection(sectionId, { data: { ...data, title: e.target.value } })} />
      {data.items.map((item, i) => (
        <div key={i} className="flex gap-2 items-end">
          <Input value={item.title} onChange={(e) => updateItem(i, 'title', e.target.value)} className="flex-1" />
          <Input value={String(item.page)} onChange={(e) => updateItem(i, 'page', parseInt(e.target.value) || 1)} className="w-14" type="number" />
          <button onClick={() => removeItem(i)} className="text-gray-300 hover:text-red-400 pb-2.5"><X size={14} /></button>
        </div>
      ))}
      <Button variant="outline" size="sm" onClick={addItem} className="w-full"><Plus size={14} /> Add Item</Button>
    </div>
  );
}

