"use client";

import { useRef } from "react";
import Image from "next/image";
import dynamic from "next/dynamic";
import { useDesktopScene } from "./use-desktop-scene";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { recap } from "@/lib/recap-2026";

const HeroSceneEngine = dynamic(() => import("./hero-scene-engine"), { ssr: false });

export default function Hero() {
  const scope = useRef<HTMLElement>(null);
  const desktopScene = useDesktopScene();

  return (
    <section
      ref={scope}
      id="top"
      className="scene-hero scene-hero-art"
      aria-labelledby="recap-hero-title"
    >
      <Image
        className="scene-hero-landscape"
        src="/media/recap-2026/background.webp"
        alt=""
        fill
        sizes="100vw"
        loading="eager"
      />
      <div className="scene-hero-art-wash" />
      <div className="scene-hero-art-kicker recap-wrap">
        <span>IT YOUTH · XUÂN TÌNH NGUYỆN 2026</span>
        <span>A LƯỚI · NHỮNG NGÀY CÙNG NHAU</span>
      </div>
      <div className="scene-hero-art-body recap-wrap">
        <div className="scene-hero-title scene-hero-art-title">
          <span className="scene-art-pretitle">
            Một chuyến đi. Một mùa thương.
          </span>
          <h1 id="recap-hero-title" className="sr-only">
            Gùi xuân, gieo bản nhỏ — Xuân tình nguyện 2026
          </h1>
          <Image
            className="scene-campaign-art"
            src="/media/recap-2026/campaign-title.webp"
            alt=""
            width={1400}
            height={940}
            preload
            fetchPriority="high"
            sizes="(max-width: 767px) 92vw, 52vw"
          />
          <p className="scene-art-subtitle">
            Xuân đã qua, yêu thương còn ở lại.
          </p>
        </div>
        <div className="scene-hero-scrapbook">
          <div className="scene-hero-photo">
            <Image
              src={recap.hero.src}
              alt={recap.hero.alt}
              fill
              sizes="(max-width: 767px) 88vw, 41vw"
              placeholder="blur"
              blurDataURL={recap.hero.blurDataURL}
              className="scene-hero-image"
              style={{ objectPosition: recap.hero.focalPoint || "center" }}
            />
            <div className="scene-hero-photo-shade" />
            <a
              href="#gallery"
              className="scene-hero-photo-link"
              aria-label="Xem nhật ký bằng ảnh"
            >
              <span>NHẬT KÝ BẰNG ẢNH</span>
              <ArrowUpRight aria-hidden="true" size={23} />
            </a>
          </div>
          <span className="scene-art-photo-caption">
            A Lưới, mùa xuân 2026 ♡
          </span>
          <div className="scene-hero-memory">
            <Image
              src={recap.intro.src}
              alt={recap.intro.alt}
              fill
              sizes="(max-width: 767px) 29vw, 15vw"
              placeholder="blur"
              blurDataURL={recap.intro.blurDataURL}
            />
            <span>Một nụ cười, một mùa xuân.</span>
          </div>
          <span className="scene-art-tape" aria-hidden="true" />
        </div>
      </div>
      <div className="scene-hero-art-bottom recap-wrap">
        <div>
          <span>NHÌN LẠI MÙA XUÂN 2026</span>
          <p>
            {recap.location} <span aria-hidden="true">·</span> {recap.dates}
          </p>
        </div>
        <a href="#journey">
          Mở lại hành trình <ArrowDown size={17} aria-hidden="true" />
        </a>
      </div>
      {desktopScene && <HeroSceneEngine scope={scope} />}
    </section>
  );
}
