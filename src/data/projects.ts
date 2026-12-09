export interface Project {
  title: string;
  /** Your role on the project, e.g. "Backend team lead". */
  role?: string;
  /** One or two sentences on the problem the project solves and who it is for. */
  summary: string;
  /** What you built and what it achieved. Lead each line with a verb and include numbers where you can. */
  highlights?: readonly string[];
  image?: { src: string; alt: string };
  technologies?: readonly string[];
  links?: readonly { label: string; href: string }[];
}

export const projects: readonly Project[] = [
  {
    title: "ServiceUNSW",
    role: "Backend team lead",
    summary:
      "UNSW services such as the Makerspace and InPlace each run on their own systems. ServiceUNSW is a student-built platform, run through UNSW's Vertically Integrated Projects program, that brings them together in one place for students and staff.",
    highlights: [
      "Led the backend team and built its REST APIs, including authentication, in TypeScript with Node.js, Express, Prisma and MySQL.",
      "Designed the AWS infrastructure and deployment architecture to scale to a potential user base of up to 70,000 UNSW students and staff.",
      "Set the team's development standards and introduced Agile workflows, Git-based code review and DevOps practices to improve coordination and code quality.",
    ],
    technologies: ["TypeScript", "Node.js", "Express", "Prisma", "MySQL", "AWS"],
    links: [
      {
        label: "About the project",
        href: "https://www.unsw.edu.au/challeng/vertically-integrated-projects/explore-vertically-integrated-projects/Service-UNSW",
      },
    ],
  },
  {
    title: "This portfolio",
    role: "Solo project",
    summary:
      "A personal site styled like a small desktop, where About and Projects open as windows you can drag, resize and close, so visitors can explore at their own pace.",
    highlights: [
      "Built draggable, resizable dialog windows from scratch with pointer events, keeping them usable by keyboard and screen readers.",
      "Added a light and dark theme that follows the visitor's system setting, and layouts that work from phones to wide monitors.",
      "Moved the styling to Tailwind CSS to cut unused CSS, and deployed it to GitHub Pages.",
    ],
    technologies: ["React", "TypeScript", "Vite", "Tailwind CSS", "GitHub Pages"],
    links: [
      { label: "Live site", href: "https://sl1ced1ce.github.io/portfolio-site/" },
      { label: "Source code", href: "https://github.com/Sl1ceD1ce/portfolio-site" },
    ],
  },
];
