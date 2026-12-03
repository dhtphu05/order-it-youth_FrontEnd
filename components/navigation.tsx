"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Menu } from "lucide-react";
import { useRef, useState } from "react";
import CampaignTabs from "@/components/campaign-tabs";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

const links = [
  { id: "journey", label: "Hành trình" },
  { id: "gallery", label: "Khoảnh khắc" },
  { id: "donation-ledger", label: "Người đồng hành" },
];

export default function Navigation() {
  const [open, setOpen] = useState(false);
  const menuDestination = useRef<string | null>(null);
  const isShowcase = usePathname() === "/showcase-2026";
  const SectionLink = isShowcase ? "a" : Link;
  const sectionHref = (id: string) =>
    isShowcase ? `#${id}` : id === "journey" ? "/showcase-2026#journey" : `/2026#${id}`;
  return (
    <header
      className={`recap-navigation ${isShowcase ? "recap-navigation--showcase" : "recap-navigation--transaction"}`}
    >
      <Link
        href={isShowcase ? "/showcase-2026" : "/2026"}
        className="recap-brand"
        aria-label="Xuân Tình Nguyện 2026 — Trang chủ"
      >
        <Image
          src="/media/recap-2026/partner-logos.webp"
          alt=""
          width={178}
          height={52}
          sizes="(max-width: 767px) 132px, 178px"
          className="recap-partner-logos"
        />
      </Link>
      {isShowcase && <CampaignTabs current="showcase" />}
      <nav className="recap-desktop-nav" aria-label="Điều hướng chính">
        {links.map((link) => (
          <SectionLink key={link.id} href={sectionHref(link.id)}>
            {link.label}
          </SectionLink>
        ))}
      </nav>
      <SectionLink href={sectionHref("donation-ledger")} className="recap-nav-cta">
        Tra cứu chứng nhận <ArrowUpRight size={15} aria-hidden="true" />
      </SectionLink>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger className="recap-mobile-menu" aria-label="Mở menu">
          <Menu size={22} />
        </SheetTrigger>
        <SheetContent
          className="recap-menu-sheet"
          onCloseAutoFocus={(event) => {
            const destination = menuDestination.current;
            menuDestination.current = null;
            if (!destination) return;
            event.preventDefault();
            requestAnimationFrame(() => {
              const target = document.getElementById(destination);
              if (!target) return;
              target.scrollIntoView({ behavior: "instant", block: "start" });
              target.setAttribute("tabindex", "-1");
              target.focus({ preventScroll: true });
            });
          }}
        >
          <SheetHeader>
            <SheetTitle>Hành trình mùa xuân</SheetTitle>
            <SheetDescription>Xuân Tình Nguyện 2026</SheetDescription>
          </SheetHeader>
          <nav
            aria-label="Điều hướng điện thoại"
            className="recap-mobile-links"
          >
            {links.map((link, index) => (
              <SectionLink
                key={link.id}
                href={sectionHref(link.id)}
                onClick={() => {
                  menuDestination.current = isShowcase ? link.id : null;
                  setOpen(false);
                }}
              >
                <span>0{index + 1}</span>
                {link.label}
                <ArrowUpRight size={20} />
              </SectionLink>
            ))}
            {!isShowcase && (
              <Link href="/my-orders" onClick={() => setOpen(false)}>
                Đơn hàng của tôi <ArrowUpRight size={20} />
              </Link>
            )}
          </nav>
          <p className="recap-menu-note">
            Gùi xuân. Gieo bản nhỏ.
            <br />
            Một hành trình, thật nhiều yêu thương.
          </p>
        </SheetContent>
      </Sheet>
    </header>
  );
}
