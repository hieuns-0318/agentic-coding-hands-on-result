"use client";

/**
 * KudosGallery — image thumbnail row for the feed variant of KudosCard.
 *
 * Client component: presentational thumbnails carry an onClick that
 * prevents navigation (lightbox out of scope).
 *
 * Renders up to MAX_VISIBLE (5) thumbnails from an array of image URLs.
 *
 * MoMorph design values (screen MaZUn5xHXZ, spec C.3.6):
 *   Thumbnail: 88×88px, border 1px solid #998C5F, border-radius 18px, object-fit cover
 *   Gallery row: flex row, gap 16px
 */

import Image from "next/image";

interface KudosGalleryProps {
  images: string[];
}

const MAX_VISIBLE = 5;

export function KudosGallery({ images }: KudosGalleryProps) {
  if (images.length === 0) return null;

  const visible = images.slice(0, MAX_VISIBLE);

  return (
    <div className="kudos-gallery" aria-label="Image gallery">
      {visible.map((src, idx) => (
        <a
          key={idx}
          href="#"
          className="kudos-gallery__thumb-link"
          onClick={(e) => e.preventDefault()}
          aria-label={`Image ${idx + 1}`}
          tabIndex={0}
        >
          <Image
            src={src}
            alt={`Gallery image ${idx + 1}`}
            width={88}
            height={88}
            className="kudos-gallery__thumb"
          />
        </a>
      ))}
    </div>
  );
}
