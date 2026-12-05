"use client"

import { ArrowUpRight, Menu, ShoppingBag } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { type KeyboardEvent, useEffect, useRef, useState } from "react"
import CampaignTabs from "@/components/campaign-tabs"
import { campaign2027 } from "./content"

type Section = (typeof campaign2027.links)[number]["id"]

export default function Campaign2027Header({ showDonations }: { showDonations: boolean }) {
  const pathname = usePathname()
  const isLanding = pathname === "/"
  const [active, setActive] = useState<Section | null>(null)
  const menu = useRef<HTMLDetailsElement>(null)

  useEffect(() => {
    if (!isLanding) return
    let frame: number | undefined
    const sections = campaign2027.links.map(({ id }) => ({
      id,
      node: document.getElementById(id),
    }))
    const update = () => {
      frame = undefined
      const line = 150
      let current: Section | null = null
      for (const { id, node } of sections) {
        if (node && node.getBoundingClientRect().top <= line) current = id
      }
      setActive(current)
    }
    const schedule = () => {
      if (frame === undefined) frame = requestAnimationFrame(update)
    }

    schedule()
    window.addEventListener("scroll", schedule, { passive: true })
    window.addEventListener("resize", schedule)
    return () => {
      window.removeEventListener("scroll", schedule)
      window.removeEventListener("resize", schedule)
      if (frame !== undefined) cancelAnimationFrame(frame)
    }
  }, [isLanding])

  function closeMenu(event?: KeyboardEvent<HTMLDetailsElement>) {
    if (event && event.key !== "Escape") return
    if (!menu.current?.open) return
    menu.current.open = false
    if (event) menu.current.querySelector("summary")?.focus()
  }

  const landingPath = isLanding ? "" : "/"
  const backTransition = isLanding ? undefined : ["campaign-back"]
  const sectionLinks = campaign2027.links.filter(({ id }) => id !== "ung-ho" && (showDonations || id !== "sao-ke"))
  const desktopLinks = sectionLinks.filter(({ id }) => id !== "chien-dich" && id !== "nhin-lai-2026" && id !== "lo-trinh")
  const sectionLink = ({ id, label }: (typeof campaign2027.links)[number], close = false) => (
    <Link
      key={id}
      className={id === "gian-hang" ? "xtn27-header-shop" : undefined}
      href={`${landingPath}#${id}`}
      transitionTypes={backTransition}
      aria-current={isLanding && active === id ? "location" : undefined}
      onClick={close ? () => closeMenu() : undefined}
    >
      {id === "gian-hang" && <ShoppingBag size={15} aria-hidden="true" />} {label}
    </Link>
  )

  return (
    <header className="xtn27-header">
      <Link href={`${landingPath}#dau-trang-2027`} transitionTypes={backTransition} className="xtn27-brand">
        <Image
          src={campaign2027.campaignMark}
          className="xtn27-brand-icon"
          alt=""
          width={108}
          height={108}
          sizes="40px"
          loading="eager"
        />
        <span>Dệt Nắng <span>Miền Quế</span></span>
      </Link>
      <nav className="xtn27-desktop-sections" aria-label="Nội dung chiến dịch">
        {desktopLinks.map((link) => sectionLink(link))}
      </nav>
      <div className="xtn27-season"><CampaignTabs current="2027" /></div>
      {showDonations && (
        <Link className="xtn27-header-cta" href={`${landingPath}#ung-ho`} transitionTypes={backTransition} aria-current={isLanding && active === "ung-ho" ? "location" : undefined}>
          Ủng hộ 2027 <ArrowUpRight size={16} aria-hidden="true" />
        </Link>
      )}
      <details className="xtn27-mobile-menu" ref={menu} onKeyDown={closeMenu}>
        <summary aria-label="Mục trên trang"><Menu size={21} aria-hidden="true" /></summary>
        <nav aria-label="Nội dung chiến dịch">
          {sectionLinks.map((link) => sectionLink(link, true))}
        </nav>
      </details>
    </header>
  )
}
