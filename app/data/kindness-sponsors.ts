type Sponsor = {
  name: string;
  url: string;
  logo: string;
  description: string;
  darkLogoField?: boolean;
};

type SponsorGroup = { id: string; title: string; entries: readonly Sponsor[] };

const base = "/kindness/sponsors/";
const conference = "https://webdirections.org/ai-engineer/";
const partners = `${conference}hack-day/partners/`;

/** Event credits, not the separate conference-wide sponsor roster. */
export const kindnessSponsorGroups: readonly SponsorGroup[] = [
  {
    id: "presenters",
    title: "Co-hosts and sponsors",
    entries: [
      {
        name: "AI Engineer Sydney",
        url: conference,
        logo: base + "ai-engineer-sydney.webp",
        darkLogoField: true,
        description: "The Australian edition of the global AI Engineer conference, run by Web Directions. Alongside John Allsopp, it helped make tickets free and will show the winning videos on its Monday stage.",
      },
      {
        name: "Web Directions",
        url: "https://webdirections.org/",
        logo: base + "web-directions.webp",
        darkLogoField: true,
        description: "Co-founded and run by John Allsopp, Web Directions has organised conferences for people who build for the web for over 20 years.",
      },
    ],
  },
  {
    id: "tools",
    title: "Hackathon partners",
    entries: [
      {
        name: "Prune",
        url: "https://www.withprune.com/",
        logo: base + "prune.webp",
        darkLogoField: true,
        description: "An AI gateway that sits between your app and your model providers. It cuts costs with caching and smart routing, and helps keep your API keys safe.",
      },
      {
        name: "Exa",
        url: "https://exa.ai/",
        logo: base + "exa.webp",
        darkLogoField: true,
        description: "Search built for AI. Exa helps AI agents find and read information from the public web.",
      },
      {
        name: "AutoHand AI",
        url: "https://www.autohand.ai/",
        logo: base + "autohand.webp",
        darkLogoField: true,
        description: "Builds software with AI agents, including Autohand Code, a terminal-based coding agent that can work directly in a developer’s codebase.",
      },
    ],
  },
  {
    id: "hosts",
    title: "Co-organiser",
    entries: [
      {
        name: "MLAI",
        url: "https://mlai.au/",
        logo: "/press-kit/logo-wide-teal.png",
        description: "Australia’s volunteer-run AI community. Co-organises the hackathon and brings local builders together.",
      },
    ],
  },
  {
    id: "venues",
    title: "Venue partners",
    entries: [
      {
        name: "UTS Startups",
        url: "https://www.uts.edu.au/for-students/current-students/support/opportunities/uts-startups",
        logo: base + "uts-startups.webp",
        description: "Helps University of Technology Sydney students and alumni turn ideas into companies. Hosts the Sydney hackathon at UTS Central.",
        darkLogoField: true,
      },
      {
        name: "Stone & Chalk",
        url: "https://www.stoneandchalk.com.au/",
        logo: base + "stone-and-chalk.webp",
        darkLogoField: true,
        description: "An innovation hub where startups, scaleups and corporates build together. Hosts the Melbourne hackathon at 121 King Street.",
      },
    ],
  },
  {
    id: "event",
    title: "Event partners",
    entries: [
      {
        name: "Open Build",
        url: partners + "#open-build",
        logo: base + "open-build.webp",
        darkLogoField: true,
        description: "Connects university societies with companies and communities for hackathons, workshops and longer-term partnerships.",
      },
      {
        name: "Collage Social",
        url: partners + "#collage",
        logo: base + "collage.webp",
        darkLogoField: true,
        description: "A platform for student life across Sydney universities. Societies can organise and promote events, and students can discover what’s on.",
      },
    ],
  },
  {
    id: "university",
    title: "University partners",
    entries: [
      {
        name: "UTS Tech Society",
        url: partners + "#uts-techsoc",
        logo: base + "uts-tech-society.webp",
        darkLogoField: true,
        description: "UTS’s largest student-run IT club. Connects students with industry through partnerships, workshops and hands-on experiences.",
      },
      {
        name: "UNSW No Code Society",
        url: partners + "#unsw-ncs",
        logo: base + "unsw-ncs.webp",
        darkLogoField: true,
        description: "Teaches students in every field how to use AI tools through workshops, hackathons and industry partnerships.",
      },
      {
        name: "Macquarie AI & Data Science Society",
        url: partners + "#mqais",
        logo: base + "mqais.webp",
        description: "Bridges university study and industry with AI and data science workshops, hackathons, networking and collaborations.",
      },
      {
        name: "SoftSoc USYD",
        url: "https://softsoc.org/",
        logo: base + "softsoc-usyd.webp",
        description: "The University of Sydney’s Software Engineering Society runs technical workshops, industry nights and social events for software builders.",
      },
    ],
  },
];
