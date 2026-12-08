// Everything personal on the site lives here. Swap the [placeholders] for your own details.

export const site = {
  /** Typed out by the intro garden, as if it were code. Keep it short: one or two words reads best. */
  introText: "fairychin23",

  name: "Precious Angel Miñoza",
  /** Shown in the script title on the front: "<cardTitle>'s Card". */
  cardTitle: "fairychin23",
  /** The welcome.txt pop-up in the hero. It opens with your name, major, school and class; this line follows. */
  heroIntro: "Welcome to my little corner of the internet. Have a look around, and say hi on the way out.",
  /** Caption under your photo in the hero. */
  photoCaption: "that's me",
  /** Shown in the footer copyright line. */
  year: 2026,

  // ---------- student ID card ----------
  major: "Computer Science",
  university: "Ateneo de Davao University",
  classOf: "2027",
  /** Pink italic line at the top-left of the card, like a club name. */
  clubName: "Ateneo de Davao",
  /** Swap for a real portrait in /public, e.g. "/me.jpg" (portrait, about 3:4). */
  photo: "/me.png",
  disclaimer: [
    "This card identifies a member of the Department of Computer Science.",
    "Valid for lab access, late-night debugging and free hackathon pizza.",
  ],
  back: {
    titleScript: "The",
    titleMain: "Precious",
    tag: "dev",
    credits: [
      ["Compiled With", "[Next.js]"],
      ["Debugged By", "[Coffee]", "Reviewed By", "[Rubber Duck]"],
      ["Deployed On", "[Your Host]"],
    ],
  },

  // ---------- about ----------
  about: {
    heading: "About me",
    paragraphs: [
      "[A short hello: your year, your school, and what got you into computer science.]",
      "[A line on the kind of problems you love: systems, AI, web, games, security…]",
    ],
    currently: [
      { key: "learning", value: "[Rust and operating systems]" },
      { key: "building", value: "[a compiler for a toy language]" },
      { key: "looking for", value: "[Summer 2027 software engineering internships]" },
    ],
  },

  // ---------- skills ----------
  /** Each skill is a sticker. icon is a Simple Icons slug (https://simpleicons.org, e.g. "rust", "go", "kotlin");
   *  leave it out for a lettered sticker. level is 1–5 and renders as hearts. Rename or add groups freely. */
  skills: [
    {
      group: "languages",
      items: [
        { name: "python", icon: "python", level: 5 },
        { name: "java", icon: "openjdk", level: 4 },
        { name: "typescript", icon: "typescript", level: 4 },
        { name: "c++", icon: "cplusplus", level: 3 },
        { name: "sql", level: 3 },
      ],
    },
    {
      group: "frameworks",
      items: [
        { name: "react", icon: "react", level: 4 },
        { name: "next.js", icon: "nextdotjs", level: 4 },
        { name: "pytorch", icon: "pytorch", level: 3 },
        { name: "flask", icon: "flask", level: 3 },
      ],
    },
    {
      group: "tools",
      items: [
        { name: "git", icon: "git", level: 5 },
        { name: "linux", icon: "linux", level: 4 },
        { name: "docker", icon: "docker", level: 3 },
        { name: "figma", icon: "figma", level: 3 },
      ],
    },
  ],

  // ---------- projects ----------
  projects: [
    {
      name: "[project-one]",
      blurb: "[One or two sentences: what it does, who it's for, and the most interesting technical problem you solved.]",
      tech: ["Next.js", "TypeScript", "Postgres"],
      year: "2026",
      repo: "https://github.com/",
      demo: "https://example.com/",
      image: "/placeholder/project-1.svg",
    },
    {
      name: "[project-two]",
      blurb: "[A machine learning or data project: the dataset, the model, and the result in numbers.]",
      tech: ["Python", "PyTorch", "Pandas"],
      year: "2026",
      repo: "https://github.com/",
      demo: "",
      image: "/placeholder/project-2.svg",
    },
    {
      name: "[hackathon-win]",
      blurb: "[Built in 36 hours at a hackathon. What you made, the team, and any prize.]",
      tech: ["React", "Firebase", "Gemini API"],
      year: "2025",
      repo: "https://github.com/",
      demo: "https://devpost.com/",
      image: "/placeholder/project-3.svg",
    },
    {
      name: "[systems-thing]",
      blurb: "[A lower-level project: a shell, an allocator, a ray tracer, a tiny OS.]",
      tech: ["C", "Make", "x86"],
      year: "2025",
      repo: "https://github.com/",
      demo: "",
      image: "/placeholder/project-4.svg",
    },
  ],

  // ---------- experience & education ----------
  /** kind is the little label on each entry, e.g. Work, Teaching, Hackathon, Education. Newest first. */
  experience: [
    {
      kind: "Work",
      title: "[Software Engineering Intern]",
      org: "[Company]",
      date: "Summer 2026",
      points: ["[What you built, and the stack]", "[The impact, ideally with a number]"],
    },
    {
      kind: "Teaching",
      title: "[Teaching Assistant, Data Structures]",
      org: "Ateneo de Davao University",
      date: "2025 — now",
      points: ["[Office hours, labs, grading for ~200 students]"],
    },
    {
      kind: "Hackathon",
      title: "[1st place, Some Hackathon]",
      org: "[Hackathon name]",
      date: "Oct 2025",
      points: ["[What you shipped in 36 hours]"],
    },
    {
      kind: "Education",
      title: "[B.S. Computer Science]",
      org: "Ateneo de Davao University",
      date: "2023 — 2027",
      points: ["[GPA / relevant coursework: Algorithms, Operating Systems, Machine Learning]", "[Clubs: ACM, Women in CS, …]"],
    },
  ],

  // ---------- contact ----------
  links: [
    { label: "GitHub", value: "@yourhandle", href: "https://github.com/" },
    { label: "LinkedIn", value: "in/yourname", href: "https://linkedin.com/" },
    { label: "Email", value: "you@school.edu", href: "mailto:you@school.edu" },
    { label: "Devpost", value: "yourhandle", href: "https://devpost.com/" },
  ],
  awayMessage: "away message: brb, fixing a segfault ✿",
};

// ---------- Y2K extras ----------
export const extras = {
  /** The footer hit counter starts here; each browser adds its own visits on top (decorative, not shared). */
  counterStart: 1024,
};

export type Site = typeof site;
