export const profile = {
  name: "Muhammad Abhiraffa Hamizan",
  location: "Karangploso, Kabupaten Malang, East Java, Indonesia",
  email: "raplhy02@gmail.com",
  linkedin: "https://www.linkedin.com/in/muhammad-abhiraffa-hamizan-b1a097438/",
  github: "https://github.com/raffahamizan02",
  instagram: "https://www.instagram.com/raff_hamiz",
  discord: "https://discord.com/users/rraplhybbums_96320",
};

export type Project = {
  slug: string;
  title: string;
  description: string;
  role: string;
  year: string;
  technologies: string[];
  image?: string;
  liveUrl: string | null;
  repoUrl: string | null;
};

export const projects: Project[] = [
  {
    slug: "nusa-quest",
    title: "Nusa Quest",
    description:
      "NusaQuest is a RPG educational platform that uses multi-modal AI to teach Javanese language and etiquette through interactive quests, speech pronunciation tests, and real-time adaptive LLM quizzes",
    role: "Game Designer",
    year: "2026",
    technologies: ["Express JS", "Cloudflare KV", "Groq LLM", "NusaTTSE"],
    image: "/projects/nusa-quest.jpg",
    liveUrl: "https://nusaquest.pages.dev/",
    repoUrl: "https://github.com/biebpp/NusaQuest",
  },
  {
    slug: "expense-budget",
    title: "Expense & Budget",
    description:
      "An interactive expense and budget visualization dashboard to track spending patterns, manage financial targets, and analyze cash flow efficiently.",
    role: "Backend Developer",
    year: "2026",
    technologies: ["HTML", "CSS", "Vanilla JavaScript"],
    image: "/projects/budget.jpg",
    liveUrl: "https://ex-bud-vis.vercel.app/",
    repoUrl: "https://github.com/raffahamizan02/CodingCamp-28September26-MuhammadAbhiraffaHamizan",
  },
];

export const navLinks = [
  { href: "#top", label: "Home" },
  { href: "#about", label: "About" },
  { href: "#skills", label: "Skills" },
  { href: "#projects", label: "Projects" },
  { href: "#contact", label: "Contact" },
];