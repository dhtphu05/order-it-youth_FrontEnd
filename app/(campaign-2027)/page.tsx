import type { Metadata } from "next"
import Image, { getImageProps } from "next/image"
import Link from "next/link"
import { ArrowDown, ArrowUpRight, CalendarDays, Heart, MapPin } from "lucide-react"
import { recap, type RecapPhoto } from "@/lib/recap-2026"
import Donation2027 from "@/components/campaign-2027/donation"
import CampaignDonationDemo from "@/components/campaign-2027/donation-demo"
import CampaignDonationLetter from "@/components/campaign-2027/donation-letter"
import { campaign2027Demo, campaign2027DonationsVisible } from "@/components/campaign-2027/demo-config"
import { campaign2027, campaign2027Artwork } from "@/components/campaign-2027/content"
import CampaignCountdown from "@/components/campaign-2027/countdown"
import CampaignOrganizers, { CampaignOrganizerCredit } from "@/components/campaign-2027/organizers"
import { CampaignQuestions, CampaignRoute } from "@/components/campaign-2027/participation"
import CampaignProgram from "@/components/campaign-2027/program-section"
import CampaignPhotoStory from "@/components/campaign-2027/photo-story"
import CampaignVideoRecap from "@/components/campaign-2027/video-recap"
import CampaignShop from "@/components/campaign-2027/shop"
import CampaignDonationLedger from "@/components/campaign-2027/ledger"
import CampaignRouteTransition from "@/components/campaign-2027/route-transition"
import CampaignScrollMotion from "@/components/campaign-2027/scroll-motion"
import CampaignArtHandoff from "@/components/campaign-2027/art-handoff"
import { CampaignFloatingArt } from "@/components/campaign-2027/floating-art"

const title = `${campaign2027.name} — ${campaign2027.edition}`
const { dateLabel, location } = campaign2027.schedule
const description = `${campaign2027.tagline}. ${campaign2027.edition} diễn ra ngày ${dateLabel} tại ${location}.`
const socialArtwork = campaign2027Artwork.poster?.src ?? campaign2027Artwork.landscape
const editionTitle = `Chiến dịch ${campaign2027.edition}`

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/" },
  openGraph: {
    title,
    description,
    locale: "vi_VN",
    type: "website",
    ...(socialArtwork ? { images: [socialArtwork] } : {}),
  },
}

function HeroLandscape({ src, mobileSrc }: { src: string; mobileSrc?: string }) {
  const common = { alt: "", fill: true, sizes: "100vw", quality: 85 } as const
  const { props: desktop } = getImageProps({
    ...common,
    src,
    fetchPriority: "high",
    loading: "eager",
  })
  const mobile = mobileSrc ? getImageProps({ ...common, src: mobileSrc }).props : null

  return (
    <picture className="xtn27-hero-landscape">
      {mobile && <source media="(max-width: 760px)" srcSet={mobile.srcSet} sizes={mobile.sizes} />}
      <img {...desktop} alt="" />
    </picture>
  )
}

function HeroTitle() {
  const { editionWordmark, wordmarkLead, wordmarkTrail, taglineWordmark } = campaign2027Artwork
  const hasWordmark = Boolean(wordmarkLead && wordmarkTrail)

  return (
    <>
      <p className={editionWordmark ? "xtn27-hero-year xtn27-hero-year--artwork" : "xtn27-eyebrow xtn27-hero-year"}>
        {editionWordmark ? (
          <Image {...editionWordmark} alt={editionTitle} sizes="(max-width: 760px) 82vw, 480px" loading="eager" />
        ) : editionTitle}
      </p>
      <h1 id="tieu-de-2027" className={hasWordmark ? "xtn27-wordmark xtn27-wordmark--artwork" : "xtn27-wordmark"}>
        {wordmarkLead && wordmarkTrail ? (
          <>
            <span className="sr-only">{campaign2027.name}</span>
            <Image
              {...wordmarkLead}
              className="xtn27-wordmark-lead"
              alt=""
              sizes="(max-width: 760px) 91vw, (max-width: 1200px) 68vw, 800px"
              loading="eager"
              quality={85}
            />
            <Image
              {...wordmarkTrail}
              className="xtn27-wordmark-trail"
              alt=""
              sizes="(max-width: 760px) 91vw, (max-width: 1200px) 68vw, 800px"
              loading="eager"
              quality={85}
            />
          </>
        ) : (
          <><span className="xtn27-wordmark-lead">Dệt Nắng</span>{" "}<span className="xtn27-wordmark-trail">Miền Quế</span></>
        )}
      </h1>
      <p className={taglineWordmark ? "xtn27-tagline xtn27-tagline--artwork" : "xtn27-tagline"}>
        {taglineWordmark ? (
          <Image {...taglineWordmark} alt={campaign2027.tagline} sizes="(max-width: 760px) 88vw, 580px" loading="eager" />
        ) : campaign2027.tagline}
      </p>
    </>
  )
}

function ArchivePhoto({ photo, main = false }: { photo: RecapPhoto; main?: boolean }) {
  return (
    <figure className={main ? "xtn27-archive-photo xtn27-archive-photo-main" : "xtn27-archive-photo"}>
      <div className="xtn27-archive-image">
        <Image
          src={photo.src}
          alt={photo.alt}
          fill
          sizes={main ? "(max-width: 760px) 92vw, (max-width: 1280px) 55vw, 760px" : "(max-width: 760px) 46vw, (max-width: 1280px) 34vw, 400px"}
          placeholder="blur"
          blurDataURL={photo.blurDataURL}
          style={{ objectPosition: photo.focalPoint }}
        />
      </div>
      <figcaption>{photo.caption}</figcaption>
    </figure>
  )
}

export default function Campaign2027Page() {
  const { landscape, landscapeMobile, stone } = campaign2027Artwork

  return (
    <CampaignRouteTransition>
      <main id="noi-dung-2027" tabIndex={-1} data-xtn27-motion-root>
        <CampaignScrollMotion />
        <CampaignArtHandoff />
        {campaign2027DonationsVisible && (
          <a className="xtn27-pill xtn27-fixed-donation" href="#ung-ho">
            <Heart size={18} aria-hidden="true" /> Ủng hộ chiến dịch
          </a>
        )}
        <div className="xtn27-opening">
          <section className="xtn27-hero" aria-labelledby="tieu-de-2027">
            {landscape && <HeroLandscape src={landscape} mobileSrc={landscapeMobile} />}
            <div className="xtn27-hero-glow" aria-hidden="true" />
            <div className="xtn27-shell xtn27-hero-inner">
              <div className="xtn27-hero-content">
                <CampaignOrganizerCredit />
                <HeroTitle />
                <div className="xtn27-hero-details">
                  <a className="xtn27-hero-schedule" href="#lo-trinh">
                    <span><CalendarDays size={16} aria-hidden="true" /> {dateLabel}</span>
                    <span><MapPin size={16} aria-hidden="true" /> {location}</span>
                  </a>
                  <CampaignCountdown />
                </div>
                <div className="xtn27-hero-actions">
                  <a href={campaign2027DonationsVisible ? "#ung-ho" : "#gian-hang"} className="xtn27-pill">
                    {campaign2027DonationsVisible ? "Ủng hộ 2027" : "Xem gian hàng"} <ArrowUpRight aria-hidden="true" size={19} />
                  </a>
                  <a href="#chien-dich" className="xtn27-text-link">
                    Khám phá chiến dịch <ArrowDown aria-hidden="true" size={17} />
                  </a>
                </div>
              </div>
            </div>
            <div className="xtn27-hero-mist" aria-hidden="true" />
            <CampaignFloatingArt />
          </section>
          <section id="chien-dich" className="xtn27-intro" aria-labelledby="gioi-thieu-2027" data-xtn27-art-stop>
            {stone && (
              <div className="xtn27-intro-stone" aria-hidden="true">
                <Image src={stone} alt="" fill sizes="(max-width: 760px) 42vw, 26vw" />
              </div>
            )}
            <div className="xtn27-shell xtn27-intro-layout" data-xtn27-stagger>
              <div>
                <p className="xtn27-eyebrow">Câu chuyện chiến dịch</p>
                <h2 className="xtn27-section-title" id="gioi-thieu-2027">
                  Gửi chút nắng đến bản làng
                </h2>
              </div>
              <div className="xtn27-intro-copy">
                <p>
                  <strong>Dệt Nắng Miền Quế</strong> là chiến dịch Xuân Tình Nguyện 2027
                  của {campaign2027.organizer}, {campaign2027.university}.
                </p>
                <p>
                  Tiếp nối chuyến đi A Lưới năm 2026, chúng mình sẽ đến <strong>{location}</strong> vào
                  ngày <strong>{dateLabel}</strong> để góp sức cho công trình cộng đồng, gửi quà Tết và
                  dành thời gian học, chơi cùng các em.
                </p>
                <a className="xtn27-text-link" href="#hoat-dong">
                  Xem hoạt động dự kiến <ArrowDown aria-hidden="true" size={17} />
                </a>
              </div>
            </div>
          </section>
        </div>
        {campaign2027DonationsVisible && (
          campaign2027Demo ? <CampaignDonationDemo /> : <Donation2027 letter={<CampaignDonationLetter />} />
        )}
        <CampaignShop />
        <CampaignProgram />
        <section id="nhin-lai-2026" className="xtn27-archive" aria-labelledby="ky-uc-2026" data-xtn27-art-stop>
          {landscape && (
            <div className="xtn27-archive-sky" aria-hidden="true">
              <Image src={landscape} alt="" fill sizes="100vw" />
            </div>
          )}
          <div className="xtn27-shell">
            <div className="xtn27-archive-heading" data-xtn27-reveal>
              <div>
                <p className="xtn27-eyebrow">Nhìn lại 2026 · A Lưới</p>
                <h2 className="xtn27-section-title" id="ky-uc-2026">
                  Gùi xuân, gieo bản nhỏ
                </h2>
              </div>
              <div className="xtn27-archive-note">
                <p>
                  Những bức ảnh và dấu ấn từ chuyến đi A Lưới
                  ngày 31.01–01.02.2026.
                </p>
                <Link href="/showcase-2026" className="xtn27-text-link">
                  Xem bản tổng kết 2026 <ArrowUpRight size={18} aria-hidden="true" />
                </Link>
              </div>
            </div>
            <div className="xtn27-archive-grid" data-xtn27-stagger>
              <ArchivePhoto photo={recap.hero} main />
              <ArchivePhoto photo={recap.chapters[0].image} />
              <ArchivePhoto photo={recap.chapters[1].image} />
            </div>
            <dl className="xtn27-stats" aria-label="Dấu ấn chiến dịch 2026" data-xtn27-stagger>
              {recap.stats.map(({ value, label }) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
        <CampaignPhotoStory />
        <CampaignVideoRecap />
        <div className="xtn27-scene-bridge" aria-hidden="true" />
        <CampaignOrganizers />
        <CampaignRoute />
        {campaign2027DonationsVisible && <CampaignDonationLedger demo={campaign2027Demo} />}
        <CampaignQuestions />
      </main>
    </CampaignRouteTransition>
  )
}
