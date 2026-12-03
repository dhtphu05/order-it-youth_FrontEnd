import Link from "next/link"

export default function CampaignTabs({ current }: { current: "legacy" | "showcase" | "2027" }) {
  return (
    <nav className="campaign-tabs" aria-label="Phiên bản chiến dịch">
      <Link href="/" aria-current={current === "legacy" ? "page" : undefined}>
        Chiến dịch 2026
      </Link>
      <Link href="/showcase-2026" aria-current={current === "showcase" ? "page" : undefined}>
        Bản tổng kết
      </Link>
      <Link href="/2027" aria-current={current === "2027" ? "page" : undefined}>
        Chiến dịch 2027
      </Link>
    </nav>
  )
}
