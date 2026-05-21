export interface TeamMember {
  id: string;
  name: string;
  role: string;
  department: string;
  bio: string;
  avatar: string;
  linkedin?: string;
  github?: string;
  twitter?: string;
  featured?: boolean;
}

export const teamMembers: TeamMember[] = [
  {
    id: "1",
    name: "Tasfia Hasan",
    role: "Founder & Executive Director",
    department: "Leadership",
    bio: "CS undergrad at BUET with a passion for building inclusive tech communities. Previously interned at a leading Dhaka fintech.",
    avatar: "TH",
    linkedin: "https://linkedin.com",
    github: "https://github.com",
    featured: true,
  },
  {
    id: "2",
    name: "Rafid Islam",
    role: "Head of Engineering",
    department: "Technical",
    bio: "Full-stack developer and open source contributor. Building tools that empower student developers across Bangladesh.",
    avatar: "RI",
    linkedin: "https://linkedin.com",
    github: "https://github.com",
    featured: true,
  },
  {
    id: "3",
    name: "Nusrat Jahan",
    role: "Head of Community",
    department: "Community",
    bio: "Connecting students to opportunities across 15+ universities. Passionate about accessible education and mentorship.",
    avatar: "NJ",
    linkedin: "https://linkedin.com",
    featured: true,
  },
  {
    id: "4",
    name: "Aryan Ahmed",
    role: "Head of Design",
    department: "Design",
    bio: "UI/UX designer with a background in human-computer interaction. Crafting experiences that feel world-class.",
    avatar: "AA",
    linkedin: "https://linkedin.com",
    github: "https://github.com",
    featured: true,
  },
  {
    id: "5",
    name: "Mehedi Hassan",
    role: "Head of Programs",
    department: "Programs",
    bio: "Curriculum architect building Bangladesh's most rigorous student tech programs from fundamentals to industry-ready skills.",
    avatar: "MH",
    linkedin: "https://linkedin.com",
    featured: false,
  },
  {
    id: "6",
    name: "Sadia Rahman",
    role: "Head of Partnerships",
    department: "Growth",
    bio: "Managing relationships with leading tech companies and creating pathways for student employment and internship opportunities.",
    avatar: "SR",
    linkedin: "https://linkedin.com",
    featured: false,
  },
  {
    id: "7",
    name: "Jubair Hossain",
    role: "Technical Lead",
    department: "Technical",
    bio: "Backend engineer and DevOps enthusiast. Obsessed with systems thinking and building resilient infrastructure.",
    avatar: "JH",
    linkedin: "https://linkedin.com",
    github: "https://github.com",
    featured: false,
  },
  {
    id: "8",
    name: "Farhan Chowdhury",
    role: "Events Director",
    department: "Community",
    bio: "Produced 30+ student tech events across Dhaka. Making every ElevateCS event feel like a global conference.",
    avatar: "FC",
    linkedin: "https://linkedin.com",
    featured: false,
  },
];

export const featuredTeam = teamMembers.filter((m) => m.featured);
