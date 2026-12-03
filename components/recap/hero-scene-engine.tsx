"use client";

import type { RefObject } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export default function HeroSceneEngine({ scope }: { scope: RefObject<HTMLElement | null> }) {
  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add(
        "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
        () => {
          gsap
            .timeline({
              scrollTrigger: {
                trigger: scope.current,
                start: "top top",
                end: "+=55%",
                pin: true,
                scrub: 0.7,
                invalidateOnRefresh: true,
                refreshPriority: 1,
              },
            })
            .fromTo(
              ".scene-hero-photo",
              { clipPath: "inset(0% 3% 0% 3%)" },
              { clipPath: "inset(0% 0% 0% 0%)", ease: "none" },
              0,
            )
            .to(".scene-hero-title", { y: -42, opacity: 0.35, ease: "none" }, 0)
            .fromTo(
              ".scene-hero-image",
              { scale: 1.08 },
              { scale: 1, ease: "none" },
              0,
            );
        },
      );
      ScrollTrigger.sort();
      ScrollTrigger.refresh();
      return () => media.revert();
    },
    { scope },
  );
  return null;
}
