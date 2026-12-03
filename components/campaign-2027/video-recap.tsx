import { ArrowUpRight } from "lucide-react"
import "./video-recap.css"

const videoId = "QPV-jBv8Uio"
const heading = "Video recap Xuân Tình Nguyện 2026"

export default function CampaignVideoRecap() {
  return (
    <section className="xtn27-video-recap" id="video-recap-2026" aria-labelledby="video-recap-2026-title">
      <div className="xtn27-shell">
        <div className="xtn27-video-recap-heading" data-xtn27-reveal>
          <div>
            <p className="xtn27-eyebrow">Gùi xuân, gieo bản nhỏ</p>
            <h2 className="xtn27-section-title" id="video-recap-2026-title">{heading}</h2>
          </div>
          <a
            className="xtn27-text-link"
            href={`https://www.youtube.com/watch?v=${videoId}`}
            target="_blank"
            rel="noreferrer"
          >
            Mở trên YouTube <ArrowUpRight aria-hidden="true" size={18} />
          </a>
        </div>
        <iframe
          className="xtn27-video-recap-player"
          src={`https://www.youtube.com/embed/${videoId}`}
          title="Xuân Tình Nguyện 2026 – Gùi xuân, gieo bản nhỏ"
          width={1322}
          height={744}
          loading="lazy"
          allow="encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
        />
      </div>
    </section>
  )
}
