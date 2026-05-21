export interface Initiative {
  id: string;
  title: string;
  description: string;
  icon: string;
  gradient: string;
  glowColor: string;
  features: string[];
  cta: string;
  ctaHref: string;
  badge?: string;
}

export const initiatives: Initiative[] = [
  {
    id: "workshops",
    title: "Skill Workshops",
    description:
      "Live, hands-on workshops taught by engineers from top companies. Covering full-stack, AI/ML, cloud, DevOps, and more — designed to close the gap between university curricula and industry demand.",
    icon: "BookOpen",
    gradient: "from-indigo-500/20 via-indigo-500/5 to-transparent",
    glowColor: "rgba(99, 102, 241, 0.3)",
    features: [
      "Weekly live sessions with industry engineers",
      "Recorded library with 80+ past workshops",
      "Certificates of completion",
      "Small cohorts for personalized feedback",
    ],
    cta: "View Schedule",
    ctaHref: "#events",
    badge: "Most Popular",
  },
  {
    id: "opensource",
    title: "Open Source Program",
    description:
      "Your first open source contribution is the hardest. We pair students with maintainers, provide curated issue lists, and guide contributors from first PR to sustained involvement in major projects.",
    icon: "GitBranch",
    gradient: "from-violet-500/20 via-violet-500/5 to-transparent",
    glowColor: "rgba(139, 92, 246, 0.3)",
    features: [
      "Curated beginner-friendly GitHub issues",
      "1:1 pairing with open source maintainers",
      "Track your contribution portfolio",
      "Monthly OSS contribution leaderboard",
    ],
    cta: "Start Contributing",
    ctaHref: "#",
  },
  {
    id: "portfolio",
    title: "Portfolio Reviews",
    description:
      "Get your portfolio, GitHub, and LinkedIn reviewed by engineers and designers who are actively hiring. Actionable feedback that gets you noticed — not generic advice.",
    icon: "Layout",
    gradient: "from-cyan-500/20 via-cyan-500/5 to-transparent",
    glowColor: "rgba(6, 182, 212, 0.3)",
    features: [
      "30-minute 1:1 portfolio sessions",
      "GitHub profile optimization",
      "LinkedIn & resume critiques",
      "Industry-standard project templates",
    ],
    cta: "Book a Review",
    ctaHref: "#",
  },
  {
    id: "career",
    title: "Career Resources",
    description:
      "From crafting your first resume to negotiating your first offer — our career resource library, mentorship network, and placement partners help students land roles they're proud of.",
    icon: "Briefcase",
    gradient: "from-emerald-500/20 via-emerald-500/5 to-transparent",
    glowColor: "rgba(16, 185, 129, 0.3)",
    features: [
      "Resume & cover letter templates",
      "Interview prep materials (100+ questions)",
      "Salary negotiation guides",
      "Direct referrals to partner companies",
    ],
    cta: "Access Resources",
    ctaHref: "#",
  },
  {
    id: "events",
    title: "Tech Events",
    description:
      "Hackathons, tech talks, networking nights, and career fairs — produced at a standard that makes students feel like they're at a global conference. Quality that builds real careers.",
    icon: "Calendar",
    gradient: "from-orange-500/20 via-orange-500/5 to-transparent",
    glowColor: "rgba(249, 115, 22, 0.3)",
    features: [
      "Annual flagship hackathon (BanglaHack)",
      "Monthly tech talk series",
      "Quarterly career fairs",
      "Spontaneous community meetups",
    ],
    cta: "See Events",
    ctaHref: "#events",
  },
  {
    id: "network",
    title: "Student Network",
    description:
      "A private community of 3,000+ Bangladeshi students building in tech. Peer learning circles, study groups, accountability partners, and a network that lasts long after graduation.",
    icon: "Users",
    gradient: "from-rose-500/20 via-rose-500/5 to-transparent",
    glowColor: "rgba(244, 63, 94, 0.3)",
    features: [
      "Discord community (3,000+ active members)",
      "University chapter network",
      "Peer mentorship circles",
      "Alumni network at top tech companies",
    ],
    cta: "Join Community",
    ctaHref: "#",
    badge: "Free",
  },
];
