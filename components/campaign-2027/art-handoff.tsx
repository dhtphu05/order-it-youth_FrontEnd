import Image from "next/image"
import { campaign2027Artwork } from "./content"
import "./art-handoff.css"

const art = [
  { kind: "cloud", src: campaign2027Artwork.cloud, sizes: "(max-width: 584px) 74vw, (max-width: 760px) 432px, (max-width: 1080px) 63vw, 680px" },
  { kind: "ribbon", src: campaign2027Artwork.ribbon, sizes: "(max-width: 580px) 80vw, (max-width: 760px) 464px, (max-width: 1260px) 66vw, 832px" },
  { kind: "foliage", src: campaign2027Artwork.foliage, sizes: "(max-width: 760px) 21vw, (max-width: 1140px) 14vw, 160px" },
] as const

export default function CampaignArtHandoff() {
  return (
    <div className="xtn27-art-stage" data-xtn27-art-stage aria-hidden="true">
      <div className="xtn27-art-flight" data-xtn27-art-flight>
        {art.map(({ kind, src, sizes }) => src && (
          <div key={kind} className={`xtn27-art-layer xtn27-art-layer--${kind}`} data-xtn27-art={kind}>
            <div className="xtn27-art-image">
              <Image src={src} alt="" fill sizes={sizes} draggable={false} />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
