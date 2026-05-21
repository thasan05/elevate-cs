export type NewsCategory =
  | "announcement"
  | "community"
  | "industry"
  | "spotlight"
  | "resources"
  | "events";

export interface NewsArticle {
  id: string;
  title: string;
  subtitle: string;
  excerpt: string;
  content?: string;
  author: { name: string; role: string; avatar: string };
  publishedAt: string;
  readTime: number;
  category: NewsCategory;
  tags: string[];
  featured?: boolean;
  image?: string;
  slug: string;
}

export const newsArticles: NewsArticle[] = [
  {
    id: "1",
    title: "ElevateCS Reaches 3,000 Students Across Bangladesh",
    subtitle: "A milestone two years in the making",
    excerpt:
      "We started with 12 students in a Dhaka coffee shop. Today, ElevateCS connects over 3,000 students across 18 universities — and this is just the beginning of what we're building for Bangladesh's tech future.",
    author: { name: "Tasfia Hasan", role: "Founder", avatar: "TH" },
    publishedAt: "2026-05-10",
    readTime: 5,
    category: "announcement",
    tags: ["Milestone", "Community", "Growth"],
    featured: true,
    slug: "elevate-cs-3000-students",
  },
  {
    id: "2",
    title: "BanglaHack 2025 Winners: The Teams That Changed the Game",
    subtitle: "Recap of our biggest hackathon yet",
    excerpt:
      "Over 280 students, 48 hours, and 70 projects built. Meet the winning teams — including a fintech solution now piloting with a leading MFS provider.",
    author: { name: "Farhan Chowdhury", role: "Events Director", avatar: "FC" },
    publishedAt: "2026-04-28",
    readTime: 7,
    category: "events",
    tags: ["Hackathon", "Winners", "Fintech"],
    featured: false,
    slug: "bangla-hack-2025-winners",
  },
  {
    id: "3",
    title: "How to Land Your First Software Engineering Internship in 2026",
    subtitle: "A data-driven guide from our placement team",
    excerpt:
      "Our placement team analyzed 200+ successful applications to identify exactly what works — from cold emailing to LeetCode strategy to portfolio design.",
    author: { name: "Sadia Rahman", role: "Head of Partnerships", avatar: "SR" },
    publishedAt: "2026-04-15",
    readTime: 8,
    category: "resources",
    tags: ["Career", "Internship", "Guide", "Tips"],
    featured: false,
    slug: "first-internship-guide-2026",
  },
  {
    id: "4",
    title: "Open Source Spotlight: Mehedi's Contribution to React",
    subtitle: "From student to core contributor",
    excerpt:
      "ElevateCS community member Mehedi Hassan recently had his second PR merged into the React repository. We sat down with him to learn about his journey.",
    author: { name: "Rafid Islam", role: "Head of Engineering", avatar: "RI" },
    publishedAt: "2026-04-02",
    readTime: 6,
    category: "spotlight",
    tags: ["Open Source", "React", "Community", "Inspiration"],
    featured: false,
    slug: "open-source-spotlight-mehedi",
  },
  {
    id: "5",
    title: "ElevateCS Partners with 5 Leading Tech Companies for 2026 Hiring",
    subtitle: "New pathways to employment for our community",
    excerpt:
      "We've signed partnership agreements with bKash, ShopUp, Pathao, Chaldal, and Shajgoj to create direct hiring pipelines for ElevateCS graduates.",
    author: { name: "Sadia Rahman", role: "Head of Partnerships", avatar: "SR" },
    publishedAt: "2026-03-20",
    readTime: 4,
    category: "announcement",
    tags: ["Partnerships", "Jobs", "Companies", "Hiring"],
    featured: false,
    slug: "company-partnerships-2026",
  },
  {
    id: "6",
    title: "Building in Public: Why Transparency Wins in Student Communities",
    subtitle: "Lessons from 2 years of building ElevateCS",
    excerpt:
      "Why we share our roadmap, struggles, and finances publicly — and how radical transparency has been our most powerful growth tool.",
    author: { name: "Tasfia Hasan", role: "Founder", avatar: "TH" },
    publishedAt: "2026-03-08",
    readTime: 6,
    category: "community",
    tags: ["Transparency", "Community", "Culture", "Leadership"],
    featured: false,
    slug: "building-in-public",
  },
];

export const featuredArticle = newsArticles.find((a) => a.featured)!;
export const latestArticles = newsArticles.filter((a) => !a.featured).slice(0, 5);
