"use client"

import Image from "next/image"
import { useState } from "react"

const faces = ["Mặt trước", "Mặt sau"] as const

export default function ShopProductViews({ name, images, sizes }: {
  name: string
  images: readonly [string, string]
  sizes: string
}) {
  const [face, setFace] = useState(0)

  return (
    <>
      <div className="xtn27-shop-product-image">
        <Image src={images[face]} alt={`${name} — ${faces[face].toLowerCase()}`} fill sizes={sizes} />
      </div>
      <div className="xtn27-shop-faces" role="group" aria-label={`Hai mặt của ${name}`}>
        {faces.map((label, index) => (
          <button key={label} type="button" aria-pressed={face === index} onClick={() => setFace(index)}>
            {label}
          </button>
        ))}
      </div>
    </>
  )
}
