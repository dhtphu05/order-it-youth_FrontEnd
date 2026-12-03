"use client";

import { useMemo } from "react";
import { getImageProps } from "next/image";
import { useReducedMotion } from "motion/react";
import Lightbox from "yet-another-react-lightbox";
import Captions from "yet-another-react-lightbox/plugins/captions";
import Fullscreen from "yet-another-react-lightbox/plugins/fullscreen";
import Thumbnails from "yet-another-react-lightbox/plugins/thumbnails";
import Zoom from "yet-another-react-lightbox/plugins/zoom";
import { ImageOff } from "lucide-react";

import type { RecapPhoto } from "@/lib/recap-2026";
import "yet-another-react-lightbox/styles.css";
import "yet-another-react-lightbox/plugins/captions.css";
import "yet-another-react-lightbox/plugins/thumbnails.css";

interface PhotoLightboxProps {
  photos: RecapPhoto[];
  index: number;
  onClose: () => void;
  onExited: () => void;
}

export default function PhotoLightbox({
  photos,
  index,
  onClose,
  onExited,
}: PhotoLightboxProps) {
  const reducedMotion = useReducedMotion();
  const slides = useMemo(
    () =>
      photos.map((photo) => ({
        src: photo.src,
        width: photo.width,
        height: photo.height,
        alt: photo.alt,
        description: photo.caption,
        thumbnail: getImageProps({
          src: photo.src,
          width: 144,
          height: 96,
          alt: photo.alt,
          quality: 75,
        }).props.src,
      })),
    [photos],
  );

  return (
    <Lightbox
      className="recap-lightbox"
      open={index >= 0}
      close={onClose}
      index={Math.max(index, 0)}
      slides={slides}
      plugins={[Zoom, Captions, Thumbnails, Fullscreen]}
      carousel={{ preload: 1, imageFit: "contain", padding: 24 }}
      controller={{
        aria: true,
        closeOnEscape: true,
        closeOnBackdropClick: true,
      }}
      thumbnails={{
        width: 72,
        height: 48,
        gap: 8,
        borderRadius: 0,
        border: 1,
        padding: 0,
        vignette: false,
      }}
      captions={{ descriptionTextAlign: "center", descriptionMaxLines: 3 }}
      animation={{
        fade: reducedMotion ? 0 : 180,
        swipe: reducedMotion ? 0 : 250,
        zoom: reducedMotion ? 0 : 200,
      }}
      on={{ exited: onExited }}
      render={{
        iconError: () => (
          <span className="recap-lightbox__error" role="status">
            <ImageOff aria-hidden="true" />
            Ảnh tạm thời chưa hiển thị. Bạn có thể chuyển sang ảnh kế tiếp.
          </span>
        ),
      }}
      labels={{
        Close: "Đóng ảnh",
        Next: "Ảnh kế tiếp",
        Previous: "Ảnh trước",
        "Zoom in": "Phóng to",
        "Zoom out": "Thu nhỏ",
        "Enter Fullscreen": "Xem toàn màn hình",
        "Exit Fullscreen": "Thoát toàn màn hình",
        "Show thumbnails": "Hiện ảnh thu nhỏ",
        "Hide thumbnails": "Ẩn ảnh thu nhỏ",
      }}
    />
  );
}
