import { Article, LayoutVariant, ArticleImage } from '@/types/magazine';

interface LayoutDecision {
  variant: LayoutVariant;
  imagePosition: 'top' | 'left' | 'right' | 'background' | 'grid';
  columns: 1 | 2 | 3;
  dropCap: boolean;
  showPullQuote: boolean;
  heroSize: 'small' | 'medium' | 'large' | 'full';
}

export function computeLayout(article: Article): LayoutDecision {
  const wordCount = article.body.split(/\s+/).length;
  const imageCount = article.images.length;
  const quoteCount = article.pullQuotes.length;
  const isInterview = article.category.toLowerCase().includes('interview');
  const isEvent = article.category.toLowerCase().includes('event');
  const isFeatured = article.featured;

  // Interview → quote-heavy, split layout
  if (isInterview) {
    return {
      variant: 'split-screen',
      imagePosition: 'left',
      columns: 2,
      dropCap: false,
      showPullQuote: quoteCount > 0,
      heroSize: 'medium',
    };
  }

  // Event recap → photo-heavy
  if (isEvent || imageCount >= 4) {
    return {
      variant: 'mosaic',
      imagePosition: 'grid',
      columns: 2,
      dropCap: false,
      showPullQuote: false,
      heroSize: 'full',
    };
  }

  // Short announcement → minimal centered
  if (wordCount < 150 && imageCount <= 1) {
    return {
      variant: 'centered',
      imagePosition: 'top',
      columns: 1,
      dropCap: false,
      showPullQuote: quoteCount > 0,
      heroSize: 'medium',
    };
  }

  // Long editorial with images on right
  if (wordCount > 600 && imageCount >= 2) {
    return {
      variant: isFeatured ? 'full-bleed' : 'editorial-right',
      imagePosition: 'right',
      columns: isFeatured ? 1 : 2,
      dropCap: true,
      showPullQuote: quoteCount > 0,
      heroSize: isFeatured ? 'full' : 'large',
    };
  }

  // Medium editorial
  if (wordCount > 300) {
    return {
      variant: 'editorial-left',
      imagePosition: imageCount > 0 ? 'left' : 'top',
      columns: 2,
      dropCap: wordCount > 400,
      showPullQuote: quoteCount > 0,
      heroSize: 'medium',
    };
  }

  // Default two-column
  return {
    variant: 'two-column',
    imagePosition: 'top',
    columns: 2,
    dropCap: false,
    showPullQuote: quoteCount > 0,
    heroSize: 'small',
  };
}

export function arrangeImages(images: ArticleImage[]): ArticleImage[] {
  // Sort: hero first, then by aspect ratio (landscape before portrait for gallery feel)
  return [...images].sort((a, b) => {
    if (a.placement === 'hero') return -1;
    if (b.placement === 'hero') return 1;
    const ratioA = a.width / a.height;
    const ratioB = b.width / b.height;
    return ratioB - ratioA;
  });
}

export function splitBodyIntoParagraphs(body: string): string[] {
  return body.split('\n\n').filter(Boolean).map((p) => p.trim());
}

export function injectPullQuotes(
  paragraphs: string[],
  pullQuotes: Array<{ id: string; text: string; attribution?: string }>
): Array<{ type: 'paragraph' | 'quote'; content: string; attribution?: string; id?: string }> {
  if (pullQuotes.length === 0) {
    return paragraphs.map((p) => ({ type: 'paragraph', content: p }));
  }

  const result: Array<{ type: 'paragraph' | 'quote'; content: string; attribution?: string; id?: string }> = [];
  const quoteInterval = Math.floor(paragraphs.length / (pullQuotes.length + 1));

  paragraphs.forEach((para, i) => {
    result.push({ type: 'paragraph', content: para });
    const quoteIndex = Math.floor((i + 1) / quoteInterval) - 1;
    if (
      quoteIndex >= 0 &&
      quoteIndex < pullQuotes.length &&
      (i + 1) % quoteInterval === 0
    ) {
      const q = pullQuotes[quoteIndex];
      result.push({ type: 'quote', content: q.text, attribution: q.attribution, id: q.id });
    }
  });

  return result;
}
