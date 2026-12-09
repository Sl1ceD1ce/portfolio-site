import { useId, useLayoutEffect, useRef, useState } from "react";
import type { PointerEvent, ReactNode } from "react";
import { ArrowDownRight, Minus, Plus, Xmark } from "iconoir-react";
import { usePopupContext } from "../PopUpContext";
import type { PopupType } from "../PopUpContext";
import { Projects } from "./Projects";
import { CallToAction } from "./CallToAction";
import { contact } from "../data/contact";

interface Position {
  x: number;
  y: number;
}

interface Frame extends Position {
  width: number;
  height: number;
}

interface WindowGesture {
  action: "move" | "resize";
  pointerId: number;
  start: Position;
  frame: Frame;
}

const initialHeights: Record<PopupType, number> = { About: 544, Projects: 408 };
const minimumWidth = 256;
const minimumHeight = 176;
const resizeStep = 64;
const sizeButtonClass = "grid size-11 shrink-0 place-items-center rounded-sm touch-manipulation cursor-pointer hover:bg-frame/10 focus-visible:outline-2 focus-visible:outline-frame aria-disabled:opacity-40 aria-disabled:cursor-default";

function getViewportBounds(padding: number): Frame {
  const { clientWidth, clientHeight } = document.documentElement;
  const viewport = window.visualViewport;
  const width = Math.min(viewport?.width ?? clientWidth, clientWidth);
  const height = Math.min(viewport?.height ?? clientHeight, clientHeight);

  return {
    x: (viewport?.offsetLeft ?? 0) + padding,
    y: (viewport?.offsetTop ?? 0) + padding,
    width: Math.max(1, width - 2 * padding),
    height: Math.max(1, height - 2 * padding),
  };
}

function fitFrame(frame: Frame, bounds: Frame): Frame {
  const width = Math.min(bounds.width, Math.max(minimumWidth, frame.width));
  const height = Math.min(bounds.height, Math.max(minimumHeight, frame.height));

  return {
    x: Math.max(bounds.x, Math.min(frame.x, bounds.x + bounds.width - width)),
    y: Math.max(bounds.y, Math.min(frame.y, bounds.y + bounds.height - height)),
    width,
    height,
  };
}

interface PopupWindowProps {
  name: PopupType;
  title: string;
  children: ReactNode;
}

function PopupWindow({ name, title, children }: PopupWindowProps) {
  const { popups, closePopup } = usePopupContext();
  const isOpen = popups[name];
  const titleId = useId();
  const popupId = `${name.toLowerCase()}-popup`;
  const panelRef = useRef<HTMLElement>(null);
  const gestureRef = useRef<WindowGesture | null>(null);
  const [frame, setFrame] = useState<Frame | null>(null);
  const [bounds, setBounds] = useState<Frame | null>(null);
  const visibleFrame = frame && bounds ? fitFrame(frame, bounds) : null;

  useLayoutEffect(() => {
    const panel = panelRef.current;
    if (!isOpen || !panel) return;

    const viewport = window.visualViewport;
    const updateBounds = () => setBounds(getViewportBounds(8));
    const viewportBounds = getViewportBounds(8);
    const initialBounds = getViewportBounds(16);
    setBounds(viewportBounds);
    setFrame((current) => {
      const openingBounds = current ? viewportBounds : initialBounds;
      const fitted = fitFrame(current ?? {
        x: openingBounds.x,
        y: openingBounds.y,
        width: 640,
        height: initialHeights[name],
      }, openingBounds);

      return {
        ...(current ?? fitted),
        x: openingBounds.x + (openingBounds.width - fitted.width) / 2,
        y: openingBounds.y + (openingBounds.height - fitted.height) / 2,
      };
    });
    panel.focus({ preventScroll: true });

    window.addEventListener("resize", updateBounds);
    viewport?.addEventListener("resize", updateBounds);
    viewport?.addEventListener("scroll", updateBounds);
    return () => {
      window.removeEventListener("resize", updateBounds);
      viewport?.removeEventListener("resize", updateBounds);
      viewport?.removeEventListener("scroll", updateBounds);
      gestureRef.current = null;
    };
  }, [isOpen, name]);

  function startGesture(event: PointerEvent<HTMLDivElement>, action: WindowGesture["action"]) {
    if (!event.isPrimary || event.button !== 0 || !visibleFrame || gestureRef.current) return;

    gestureRef.current = {
      action,
      pointerId: event.pointerId,
      start: { x: event.clientX, y: event.clientY },
      frame: visibleFrame,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
    panelRef.current?.focus({ preventScroll: true });
  }

  function moveGesture(event: PointerEvent<HTMLDivElement>) {
    const gesture = gestureRef.current;
    if (!gesture || gesture.pointerId !== event.pointerId || !bounds) return;

    const deltaX = event.clientX - gesture.start.x;
    const deltaY = event.clientY - gesture.start.y;
    const original = gesture.frame;
    const nextFrame = gesture.action === "move"
      ? { ...original, x: original.x + deltaX, y: original.y + deltaY }
      : { ...original, width: original.width + deltaX, height: original.height + deltaY };
    setFrame(fitFrame(nextFrame, bounds));
  }

  function endGesture(event: PointerEvent<HTMLDivElement>) {
    if (gestureRef.current?.pointerId === event.pointerId) gestureRef.current = null;
  }

  function resizeWindow(change: number) {
    if (!visibleFrame || !bounds) return;

    setFrame(fitFrame({
      ...visibleFrame,
      width: visibleFrame.width + change,
      height: visibleFrame.height + change,
    }, bounds));
  }

  function close() {
    closePopup(name);
    document.querySelector<HTMLButtonElement>(`[aria-controls="${popupId}"]`)?.focus({ preventScroll: true });
  }

  const canShrink = visibleFrame && bounds && (
    visibleFrame.width > Math.min(minimumWidth, bounds.width) ||
    visibleFrame.height > Math.min(minimumHeight, bounds.height)
  );
  const canGrow = visibleFrame && bounds && (
    visibleFrame.width < bounds.width || visibleFrame.height < bounds.height
  );

  return (
    <section
      ref={panelRef}
      id={popupId}
      role="dialog"
      aria-labelledby={titleId}
      tabIndex={-1}
      inert={!isOpen}
      className={`fixed top-0 left-0 z-100 flex origin-center flex-col rounded-2xl bg-panel text-ink shadow-window outline-none focus-within:z-[101]
        motion-safe:duration-200 motion-safe:ease-out
        ${isOpen
          ? "visible opacity-100 motion-safe:transition-[opacity,scale]"
          : "invisible opacity-0 motion-safe:scale-95 motion-safe:transition-[opacity,scale,visibility]"}`}
      style={visibleFrame ? {
        translate: `${visibleFrame.x}px ${visibleFrame.y}px`,
        width: visibleFrame.width,
        height: visibleFrame.height,
      } : undefined}
      onKeyDown={(event) => {
        if (event.key === "Escape") close();
      }}
    >
      <div
        className="flex shrink-0 touch-none cursor-grab items-center justify-between rounded-t-2xl bg-frame px-4 py-1.5 text-canvas select-none active:cursor-grabbing sm:px-8"
        onPointerDown={(event) => startGesture(event, "move")}
        onPointerMove={moveGesture}
        onPointerUp={endGesture}
        onPointerCancel={endGesture}
        onLostPointerCapture={endGesture}
      >
        <h2 id={titleId} className="text-base font-semibold">{title}</h2>
        <button
          type="button"
          aria-label={`Close ${name}`}
          className="-mr-2.5 grid size-11 shrink-0 cursor-pointer place-items-center rounded-sm focus-visible:outline-2 focus-visible:outline-canvas motion-safe:transition-transform motion-safe:duration-150 motion-safe:hover:scale-115"
          onPointerDown={(event) => event.stopPropagation()}
          onClick={close}
        >
          <Xmark aria-hidden="true" className="size-6" />
        </button>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        {frame && children}
      </div>

      <div className="flex shrink-0 items-center justify-end px-1">
        <button
          type="button"
          aria-label={`Make ${name} window smaller`}
          title="Make window smaller"
          aria-disabled={!canShrink}
          className={sizeButtonClass}
          onClick={() => { if (canShrink) resizeWindow(-resizeStep); }}
        >
          <Minus aria-hidden="true" className="size-5" />
        </button>
        <button
          type="button"
          aria-label={`Make ${name} window larger`}
          title="Make window larger"
          aria-disabled={!canGrow}
          className={sizeButtonClass}
          onClick={() => { if (canGrow) resizeWindow(resizeStep); }}
        >
          <Plus aria-hidden="true" className="size-5" />
        </button>
        <div
          aria-hidden="true"
          title="Drag to resize"
          className="grid size-11 shrink-0 touch-none cursor-nwse-resize place-items-center rounded-sm select-none hover:bg-frame/10"
          onPointerDown={(event) => startGesture(event, "resize")}
          onPointerMove={moveGesture}
          onPointerUp={endGesture}
          onPointerCancel={endGesture}
          onLostPointerCapture={endGesture}
        >
          <ArrowDownRight aria-hidden="true" className="size-5" />
        </div>
      </div>
    </section>
  );
}

const skills = [
  { group: "Languages", items: "TypeScript, JavaScript, Python, C, Java, HTML/CSS, shell scripting" },
  { group: "Frameworks", items: "React, Node.js, Express, Prisma, Tailwind CSS" },
  { group: "Data and infrastructure", items: "MySQL, MongoDB, AWS, Linux, Git, GitHub and GitLab" },
];

export function AboutPopup() {
  return (
    <PopupWindow name="About" title="About me">
      <div className="mb-4 flex items-center gap-4 border-b-2 border-frame/25 px-4 pt-8 pb-4 sm:gap-8 sm:px-8">
        <img
          className="aspect-square w-[15%] rounded-full object-cover"
          src={`${import.meta.env.BASE_URL}scout-cat.webp`}
          alt="cat dressed up as an attack on titan scout!"
        />
        <div className="flex flex-col gap-2 sm:gap-4">
          <h3 className="text-[1.25rem] font-semibold text-highlight sm:text-[2rem]">Jason Lukman</h3>
          <strong className="font-semibold">Computer Science student @ UNSW · Aspiring software engineer</strong>
        </div>
      </div>
      <div className="mx-4 pb-6 sm:mx-8">
        <p className="my-4">
          I'm a Computer Science student at UNSW (2024 to 2027) keeping a
          distinction average. I enjoy building web software end to end, and
          I care most about making it reliable and easy for people to use.
        </p>
        <p className="my-4">
          Right now I lead the backend team on{" "}
          <strong>ServiceUNSW</strong>, a platform being built for up to 70,000
          UNSW students and staff, where I design the APIs and the AWS
          infrastructure and set the team's development practices. Before
          that, tutoring HSC maths and chemistry and working in retail taught
          me to explain things clearly and work well in a team.
        </p>

        <h4 className="mt-6 mb-2 font-semibold">What I work with</h4>
        <dl className="grid gap-x-4 gap-y-1 text-sm sm:grid-cols-[max-content_1fr]">
          {skills.map(({ group, items }) => (
            <div key={group} className="contents">
              <dt className="font-semibold">{group}</dt>
              <dd className="mb-2 sm:mb-0">{items}</dd>
            </div>
          ))}
        </dl>

        <h4 className="mt-6 mb-2 font-semibold">Outside of code</h4>
        <p className="text-sm">
          Long distance running and the gym, watching the NBA and playing
          basketball, Valorant and CS2, and fish 🐟.
        </p>

        <div className="mt-6 rounded-md border-2 border-frame p-4">
          <h4 className="font-semibold">Let's work together</h4>
          <p className="mt-1 text-sm">
            I'm looking for software engineering internships and graduate
            roles. Have a look at my resume, or email me at{" "}
            <a className="font-medium text-highlight underline" href={`mailto:${contact.email}`}>
              {contact.email}
            </a>.
          </p>
          <CallToAction className="mt-4" />
        </div>
      </div>
    </PopupWindow>
  );
}

export function ProjectsPopup() {
  return (
    <PopupWindow name="Projects" title="Projects">
      <div className="mx-4 pt-4 sm:mx-8">
        <Projects />
      </div>
    </PopupWindow>
  );
}
