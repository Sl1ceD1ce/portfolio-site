import { Folder } from "iconoir-react";
import { usePopupContext } from "../PopUpContext";
import { CallToAction, primaryActionStyle } from "./CallToAction";

export function Introduction() {
  return (
    <h1 className="my-[0.67em] text-[2rem] font-semibold min-[770px]:text-[4rem]">
      Hello I'm Jason!
    </h1>
  );
}

export function IntroductionInfo() {
  const { openPopup } = usePopupContext();

  return (
    <div className="mb-[1.5em]">
      <p className="text-[0.9rem] leading-snug font-normal min-[770px]:text-[1.5rem]">
        Computer Science student at UNSW building full-stack web apps, from
        React front ends to TypeScript APIs on AWS.
      </p>
      <CallToAction className="mt-4">
        <button
          type="button"
          className={`${primaryActionStyle} cursor-pointer`}
          aria-haspopup="dialog"
          aria-controls="projects-popup"
          onClick={() => openPopup("Projects")}
        >
          <Folder aria-hidden="true" className="size-5" />
          See my projects
        </button>
      </CallToAction>
    </div>
  );
}
