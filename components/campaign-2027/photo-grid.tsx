"use client"

import { useEffect, useRef, useState, useSyncExternalStore, type KeyboardEvent, type MouseEvent } from "react"
import dynamic from "next/dynamic"
import Image from "next/image"
import { Maximize2 } from "lucide-react"
import type { RecapPhoto } from "@/lib/recap-2026"
import { canAnimatePhotoRows, startPhotoRow, subscribeToPhotoMotion } from "./photo-row-motion"

const PhotoLightbox = dynamic(() => import("@/components/recap/lightbox"), {
  ssr: false,
  loading: () => <p className="xtn27-photo-story-opening" role="status">Đang mở ảnh…</p>,
})

const photosPerRow = 4
const rowSelector = "[data-xtn27-photo-row]"
const imageSizes = "(max-width: 600px) 72vw, (max-width: 760px) 54vw, (max-width: 1360px) 33vw, 448px"
const getServerMotion = () => false

function scrollPhotoRow(event: KeyboardEvent<HTMLUListElement>) {
  if (event.target !== event.currentTarget || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
  if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return

  event.preventDefault()
  const direction = event.key === "ArrowRight" ? 1 : -1
  const row = event.currentTarget
  row.scrollLeft += direction * Math.round(row.clientWidth / 4)
}

export default function CampaignPhotoGrid({ photos }: { photos: RecapPhoto[] }) {
  const [index, setIndex] = useState(-1)
  const [lightboxLoaded, setLightboxLoaded] = useState(false)
  const [lightboxActive, setLightboxActive] = useState(false)
  const canAnimate = useSyncExternalStore(subscribeToPhotoMotion, canAnimatePhotoRows, getServerMotion)
  const photoLinks = useRef(new Map<number, HTMLAnchorElement>())
  const triggerRef = useRef<{ link: HTMLAnchorElement; index: number } | null>(null)
  const galleryRef = useRef<HTMLDivElement>(null)
  const copies = canAnimate ? ["before", null, "after"] : [null]
  const rows = Array.from({ length: Math.ceil(photos.length / photosPerRow) }, (_, rowIndex) =>
    photos.slice(rowIndex * photosPerRow, (rowIndex + 1) * photosPerRow),
  )

  useEffect(() => {
    const gallery = galleryRef.current
    if (!gallery || lightboxActive || !canAnimate) return
    const stopRows = Array.from(gallery.querySelectorAll<HTMLElement>(rowSelector), startPhotoRow)
    return () => stopRows.forEach((stop) => stop?.())
  }, [canAnimate, lightboxActive, photos.length])

  function openPhoto(event: MouseEvent<HTMLAnchorElement>, photoIndex: number) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return

    event.preventDefault()
    triggerRef.current = { link: event.currentTarget, index: photoIndex }
    setLightboxLoaded(true)
    setLightboxActive(true)
    setIndex(photoIndex)
  }

  function restorePhotoFocus() {
    const trigger = triggerRef.current
    const original = trigger && photoLinks.current.get(trigger.index)

    if (original && trigger) {
      const row = original.closest<HTMLElement>(rowSelector)
      if (row && trigger.link !== original && trigger.link.isConnected) {
        row.scrollLeft += original.getBoundingClientRect().left - trigger.link.getBoundingClientRect().left
      }
      original.focus({ preventScroll: true })
    }

    setLightboxActive(false)
  }

  return (
    <>
      <div className="xtn27-photo-story-rows" ref={galleryRef}>
        {rows.map((row, rowIndex) => (
          <ul
            key={rowIndex}
            className="xtn27-photo-story-row"
            data-xtn27-photo-row={rowIndex % 2 === 0 ? "forward" : "reverse"}
            role="list"
            aria-label={`Hàng ảnh ${rowIndex + 1}`}
            tabIndex={0}
            onKeyDown={scrollPhotoRow}
          >
            {copies.flatMap((copy) => row.map((photo, photoIndex) => {
              const galleryIndex = rowIndex * photosPerRow + photoIndex

              return (
                <li
                  key={`${copy ?? "original"}-${photo.id}`}
                  aria-hidden={copy ? true : undefined}
                  data-xtn27-photo-copy={copy ?? undefined}
                  data-xtn27-photo-original={copy ? undefined : ""}
                >
                  <figure className="xtn27-photo-story-frame">
                    <a
                      className="xtn27-photo-story-link"
                      href={photo.src}
                      aria-label={`Xem ảnh: ${photo.caption}`}
                      tabIndex={copy ? -1 : undefined}
                      ref={copy ? undefined : (link) => {
                        if (link) photoLinks.current.set(galleryIndex, link)
                        else photoLinks.current.delete(galleryIndex)
                      }}
                      onMouseDown={copy ? (event) => {
                        if (event.button === 0) event.preventDefault()
                      } : undefined}
                      onClick={(event) => openPhoto(event, galleryIndex)}
                    >
                      <Image
                        src={photo.src}
                        alt={photo.alt}
                        fill
                        loading="lazy"
                        sizes={imageSizes}
                        placeholder={photo.blurDataURL ? "blur" : "empty"}
                        blurDataURL={photo.blurDataURL}
                        style={{ objectPosition: photo.focalPoint }}
                      />
                      <span className="xtn27-photo-story-expand" aria-hidden="true">
                        <Maximize2 size={17} />
                      </span>
                    </a>
                    <figcaption>{photo.caption}</figcaption>
                  </figure>
                </li>
              )
            }))}
          </ul>
        ))}
      </div>
      {lightboxLoaded && (
        <PhotoLightbox
          photos={photos}
          index={index}
          onClose={() => setIndex(-1)}
          onExited={restorePhotoFocus}
        />
      )}
    </>
  )
}
