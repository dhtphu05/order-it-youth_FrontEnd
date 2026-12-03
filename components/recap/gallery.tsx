"use client";

import { useMemo, useRef, useState } from "react";
import Image from "next/image";
import dynamic from "next/dynamic";
import { ArrowUpRight, ImageOff } from "lucide-react";
import {
  RowsPhotoAlbum,
  type RenderImageContext,
  type RenderImageProps,
} from "react-photo-album";

import { recap, type RecapPhoto } from "@/lib/recap-2026";
import "react-photo-album/rows.css";
import "./gallery.css";

const PhotoLightbox = dynamic(() => import("./lightbox"), {
  ssr: false,
  loading: () => (
    <p className="recap-gallery__opening" role="status">
      Đang mở ảnh…
    </p>
  ),
});

const filters = [
  { id: "all", label: "Tất cả" },
  { id: "community", label: "Công trình" },
  { id: "sharing", label: "Sẻ chia" },
  { id: "connection", label: "Kết nối" },
] as const;

function GalleryImage({ photo, sizes }: { photo: RecapPhoto; sizes?: string }) {
  const [failed, setFailed] = useState(false);

  return (
    <span
      className="recap-gallery__image"
      style={{ aspectRatio: `${photo.width} / ${photo.height}` }}
    >
      {failed ? (
        <span
          className="recap-gallery__fallback"
          role="img"
          aria-label={photo.alt}
        >
          <ImageOff aria-hidden="true" />
          <span>Ảnh tạm thời chưa hiển thị</span>
        </span>
      ) : (
        <Image
          src={photo.src}
          alt={photo.alt}
          fill
          sizes={sizes}
          placeholder={photo.blurDataURL ? "blur" : "empty"}
          blurDataURL={photo.blurDataURL}
          onError={() => setFailed(true)}
        />
      )}
      <span className="recap-gallery__caption" aria-hidden="true">
        <span>{photo.caption}</span>
        <ArrowUpRight size={22} />
      </span>
    </span>
  );
}

function renderImage(
  { sizes }: RenderImageProps,
  { photo }: RenderImageContext<RecapPhoto>,
) {
  return <GalleryImage key={photo.id} photo={photo} sizes={sizes} />;
}

export default function RecapGallery() {
  const [filter, setFilter] = useState<(typeof filters)[number]["id"]>("all");
  const [index, setIndex] = useState(-1);
  const [lightboxLoaded, setLightboxLoaded] = useState(false);
  const triggerRef = useRef<HTMLElement | null>(null);
  const photos = useMemo(
    () =>
      recap.photos
        .filter((photo) => filter === "all" || photo.chapter === filter)
        .map((photo) => ({
          ...photo,
          key: photo.id,
          label: `Xem ảnh: ${photo.caption}`,
        })),
    [filter],
  );

  return (
    <section
      id="gallery"
      className="recap-gallery"
      aria-labelledby="gallery-title"
    >
      <div className="recap-gallery__inner">
        <div className="recap-gallery__heading">
          <div>
            <p className="recap-gallery__eyebrow">04 / Nhật ký bằng ảnh</p>
            <h2 id="gallery-title">
              Giữ lại
              <br />
              <em>những khoảnh khắc.</em>
            </h2>
          </div>
          <p>
            Có những điều chẳng cần nói thành lời.
            <br />
            Một nụ cười, một bàn tay, một mùa xuân ở lại.
          </p>
        </div>
        <div className="recap-gallery__toolbar">
          <div
            className="recap-gallery__filters"
            role="group"
            aria-label="Lọc ảnh theo chương"
          >
            {filters.map((item) => (
              <button
                type="button"
                key={item.id}
                aria-pressed={filter === item.id}
                onClick={() => setFilter(item.id)}
              >
                {item.label}
              </button>
            ))}
          </div>
          <span className="recap-gallery__count" role="status">
            {photos.length} khoảnh khắc
          </span>
        </div>
        <RowsPhotoAlbum
          photos={photos}
          componentsProps={{
            container: { "aria-label": "Ảnh chiến dịch Xuân tình nguyện 2026" },
          }}
          render={{ image: renderImage }}
          onClick={({ index: nextIndex, event }) => {
            triggerRef.current = event.currentTarget as HTMLElement;
            setLightboxLoaded(true);
            setIndex(nextIndex);
          }}
          targetRowHeight={(width) => (width < 600 ? 210 : 290)}
          rowConstraints={(width) => ({
            maxPhotos: width < 600 ? 1 : 3,
            singleRowMaxHeight: 420,
          })}
          spacing={(width) => (width < 600 ? 16 : 22)}
          defaultContainerWidth={1200}
          sizes={{
            size: "1280px",
            sizes: [
              { viewport: "(max-width: 767px)", size: "calc(100vw - 40px)" },
              { viewport: "(max-width: 1439px)", size: "calc(100vw - 96px)" },
            ],
          }}
        />
        <p className="recap-gallery__hint">
          Chạm vào ảnh để xem trọn vẹn. Vuốt để kể tiếp câu chuyện.
        </p>
      </div>
      {lightboxLoaded && (
        <PhotoLightbox
          photos={photos}
          index={index}
          onClose={() => setIndex(-1)}
          onExited={() => triggerRef.current?.focus({ preventScroll: true })}
        />
      )}
    </section>
  );
}
