"use client";

import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { ChevronLeft, ChevronRight, Loader2, X } from "lucide-react";

// Full-screen image viewer: arrows / swipe to move, Esc or a click outside
// the image to close.
export default function ImageLightbox({ images, index, onIndex, onClose, alt = "" }) {
  const touchX = useRef(null);
  const count = images.length;
  const go = (step) => onIndex((index + step + count) % count);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowLeft") go(-1);
      else if (e.key === "ArrowRight") go(1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  useEffect(() => {
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = overflow;
    };
  }, []);

  const btn =
    "absolute z-10 flex items-center justify-center w-11 h-11 rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors";

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${alt} ${index + 1} of ${count}`}
      className="fixed inset-0 z-[100] bg-black flex items-center justify-center"
      onClick={onClose}
      onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        const dx = e.changedTouches[0].clientX - (touchX.current ?? 0);
        if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
      }}
    >
      {/* Sits behind the image, so it shows only until the image has loaded */}
      <Loader2 aria-hidden className="absolute w-8 h-8 text-white/50 animate-spin" />
      <img
        key={images[index]}
        src={images[index]}
        alt={`${alt} ${index + 1}`}
        className="relative max-w-[92vw] max-h-[86vh] object-contain select-none"
        onClick={(e) => e.stopPropagation()}
      />

      <span className="absolute top-5 left-5 type-small text-white/70">
        {index + 1} / {count}
      </span>
      <button type="button" aria-label="Close" className={`${btn} top-4 right-4`} onClick={onClose}>
        <X size={22} />
      </button>
      {count > 1 && (
        <>
          <button
            type="button"
            aria-label="Previous image"
            className={`${btn} left-4 top-1/2 -translate-y-1/2`}
            onClick={(e) => {
              e.stopPropagation();
              go(-1);
            }}
          >
            <ChevronLeft size={24} />
          </button>
          <button
            type="button"
            aria-label="Next image"
            className={`${btn} right-4 top-1/2 -translate-y-1/2`}
            onClick={(e) => {
              e.stopPropagation();
              go(1);
            }}
          >
            <ChevronRight size={24} />
          </button>
        </>
      )}
    </div>,
    document.body
  );
}
