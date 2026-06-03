'use client';

import { MagazineSection, ThemeConfig } from '@/types/magazine';
import CoverPage from './CoverPage';
import ArticlePage from './ArticlePage';
import StatsPage from './StatsPage';
import ContributorsPage from './ContributorsPage';
import TableOfContents from './TableOfContents';
import ClosingPage from './ClosingPage';

interface SectionRendererProps {
  section: MagazineSection;
  theme: ThemeConfig;
  pageNumber?: number;
  isPreview?: boolean;
}

export default function SectionRenderer({ section, theme, pageNumber, isPreview }: SectionRendererProps) {
  if (!section.visible) return null;

  const tc = theme.primaryColor;

  switch (section.type) {
    case 'cover': {
      const d = section.data as Parameters<typeof CoverPage>[0]['config'];
      return <CoverPage config={d} isPreview={isPreview} />;
    }

    case 'table-of-contents': {
      const d = section.data as { title: string; items: Array<{ title: string; page: number }>; edition?: string };
      return (
        <TableOfContents
          title={d.title}
          items={d.items || []}
          themeColor={tc}
          edition={d.edition}
        />
      );
    }

    case 'article': {
      const d = section.data as Parameters<typeof ArticlePage>[0]['article'];
      return <ArticlePage article={d} pageNumber={pageNumber} themeColor={tc} />;
    }

    case 'stats': {
      const d = section.data as { title: string; stats: Parameters<typeof StatsPage>[0]['stats'] };
      return <StatsPage title={d.title} stats={d.stats || []} themeColor={tc} />;
    }

    case 'contributors': {
      const d = section.data as { title: string; contributors: Parameters<typeof ContributorsPage>[0]['contributors'] };
      return <ContributorsPage title={d.title} contributors={d.contributors || []} themeColor={tc} />;
    }

    case 'closing': {
      const d = section.data as unknown as Parameters<typeof ClosingPage>[0];
      return <ClosingPage {...d} themeColor={tc} />;
    }

    case 'divider': {
      return (
        <div
          className="relative w-full h-full flex items-center justify-center"
          style={{ background: 'linear-gradient(135deg, #0a0f1e 0%, #0d1b2a 100%)' }}
          data-magazine-page="divider"
        >
          <div className="text-center">
            <div className="h-px w-32 mx-auto mb-6" style={{ background: `linear-gradient(90deg, transparent, ${tc}, transparent)` }} />
            <div className="text-white/30 text-sm uppercase tracking-[0.3em]">—</div>
            <div className="h-px w-32 mx-auto mt-6" style={{ background: `linear-gradient(90deg, transparent, ${tc}, transparent)` }} />
          </div>
        </div>
      );
    }

    default:
      return (
        <div className="w-full h-full flex items-center justify-center bg-gray-50" data-magazine-page="unknown">
          <p className="text-gray-400 text-sm">Section type: {section.type}</p>
        </div>
      );
  }
}
