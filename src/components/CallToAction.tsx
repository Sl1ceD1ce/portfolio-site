import { Mail, Page } from "iconoir-react";
import type { ReactNode } from "react";
import { contact } from "../data/contact";

const baseStyle = `inline-flex min-h-11 items-center justify-center gap-2 rounded-sm border-2 border-frame px-4 py-2
  text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-frame
  motion-safe:transition-transform motion-safe:duration-150 motion-safe:ease-out motion-safe:hover:-translate-y-0.5`;
export const primaryActionStyle = `${baseStyle} bg-frame text-canvas`;
export const secondaryActionStyle = `${baseStyle} bg-panel text-ink`;

interface CallToActionProps {
  /** Extra actions placed before the resume and email links, such as a button that opens the projects. */
  children?: ReactNode;
  className?: string;
}

export function CallToAction({ children, className = "" }: CallToActionProps) {
  return (
    <div className={`flex flex-wrap gap-3 ${className}`}>
      {children}
      <a
        className={children ? secondaryActionStyle : primaryActionStyle}
        href={contact.resume}
        target="_blank"
        rel="noopener noreferrer"
      >
        <Page aria-hidden="true" className="size-5" />
        View resume
      </a>
      <a className={secondaryActionStyle} href={`mailto:${contact.email}`}>
        <Mail aria-hidden="true" className="size-5" />
        Email me
      </a>
    </div>
  );
}
