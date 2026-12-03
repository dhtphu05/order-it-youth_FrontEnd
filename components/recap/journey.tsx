"use client";

import { useRef } from "react";
import Image from "next/image";
import dynamic from "next/dynamic";
import { useDesktopScene } from "./use-desktop-scene";
import { ArrowDownRight } from "lucide-react";
import { recap } from "@/lib/recap-2026";
import FocusCards from "./focus-cards";

const JourneySceneEngine = dynamic(() => import("./journey-scene-engine"), { ssr: false });

export default function Journey() {
  const scope = useRef<HTMLElement>(null);
  const desktopScene = useDesktopScene();

  return (
    <section
      ref={scope}
      id="journey"
      className="scene-journey"
      aria-labelledby="recap-journey-title"
    >
      <div className="recap-wrap">
        <div className="scene-section-label">
          <span>02 / HÀNH TRÌNH</span>
          <span>BA CHƯƠNG — MỘT TẤM LÒNG</span>
        </div>
        <div className="scene-journey-heading">
          <h2 id="recap-journey-title">
            Những nơi đã đến.
            <br />
            <span>Những điều ở lại.</span>
          </h2>
          <ArrowDownRight size={56} strokeWidth={1} aria-hidden="true" />
        </div>
        <FocusCards />
        <div className="scene-journey-flow">
          <div className="scene-journey-visual" aria-hidden="true">
            {recap.chapters.map((chapter, index) => (
              <div
                className="scene-journey-frame"
                key={chapter.id}
                style={{ zIndex: index + 1 }}
              >
                <Image
                  src={chapter.image.src}
                  alt=""
                  fill
                  sizes="48vw"
                  placeholder="blur"
                  blurDataURL={chapter.image.blurDataURL}
                  style={{
                    objectPosition: chapter.image.focalPoint || "center",
                  }}
                />
                <div className="scene-journey-image-caption">
                  <span>
                    {chapter.number} / {chapter.eyebrow}
                  </span>
                  <span>XTN {recap.year}</span>
                </div>
              </div>
            ))}
          </div>
          <div className="scene-journey-panels">
            {recap.chapters.map((chapter) => (
              <article
                key={chapter.id}
                id={chapter.id}
                className="scene-journey-panel"
                aria-labelledby={`${chapter.id}-title`}
              >
                <div className="scene-mobile-chapter-photo">
                  <Image
                    src={chapter.image.src}
                    alt={chapter.image.alt}
                    fill
                    sizes="(max-width: 767px) 90vw, 80vw"
                    placeholder="blur"
                    blurDataURL={chapter.image.blurDataURL}
                  />
                </div>
                <span className="scene-chapter-number">{chapter.number}</span>
                <p className="scene-eyebrow">{chapter.eyebrow}</p>
                <h3 id={`${chapter.id}-title`}>{chapter.title}</h3>
                <p className="scene-chapter-description">
                  {chapter.description}
                </p>
                <ul>
                  {chapter.details.map((detail) => (
                    <li key={detail}>{detail}</li>
                  ))}
                </ul>
                <a className="scene-text-link" href="#gallery">
                  Xem những khoảnh khắc{" "}
                  <ArrowDownRight size={16} aria-hidden="true" />
                </a>
              </article>
            ))}
          </div>
        </div>
      </div>
      {desktopScene && <JourneySceneEngine scope={scope} />}
    </section>
  );
}
