import { Magazine, MagazineSection, ThemeConfig } from '@/types/magazine';

export const defaultTheme: ThemeConfig = {
  primaryColor: '#0077b5',
  accentColor: '#00c6ff',
  textColor: '#0a0f1e',
  backgroundColor: '#ffffff',
  headingFont: 'editorial',
  bodyFont: 'display',
  spacing: 'normal',
};

export function createDefaultMagazine(): Magazine {
  const id = `mag-${Date.now()}`;
  const sections: MagazineSection[] = [
    {
      id: `${id}-cover`,
      type: 'cover',
      order: 0,
      visible: true,
      data: {
        title: 'LinkedIn Community Bangladesh',
        subtitle: 'Connecting Professionals, Inspiring Growth',
        tagline: 'Where Bangladesh\'s Professional Community Meets',
        edition: 'Vol. 1, Issue 1',
        date: new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
        overlayOpacity: 0.6,
        accentColor: '#0077b5',
      },
    },
    {
      id: `${id}-toc`,
      type: 'table-of-contents',
      order: 1,
      visible: true,
      data: {
        title: 'In This Edition',
        items: [
          { title: 'From the Community', page: 3 },
          { title: 'Member Spotlight', page: 5 },
          { title: 'Event Recap', page: 8 },
          { title: 'Community Stats', page: 12 },
          { title: 'Contributor Stories', page: 14 },
        ],
      },
    },
    {
      id: `${id}-article-1`,
      type: 'article',
      order: 2,
      visible: true,
      layout: 'editorial-left',
      data: {
        id: `article-${Date.now()}`,
        title: 'Building Bangladesh\'s Professional Future',
        subtitle: 'How LinkedIn Community Bangladesh is transforming professional networking',
        body: `The LinkedIn Community Bangladesh stands as a beacon of professional development in South Asia. Founded with the vision of connecting Bangladesh's brightest minds, the community has grown into one of the most vibrant professional networks in the region.\n\nOur members span every industry — from technology and finance to manufacturing and creative fields. Together, we are writing the next chapter of Bangladesh's economic story.\n\nThis edition celebrates our collective achievements, the stories of our members, and the events that brought us together. As we look ahead, the future of Bangladesh's professional landscape has never seemed brighter.`,
        author: {
          id: 'author-1',
          name: 'Editorial Team',
          designation: 'Community Editorial',
          company: 'LinkedIn Community Bangladesh',
          bio: 'The editorial team behind LCB Magazine.',
          linkedinUrl: '',
        },
        images: [],
        pullQuotes: [
          {
            id: 'pq-1',
            text: 'Together, we are writing the next chapter of Bangladesh\'s economic story.',
            attribution: 'LCB Editorial',
          },
        ],
        tags: ['community', 'professional', 'bangladesh'],
        category: 'Editorial',
        readingTime: 3,
        featured: true,
        layout: 'editorial-left',
      },
    },
    {
      id: `${id}-stats`,
      type: 'stats',
      order: 3,
      visible: true,
      data: {
        title: 'Community by the Numbers',
        stats: [
          { id: 's1', label: 'Active Members', value: '10,000+', icon: '👥' },
          { id: 's2', label: 'Events This Year', value: '48', icon: '🎯' },
          { id: 's3', label: 'Partner Companies', value: '120+', icon: '🏢' },
          { id: 's4', label: 'Cities Covered', value: '8', icon: '🗺️' },
        ],
      },
    },
    {
      id: `${id}-contributors`,
      type: 'contributors',
      order: 4,
      visible: true,
      data: {
        title: 'Our Contributors',
        contributors: [],
      },
    },
    {
      id: `${id}-closing`,
      type: 'closing',
      order: 5,
      visible: true,
      data: {
        message: 'Thank you for being part of LinkedIn Community Bangladesh. Together we grow.',
        nextEdition: 'Next Edition Coming Soon',
        socialLinks: {
          linkedin: 'https://linkedin.com/company/lcb',
          website: 'https://linkedincommunitybangladesh.com',
        },
      },
    },
  ];

  return {
    id,
    title: 'LCB Magazine',
    description: 'LinkedIn Community Bangladesh Official Magazine',
    template: 'corporate-editorial',
    theme: defaultTheme,
    sections,
    createdAt: new Date(),
    updatedAt: new Date(),
    published: false,
  };
}

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}
