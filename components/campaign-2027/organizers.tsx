import Image from "next/image"
import { campaign2027, campaign2027Artwork } from "./content"
import "./organizers.css"

const organizerMarks = [
  { name: "IT Faculty", src: "/media/campaign-2027/canva/it-faculty.webp", size: 224 },
  { name: "IT Media", src: "/media/campaign-2027/canva/it-media.webp", size: 224 },
  { name: campaign2027.name, src: campaign2027.campaignMark, size: 108 },
] as const

const marks = [
  { name: "Bách khoa Đà Nẵng", src: "/media/campaign-2027/canva/bach-khoa-da-nang.webp", size: 224 },
  { name: "Đoàn Trường", src: "/media/campaign-2027/canva/doan-truong.webp", size: 224 },
  ...organizerMarks,
] as const

export function CampaignOrganizerMarks({ placement }: { placement: "hero" | "footer" }) {
  const hero = placement === "hero"

  return (
    <span className={hero ? "xtn27-organizer-credit-marks" : "xtn27-footer-marks"} aria-hidden={hero || undefined}>
      {marks.map(({ name, src, size }) => (
        <Image
          key={name}
          src={src}
          alt={hero ? "" : name}
          width={size}
          height={size}
          sizes={hero ? "(max-width: 600px) 36px, 40px" : "36px"}
          loading={hero ? "eager" : "lazy"}
        />
      ))}
    </span>
  )
}

export function CampaignOrganizerCredit() {
  return (
    <a className="xtn27-organizer-credit" href="#ban-to-chuc">
      <CampaignOrganizerMarks placement="hero" />
      <span className="xtn27-organizer-credit-text">
        <strong>{campaign2027.organizer}</strong>
        <span>{campaign2027.university}</span>
      </span>
    </a>
  )
}

export default function CampaignOrganizers() {
  return (
    <section id="ban-to-chuc" className="xtn27-organizers" aria-labelledby="ban-to-chuc-title" data-xtn27-art-stop>
      {campaign2027Artwork.ribbon && (
        <div className="xtn27-organizers-ribbon" aria-hidden="true">
          <Image
            src={campaign2027Artwork.ribbon}
            alt=""
            fill
            sizes="(max-width: 760px) 80vw, 480px"
          />
        </div>
      )}
      <div className="xtn27-shell xtn27-organizers-layout" data-xtn27-stagger>
        <div>
          <p className="xtn27-eyebrow">{campaign2027.edition}</p>
          <h2 className="xtn27-section-title" id="ban-to-chuc-title">Ban tổ chức</h2>
          <p className="xtn27-organizers-name">{campaign2027.organizer}</p>
          <p className="xtn27-organizers-university">{campaign2027.university}</p>
        </div>
        <ul className="xtn27-organizers-marks" aria-label="Nhận diện chiến dịch">
          {organizerMarks.map(({ name, src, size }) => (
            <li key={name}>
              <Image src={src} alt="" width={size} height={size} sizes="108px" />
              <span>{name}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
