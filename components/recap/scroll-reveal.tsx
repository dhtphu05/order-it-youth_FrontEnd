"use client";

import { useEffect, useRef } from "react";

// Adapted from David Haz / React Bits ScrollReveal (2026), MIT + Commons Clause.
// https://reactbits.dev/text-animations/scroll-reveal — notices in docs/showcase.md.
// Native once-only word reveal keeps the GSAP engine out of mobile bundles.

export default function ScrollReveal({
  children,
  className = "",
}: {
  children: string;
  className?: string;
}) {
  const scope = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    const element = scope.current;
    if (!element) return;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const animations: Animation[] = [];
    const cancel = () => animations.forEach((animation) => animation.cancel());
    const onPreferenceChange = () => { if (media.matches) cancel(); };
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      if (media.matches) return;
      element.querySelectorAll<HTMLElement>(".scene-reveal-word").forEach((word, index) => {
        animations.push(word.animate(
          [{ opacity: 0.8, transform: "translateY(7px)" }, { opacity: 1, transform: "translateY(0)" }],
          { duration: 550, delay: index * 18, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "backwards" },
        ));
      });
    }, { rootMargin: "0px 0px -12% 0px" });
    observer.observe(element);
    media.addEventListener("change", onPreferenceChange);
    return () => {
      observer.disconnect();
      media.removeEventListener("change", onPreferenceChange);
      cancel();
    };
  }, []);
  return (
    <p ref={scope} className={`scene-scroll-reveal ${className}`}>
      <span className="sr-only">{children}</span>
      <span aria-hidden="true">
        {children.split(/(\s+)/).map((word, index) =>
          word.trim() ? (
            <span className="scene-reveal-word" key={index}>
              {word}
            </span>
          ) : (
            word
          ),
        )}
      </span>
    </p>
  );
}
