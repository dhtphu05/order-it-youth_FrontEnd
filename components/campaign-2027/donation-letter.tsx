import { ArrowDown, ArrowUpRight } from "lucide-react"
import Image from "next/image"
import { recap } from "@/lib/recap-2026"
import { campaign2027, campaign2027Artwork } from "./content"
import DonationLetterVisual from "./donation-letter-visual"
import "./donation-letter.css"

const archivePhoto = recap.chapters[1].image

export default function CampaignDonationLetter() {
  return (
    <article className="xtn27-donation-intro xtn27-letter">
      <div className="xtn27-letter-copy">
        <div className="xtn27-letter-heading">
          <Image src={campaign2027.campaignMark} alt={`Logo ${campaign2027.name}`} width={60} height={60} />
          <p>Thư ngỏ từ ban tổ chức</p>
        </div>
        <h2 className="xtn27-letter-title" id="xtn27-donation-title">
          <span>Gửi chút nắng</span>{" "}<em>về Nam Trà My</em>
        </h2>
        <p className="xtn27-letter-date">
          {campaign2027.schedule.dateLabel} <span aria-hidden="true">·</span> {campaign2027.schedule.location}
        </p>
        <div className="xtn27-letter-actions">
          <a className="xtn27-letter-cta" href="#chuyen-khoan-2027">
            Quét mã ủng hộ <ArrowDown size={17} aria-hidden="true" />
          </a>
          <a className="xtn27-text-link" href="#sao-ke">
            Xem sao kê 2027 <ArrowUpRight size={17} aria-hidden="true" />
          </a>
        </div>
      </div>
      <DonationLetterVisual
        backdrop={(
          <Image
            className="xtn27-letter-canvas"
            src="/media/campaign-2027/donation/thu-ngo-canvas-v2.webp"
            alt=""
            fill
            sizes="(max-width: 860px) 88vw, (max-width: 1180px) 46vw, 560px"
          />
        )}
        ribbon={campaign2027Artwork.ribbon && <Image src={campaign2027Artwork.ribbon} alt="" fill sizes="(max-width: 860px) 53vw, 320px" />}
        photo={(
          <>
            <div className="xtn27-letter-photo-image">
              <Image
                src={archivePhoto.src}
                alt={archivePhoto.alt}
                fill
                sizes="(max-width: 860px) 36vw, 240px"
                placeholder="blur"
                blurDataURL={archivePhoto.blurDataURL}
                style={{ objectPosition: archivePhoto.focalPoint }}
              />
            </div>
            <figcaption>Ảnh tư liệu · {recap.location}, {recap.year}</figcaption>
          </>
        )}
      />
      <div className="xtn27-letter-message">
        <p className="xtn27-letter-greeting">Kính gửi quý nhà hảo tâm, quý thầy cô, anh chị cựu sinh viên và các bạn sinh viên,</p>
        <p>
          Những ngày cận Tết, đội tình nguyện {campaign2027.name} sẽ đến Nam Trà My để thăm hỏi bà con,
          trao quà cho các em và cùng địa phương thực hiện các hoạt động cộng đồng.
        </p>
        <p>
          Ban tổ chức trân trọng mời quý vị và các bạn góp sức theo điều kiện của mình. Mỗi phần đóng góp giúp
          đội chuẩn bị thêm quà Tết, vật tư cho công trình và những buổi sinh hoạt cùng các em. Cảm ơn quý vị
          và các bạn đã tin tưởng đội tình nguyện và dành sự quan tâm cho bà con Nam Trà My.
        </p>
        <p className="xtn27-letter-signoff">
          Trân trọng,<br />
          <strong>Ban tổ chức {campaign2027.name}</strong><br />
          {campaign2027.organizer}
        </p>
      </div>
    </article>
  )
}
