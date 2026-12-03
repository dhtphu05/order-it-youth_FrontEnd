import Image from "next/image"
import { campaign2027Artwork } from "./content"
import "./floating-art.css"

export function CampaignFloatingArt() {
  const { cloud, foliage } = campaign2027Artwork

  return (
    <div className="xtn27-flight xtn27-flight--hero" aria-hidden="true">
      {cloud && (
        <div className="xtn27-flight-cloud">
          <Image
            src={cloud}
            alt=""
            fill
            sizes="(max-width: 760px) 78vw, (max-width: 1490px) 53vw, 784px"
          />
        </div>
      )}
      {foliage && (
        <div className="xtn27-flight-foliage">
          <Image src={foliage} alt="" fill sizes="(max-width: 760px) 35vw, 336px" />
        </div>
      )}
    </div>
  )
}
