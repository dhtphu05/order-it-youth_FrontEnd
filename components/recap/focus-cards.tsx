"use client";

import { useState } from "react";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { recap } from "@/lib/recap-2026";

// Adapted from Aceternity UI Focus Cards: https://ui.aceternity.com/components/focus-cards.
// App-specific accessible anchors; opacity replaces blur, labels always visible.
export default function FocusCards() {
  const [focused, setFocused] = useState<number | null>(null);
  const reduced = useReducedMotion();
  return (
    <div className="scene-focus-cards" onMouseLeave={() => setFocused(null)}>
      {recap.chapters.map((chapter, index) => (
        <motion.a
          key={chapter.id}
          href={`#${chapter.id}`}
          className="scene-focus-card"
          onMouseEnter={() => setFocused(index)}
          onFocus={() => setFocused(index)}
          onBlur={() => setFocused(null)}
          animate={{
            opacity: focused !== null && focused !== index ? 0.62 : 1,
            y: !reduced && focused === index ? -5 : 0,
          }}
          transition={{ duration: 0.18 }}
        >
          <Image
            src={chapter.image.src}
            alt=""
            fill
            sizes="(max-width: 767px) 86vw, 30vw"
            placeholder="blur"
            blurDataURL={chapter.image.blurDataURL}
          />
          <span className="scene-focus-shade" />
          <span className="scene-focus-number">CHƯƠNG {chapter.number}</span>
          <span className="scene-focus-title">
            {chapter.title}
            <ArrowUpRight size={25} aria-hidden="true" />
          </span>
        </motion.a>
      ))}
    </div>
  );
}
