"use client";

import type { RefObject } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export default function JourneySceneEngine({ scope }: { scope: RefObject<HTMLElement | null> }) {
  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add(
        "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
        () => {
          const panels = gsap.utils.toArray<HTMLElement>(
            ".scene-journey-panel",
            scope.current,
          );
          const images = gsap.utils.toArray<HTMLElement>(
            ".scene-journey-frame",
            scope.current,
          );
          const visual = scope.current?.querySelector(".scene-journey-visual");
          const flow = scope.current?.querySelector(".scene-journey-flow");
          if (!visual || !flow) return;
          scope.current?.classList.add("scene-journey-enhanced");
          gsap.set(images.slice(1), { autoAlpha: 0 });
          ScrollTrigger.create({
            trigger: flow,
            start: "top top+=110",
            end: "bottom bottom-=50",
            pin: visual,
            pinSpacing: false,
            invalidateOnRefresh: true,
          });
          panels.slice(1).forEach((panel, index) => {
            gsap.fromTo(
              images[index + 1],
              { autoAlpha: 0, scale: 1.045 },
              {
                autoAlpha: 1,
                scale: 1,
                ease: "none",
                scrollTrigger: {
                  trigger: panel,
                  start: "top 85%",
                  end: "top 40%",
                  scrub: 0.4,
                  invalidateOnRefresh: true,
                },
              },
            );
          });
          return () =>
            scope.current?.classList.remove("scene-journey-enhanced");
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
