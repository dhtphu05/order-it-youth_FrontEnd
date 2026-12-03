import Image from "next/image"
import { ArrowDown, ArrowDownRight } from "lucide-react"
import { campaign2027Artwork } from "./content"
import { campaign2027Program } from "./program"
import "./program-section.css"

export default function CampaignProgram() {
  const { heading, description, photoCredit, chapters } = campaign2027Program
  const { cloud, foliage, landscape, ribbon } = campaign2027Artwork
  const chapterArtwork = {
    "cong-trinh": { src: foliage, sizes: "(max-width: 760px) 40vw, 272px" },
    "se-chia": { src: ribbon, sizes: "(max-width: 760px) 84vw, (max-width: 1300px) 64vw, 832px" },
    "ket-noi": { src: cloud, sizes: "(max-width: 760px) 75vw, (max-width: 1340px) 54vw, 720px" },
  }

  return (
    <section className="xtn27-program" id="hoat-dong" aria-labelledby="hoat-dong-2027-title" data-xtn27-art-stop>
      {landscape && (
        <div className="xtn27-program-landscape" aria-hidden="true">
          <Image src={landscape} alt="" fill sizes="100vw" />
        </div>
      )}
      <div className="xtn27-shell xtn27-program-inner">
        <div className="xtn27-program-heading" data-xtn27-reveal>
          <h2 id="hoat-dong-2027-title" className="xtn27-section-title">{heading}</h2>
          <p>{description}</p>
        </div>

        <nav className="xtn27-program-nav" aria-label="Các nhóm hoạt động 2027">
          <ul>
            {chapters.map(({ id, label }) => (
              <li key={id}>
                <a href={`#${id}`}>
                  {label} <ArrowDownRight aria-hidden="true" size={19} />
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="xtn27-program-chapters">
        {chapters.map(({ id, label, headline, description, actions, photo }) => {
          const { src, sizes } = chapterArtwork[id]

          return (
            <article className="xtn27-program-chapter" key={id} id={id} aria-labelledby={`${id}-title`} data-xtn27-program-chapter>
              {src && (
                <div className="xtn27-program-motif" data-xtn27-program-art aria-hidden="true">
                  <Image src={src} alt="" fill sizes={sizes} />
                </div>
              )}
              <div className="xtn27-shell xtn27-program-chapter-inner">
                <div className="xtn27-program-copy" data-xtn27-reveal>
                  <div>
                    <p className="xtn27-eyebrow">{label}</p>
                    <h3 id={`${id}-title`}>{headline}</h3>
                    <p className="xtn27-program-description">{description}</p>
                  </div>
                  <ul className="xtn27-program-actions">
                    {actions.map((action) => <li key={action}>{action}</li>)}
                  </ul>
                </div>
                <figure className="xtn27-program-photo" data-xtn27-reveal>
                  <div className="xtn27-program-photo-frame">
                    <Image
                      src={photo.src}
                      alt={photo.alt}
                      fill
                      sizes={id === "ket-noi" ? "(max-width: 1400px) 91vw, 1264px" : "(max-width: 760px) 90vw, (max-width: 1300px) 52vw, 730px"}
                      placeholder="blur"
                      blurDataURL={photo.blurDataURL}
                      style={{ objectPosition: photo.focalPoint }}
                    />
                  </div>
                  <figcaption><strong>{photoCredit}</strong><span>{photo.caption}</span></figcaption>
                </figure>
              </div>
            </article>
          )
        })}
      </div>

      <div className="xtn27-shell xtn27-program-end">
        <a className="xtn27-text-link xtn27-program-next" href="#nhin-lai-2026">
          Xem dấu ấn 2026 <ArrowDown aria-hidden="true" size={18} />
        </a>
      </div>
    </section>
  )
}
