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
    id: "tickets",
    title: "Ticket sponsor",
    entries: [
      {
        name: "AI Engineer Sydney",
        url: conference,
        logo: base + "ai-engineer-sydney.svg",
        description: "A conference for people building with AI. Together with John Allsopp, it made hackathon tickets free.",
      },
    ],
  },
  {
    id: "tools",
    title: "Build partners",
    entries: [
      {
        name: "Prune",
        url: "https://www.withprune.com/",
        logo: base + "prune.svg",
        description: "An AI gateway that lets developers manage access to different models and control what they spend.",
      },
      {
        name: "Exa",
        url: "https://exa.ai/",
        logo: base + "exa.svg",
        description: "A web search API that helps AI apps find relevant pages and bring up-to-date information into their answers.",
      },
      {
        name: "AutoHand AI",
        url: "https://www.autohand.ai/",
        logo: base + "autohand.svg",
        description: "AI coding tools that help developers work through tasks in their codebase, from writing code to making edits.",
      },
    ],
  },
  {
    id: "hosts",
    title: "Co-organisers",
    entries: [
      {
        name: "Web Directions",
        url: "https://webdirections.org/",
        logo: base + "web-directions.svg",
        description: "Runs conferences for people who build for the web and co-organises Hacks of Kindness.",
      },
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
        name: "University of Technology Sydney",
        url: "https://www.uts.edu.au/",
        logo: base + "university-of-technology-sydney.svg",
        description: "A university focused on practical learning and research. Hosts the Sydney hackathon at UTS Central.",
        darkLogoField: true,
      },
      {
        name: "Stone & Chalk",
        url: "https://www.stoneandchalk.com.au/",
        logo: base + "stone-and-chalk.svg",
        description: "Supports startups and founders. Its Melbourne hub houses the MLAI space where local teams meet and build.",
      },
    ],
  },
  {
    id: "community",
    title: "Community partners",
    entries: [
      {
        name: "Open Build",
        url: partners + "#open-build",
        logo: base + "open-build.png",
        description: "Connects university societies with companies and communities for hackathons, workshops and longer-term partnerships.",
      },
      {
        name: "UTS Tech Society",
        url: partners + "#uts-techsoc",
        logo: base + "techsoc-event.webp",
        description: "Connects UTS students with the tech industry through hands-on projects, events and collaborations.",
      },
      {
        name: "UNSW No Code Society",
        url: partners + "#unsw-ncs",
        logo: base + "ncs-event.webp",
        description: "Helps students from any degree learn to build with no-code and AI tools through workshops and hackathons.",
      },
      {
        name: "Collage Social",
        url: partners + "#collage",
        logo: base + "collage-event.png",
        description: "Helps students discover events across Sydney universities and gives societies tools to organise and promote them.",
      },
      {
        name: "Macquarie AI & Data Science Society",
        url: partners + "#mqais",
        logo: base + "mqais.webp",
        description: "A student-led community connecting AI and data science learners with real projects, workshops and industry.",
      },
    ],
  },
];
