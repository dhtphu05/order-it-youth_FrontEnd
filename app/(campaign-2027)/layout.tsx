import type { Metadata } from "next"
import type { ReactNode } from "react"
import { ArrowUp } from "lucide-react"
import Campaign2027Header from "@/components/campaign-2027/header"
import { CampaignOrganizerMarks } from "@/components/campaign-2027/organizers"
import { campaign2027 } from "@/components/campaign-2027/content"
import { campaign2027DonationsVisible } from "@/components/campaign-2027/demo-config"
import "./campaign.css"

export const metadata: Metadata = {
  metadataBase: new URL("https://order-it-youth-front-end.vercel.app"),
  icons: { icon: campaign2027.organizerIcon },
}

export default function Campaign2027Layout({ children }: { children: ReactNode }) {
  return (
    <div className="xtn27" id="dau-trang-2027">
      <a className="xtn27-skip" href="#noi-dung-2027">Đến nội dung chính</a>
      <Campaign2027Header showDonations={campaign2027DonationsVisible} />
      {children}
      <footer className="xtn27-footer">
        <div className="xtn27-shell xtn27-footer-layout">
          <div>
            <p className="xtn27-eyebrow">{campaign2027.edition}</p>
            <p className="xtn27-footer-name">{campaign2027.name}</p>
          </div>
          <div className="xtn27-footer-organizer">
            <CampaignOrganizerMarks placement="footer" />
            <div>
              <p>{campaign2027.organizer}</p>
              <p>{campaign2027.university}</p>
            </div>
          </div>
          <a className="xtn27-text-link" href="#dau-trang-2027">
            Về đầu trang <ArrowUp size={17} aria-hidden="true" />
          </a>
        </div>
      </footer>
    </div>
  )
}
