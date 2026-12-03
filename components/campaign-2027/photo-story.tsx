import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import { recap } from "@/lib/recap-2026"
import CampaignPhotoGrid from "./photo-grid"
import "./photo-story.css"

const selectedIds = [
  "photo-31", "photo-04", "photo-12",
  "photo-05", "photo-15", "photo-08",
  "photo-18", "photo-23", "photo-27",
  "photo-21", "photo-29", "photo-28",
]

const archivePhotos = selectedIds.flatMap((id) => {
  const photo = recap.photos.find((item) => item.id === id)
  return photo ? [photo] : []
})

export default function CampaignPhotoStory() {
  return (
    <section className="xtn27-photo-story" id="khoanh-khac" aria-labelledby="khoanh-khac-title" data-xtn27-art-stop>
      <div className="xtn27-shell">
        <div className="xtn27-photo-story-heading" data-xtn27-reveal>
          <div>
            <p className="xtn27-eyebrow">Ảnh tư liệu · Xuân Tình Nguyện 2026</p>
            <h2 className="xtn27-section-title" id="khoanh-khac-title">Khoảnh khắc từ A Lưới</h2>
          </div>
          <Link href="/showcase-2026#gallery" className="xtn27-text-link">
            Xem trọn bộ ảnh 2026 <ArrowUpRight size={18} aria-hidden="true" />
          </Link>
        </div>
      </div>
      <CampaignPhotoGrid photos={archivePhotos} />
    </section>
  )
}
