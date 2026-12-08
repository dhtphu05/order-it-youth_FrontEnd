"use client"

import { motion, useScroll, useSpring, useTransform } from "motion/react"
import { useRef, type ReactNode } from "react"

const letterMotion = {
  distance: { medium: 16, large: 24 },
  spring: { stiffness: 120, damping: 14 },
}

export default function DonationLetterVisual({ backdrop, photo, ribbon }: {
  backdrop: ReactNode
  photo: ReactNode
  ribbon?: ReactNode
}) {
  const scene = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: scene, offset: ["start end", "end start"] })
  const progress = useSpring(scrollYProgress, letterMotion.spring)
  const photoY = useTransform(progress, [0, 1], [letterMotion.distance.medium, -letterMotion.distance.large])
  const ribbonX = useTransform(progress, [0, 1], [-letterMotion.distance.large, letterMotion.distance.medium])

  return (
    <div className="xtn27-letter-collage" ref={scene}>
      {backdrop}
      {ribbon && (
        <motion.div className="xtn27-letter-ribbon" aria-hidden="true" style={{ x: ribbonX }}>
          {ribbon}
        </motion.div>
      )}
      <motion.figure className="xtn27-letter-photo" style={{ y: photoY }}>
        {photo}
      </motion.figure>
    </div>
  )
}
