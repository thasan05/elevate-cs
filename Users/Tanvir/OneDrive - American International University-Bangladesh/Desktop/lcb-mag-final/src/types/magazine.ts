export type TemplateId =
  | 'corporate-editorial'
  | 'modern-tech'
  | 'event-recap'
  | 'interview-spotlight'
  | 'community-highlights'
  | 'member-stories'
  | 'monthly-newsletter'
  | 'achievement-showcase';

export type SectionType =
  | 'cover'
  | 'article'
  | 'quote'
  | 'contributors'
  | 'event-gallery'
  | 'stats'
  | 'table-of-contents'
  | 'closing'
  | 'divider'
  | 'announcement'
  | 'interview';

export type LayoutVariant =
  | 'full-bleed'
  | 'two-column'
  | 'three-column'
  | 'editorial-left'
  | 'editorial-right'
  | 'centered'
  | 'split-screen'
  | 'mosaic';

export interface Author {
  id: string;
  name: string;
  designation: string;
  company: string;
  bio: string;
  photo?: string;
  linkedinUrl?: string;
  email?: string;
  twitter?: string;
}

export interface ArticleImage {
  id: string;
  src: string;
  alt: string;
  caption?: string;
  width: number;
  height: number;
  placement: 'hero' | 'inline' | 'gallery' | 'sidebar';
}

export interface PullQuote {
  id: string;
  text: string;
  attribution?: string;
}

export interface Article {
  id: string;
  title: string;
  subtitle?: string;
  body: string;
  author: Author;
  images: ArticleImage[];
  pullQuotes: PullQuote[];
  tags: string[];
  category: string;
  readingTime?: number;
  featured?: boolean;
  layout: LayoutVariant;
}

export interface EventPhoto {
  id: string;
  src: string;
  alt: string;
  caption?: string;
  event?: string;
  date?: string;
}

export interface Contributor {
  id: string;
  author: Author;
  role: string;
  contribution: string;
}

export interface Stat {
  id: string;
  label: string;
  value: string;
  icon?: string;
  color?: string;
}

export interface CoverConfig {
  title: string;
  subtitle?: string;
  tagline?: string;
  edition: string;
  date: string;
  coverImage?: string;
  logoUrl?: string;
  overlayOpacity: number;
  accentColor: string;
}

export interface MagazineSection {
  id: string;
  type: SectionType;
  order: number;
  data: CoverConfig | Article | PullQuote | Contributor[] | EventPhoto[] | Stat[] | Record<string, unknown>;
  layout?: LayoutVariant;
  templateOverride?: TemplateId;
  visible: boolean;
}

export interface ThemeConfig {
  primaryColor: string;
  accentColor: string;
  textColor: string;
  backgroundColor: string;
  headingFont: 'editorial' | 'display' | 'modern';
  bodyFont: 'editorial' | 'display' | 'modern';
  spacing: 'compact' | 'normal' | 'spacious';
}

export interface Magazine {
  id: string;
  title: string;
  description?: string;
  template: TemplateId;
  theme: ThemeConfig;
  sections: MagazineSection[];
  createdAt: Date;
  updatedAt: Date;
  published: boolean;
}

export interface EditorState {
  magazine: Magazine;
  selectedSectionId: string | null;
  previewMode: boolean;
  exportMode: boolean;
  isDirty: boolean;
  zoom: number;
  activePage: number;
}
