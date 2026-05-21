export type EventCategory = "workshop" | "hackathon" | "talk" | "bootcamp" | "networking";

export interface Event {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  date: string;
  time: string;
  location: string;
  locationType: "online" | "in-person" | "hybrid";
  category: EventCategory;
  speakers?: { name: string; role: string }[];
  registrationUrl: string;
  capacity: number;
  registered: number;
  featured?: boolean;
  tags: string[];
  image?: string;
}

export const events: Event[] = [
  {
    id: "1",
    title: "Full-Stack Foundations Bootcamp",
    subtitle: "8-Week Intensive Program",
    description:
      "Master modern full-stack development with React, Node.js, PostgreSQL, and cloud deployment. Build three production-ready projects with mentor support from industry engineers.",
    date: "2026-06-07",
    time: "10:00 AM – 1:00 PM",
    location: "BUET Campus + Online",
    locationType: "hybrid",
    category: "bootcamp",
    speakers: [
      { name: "Rafid Islam", role: "Head of Engineering, ElevateCS" },
      { name: "Imran Hossain", role: "Senior Engineer, ShopUp" },
    ],
    registrationUrl: "#register",
    capacity: 60,
    registered: 47,
    featured: true,
    tags: ["React", "Node.js", "PostgreSQL", "Cloud"],
  },
  {
    id: "2",
    title: "BanglaHack 2026",
    subtitle: "48-Hour National Hackathon",
    description:
      "Bangladesh's premier student hackathon. Build solutions for real-world challenges in fintech, health, and climate. $10,000 in prizes and direct hiring from top sponsors.",
    date: "2026-06-20",
    time: "9:00 AM (48 hrs)",
    location: "IUT, Gazipur",
    locationType: "in-person",
    category: "hackathon",
    registrationUrl: "#register",
    capacity: 300,
    registered: 218,
    featured: true,
    tags: ["Fintech", "Health", "Climate", "Prizes"],
  },
  {
    id: "3",
    title: "AI & Machine Learning Workshop",
    subtitle: "Hands-on with Python & PyTorch",
    description:
      "From zero to building your first neural network. Covers fundamentals of ML, model training, evaluation, and real-world deployment using Hugging Face.",
    date: "2026-07-05",
    time: "2:00 PM – 6:00 PM",
    location: "NSU Innovation Hub",
    locationType: "in-person",
    category: "workshop",
    speakers: [{ name: "Dr. Tasneem Alam", role: "AI Researcher, BRAC University" }],
    registrationUrl: "#register",
    capacity: 80,
    registered: 62,
    featured: false,
    tags: ["Python", "PyTorch", "Machine Learning", "AI"],
  },
  {
    id: "4",
    title: "Open Source Contributor Day",
    subtitle: "Your First Pull Request",
    description:
      "Get started with open source contribution. Learn Git workflows, find beginner-friendly issues, make your first PR, and get it merged — all in one day.",
    date: "2026-07-19",
    time: "11:00 AM – 4:00 PM",
    location: "Online (Discord)",
    locationType: "online",
    category: "workshop",
    registrationUrl: "#register",
    capacity: 200,
    registered: 89,
    featured: false,
    tags: ["Git", "Open Source", "GitHub", "Beginners"],
  },
  {
    id: "5",
    title: "Tech Career Fair 2026",
    subtitle: "Connect Directly with Employers",
    description:
      "Meet hiring managers from 20+ leading tech companies. Portfolio reviews, on-the-spot interviews, and networking with alumni in industry roles.",
    date: "2026-08-10",
    time: "10:00 AM – 5:00 PM",
    location: "Dhaka Marriott Hotel",
    locationType: "in-person",
    category: "networking",
    registrationUrl: "#register",
    capacity: 500,
    registered: 143,
    featured: false,
    tags: ["Career", "Networking", "Jobs", "Internship"],
  },
  {
    id: "6",
    title: "System Design for Engineers",
    subtitle: "Scaling Real-World Applications",
    description:
      "Advanced workshop on system design principles — databases, caching, load balancing, and microservices. Essential preparation for top-tier technical interviews.",
    date: "2026-08-30",
    time: "3:00 PM – 7:00 PM",
    location: "Online (Zoom)",
    locationType: "online",
    category: "workshop",
    speakers: [{ name: "Sabbir Ahmed", role: "Staff Engineer, bKash" }],
    registrationUrl: "#register",
    capacity: 150,
    registered: 67,
    featured: false,
    tags: ["System Design", "Interviews", "Advanced", "Backend"],
  },
];

export const featuredEvent = events.find((e) => e.featured && e.id === "1")!;
export const upcomingEvents = events.filter((e) => !e.featured);
