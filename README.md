A personal portfolio website built with React, Vite, and Tailwind CSS. Hope you enjoy what you see and let me know of any changes I should make.

## Adding projects

Add an entry to [`src/data/projects.ts`](src/data/projects.ts) with a unique `title` and a `summary` of the problem the project solves. `role`, `highlights` (one line each, starting with a verb), `technologies`, `links` and `image` are optional. For an `image`, set `src` to a path relative to `public/` or an absolute URL and describe the image in `alt`.

```ts
{
  title: "Project name",
  role: "Solo project",
  summary: "What problem it solves and who it is for.",
  highlights: ["Built X with Y, which cut Z by 40%."],
  technologies: ["React", "TypeScript"],
  links: [{ label: "Source code", href: "https://github.com/..." }],
  image: { src: "images/project.webp", alt: "Screenshot of the project dashboard" },
}
```

Contact details and the resume path live in [`src/data/contact.ts`](src/data/contact.ts).

## Planned features

- Small games that I personally enjoy. E.g. Snake?
- More options to change theme in the future?
