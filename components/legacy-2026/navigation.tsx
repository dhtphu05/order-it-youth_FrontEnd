"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import CampaignTabs from "@/components/campaign-tabs"

export default function LegacyNavigation() {
  const [isScrolled, setIsScrolled] = useState(false)

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50)
    window.addEventListener("scroll", handleScroll, { passive: true })
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  return (
    <header className={`pointer-events-none fixed z-40 flex w-full justify-center px-3 transition-all duration-300 sm:px-6 lg:px-8 ${isScrolled ? "top-3" : "top-5"}`}>
      <div className="pointer-events-auto flex flex-col items-center justify-center gap-1 rounded-[36px] border border-white/40 bg-white/35 px-2 py-2 shadow-xl backdrop-blur-2xl saturate-150 sm:h-16 sm:flex-row sm:gap-3 sm:px-6 sm:py-0">
        <Link href="/2026" className="flex items-center">
          <Image
            src="/logo.svg"
            alt="Xuân Tình Nguyện 2026 — Trang chủ"
            width={130}
            height={130}
            className="w-25 object-contain sm:w-32.5"
          />
        </Link>
        <CampaignTabs current="legacy" />
      </div>
    </header>
  )
}
