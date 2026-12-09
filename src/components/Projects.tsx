import { useState } from "react";
import { GraduationCap, OpenNewWindow } from "iconoir-react";

import { projects } from "../data/projects";

type Project = (typeof projects)[number];

const collapsedLength = 220;

function projectImageSource(src: string) {
  if (/^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(src)) return src;

  return `${import.meta.env.BASE_URL}${src.replace(/^\.?\//, "")}`;
}

/** Trims the indentation that template literals in the data file pick up. */
function tidy(text: string) {
  return text
    .split("\n")
    .map((line) => line.trim().replace(/^-\s+/, "• "))
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

const linkFocus =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-frame";

function ProjectEntry({ title, dates, associatedWith, description, image, technologies, links }: Project) {
  const text = tidy(description);
  const isLong = text.length > collapsedLength;
  const [expanded, setExpanded] = useState(false);
  const primaryLink = links?.[0];

  return (
    <li className="min-w-0 py-5 first:pt-0 last:pb-0 wrap-anywhere">
      <h3 className="text-base font-semibold sm:text-lg">{title}</h3>

      {(dates || associatedWith) && (
        <div className="mt-0.5 flex flex-col gap-1 text-sm opacity-70">
          {dates && <p>{dates}</p>}
          {associatedWith && (
            <p className="flex items-center gap-1.5">
              <GraduationCap aria-hidden="true" className="size-4 shrink-0" />
              <span>Associated with {associatedWith}</span>
            </p>
          )}
        </div>
      )}

      {primaryLink && (
        <a
          href={primaryLink.href}
          target="_blank"
          rel="noreferrer"
          className={`mt-3 inline-flex items-center gap-1.5 rounded-full border-2 border-frame px-4 py-1 text-sm font-semibold transition-colors hover:bg-frame hover:text-panel ${linkFocus}`}
        >
          Show project
          <OpenNewWindow aria-hidden="true" className="size-4" />
          <span className="sr-only">{`: ${title} (opens in a new tab)`}</span>
        </a>
      )}

      <div className="mt-3 text-sm leading-relaxed">
        <p
          id={`${title}-description`}
          className={`whitespace-pre-line ${isLong && !expanded ? "line-clamp-3" : ""}`}
        >
          {text}
        </p>
        {isLong && (
          <button
            type="button"
            aria-expanded={expanded}
            aria-controls={`${title}-description`}
            onClick={() => setExpanded((value) => !value)}
            className={`mt-1 cursor-pointer rounded-sm font-semibold opacity-70 hover:underline hover:opacity-100 ${linkFocus}`}
          >
            {expanded ? "Show less" : "…see more"}
          </button>
        )}
      </div>

      {technologies?.length ? (
        <p className="mt-3 text-sm">
          <span className="font-semibold">Skills: </span>
          {technologies.join(" · ")}
        </p>
      ) : null}

      {image && (
        <a
          href={primaryLink?.href ?? projectImageSource(image.src)}
          target="_blank"
          rel="noreferrer"
          className={`group mt-3 flex max-w-md items-center gap-3 rounded-md ${linkFocus}`}
        >
          <img
            src={projectImageSource(image.src)}
            alt={image.alt}
            loading="lazy"
            decoding="async"
            className="aspect-video w-28 shrink-0 rounded-md border border-frame/25 object-cover sm:w-36"
          />
          <span className="min-w-0">
            <span className="block text-sm font-semibold group-hover:underline">{title}</span>
            {primaryLink && (
              <span className="block text-xs opacity-70">{new URL(primaryLink.href).hostname.replace(/^www\./, "")}</span>
            )}
          </span>
        </a>
      )}

      {links && links.length > 1 && (
        <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-2" role="list">
          {links.slice(1).map(({ label, href }) => (
            <li key={`${label}:${href}`}>
              <a
                href={href}
                target="_blank"
                rel="noreferrer"
                aria-label={`${label} for ${title}`}
                className={`rounded-sm text-sm font-medium underline decoration-2 underline-offset-4 hover:decoration-highlight ${linkFocus}`}
              >
                {label}
              </a>
            </li>
          ))}
        </ul>
      )}
    </li>
  );
}

export function Projects() {
  if (projects.length === 0) {
    return (
      <p className="rounded-md border border-dashed border-frame/35 bg-panel px-4 py-6 text-center text-sm leading-relaxed text-ink">
        I’ll share my projects here soon.
      </p>
    );
  }

  return (
    <ul
      className="divide-y divide-frame/15 rounded-md border border-frame/25 bg-panel p-4 text-ink sm:p-6"
      role="list"
    >
      {projects.map((project) => (
        <ProjectEntry key={project.title} {...project} />
      ))}
    </ul>
  );
}
