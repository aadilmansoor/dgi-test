"use client";

import { useEffect, useRef, useState } from "react";
import { getCollection } from "@/lib/firestore";

// Home hero: the video set in the dashboard (hero_videos/single), pinned
// behind the page while the content scrolls up over it. It streams, so it
// starts playing before it has fully downloaded, and loops. Phones get the
// smaller mobileUrl copy when there is one.
export default function HeroCarousel() {
  const videoRef = useRef(null);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    const isMobile = window.matchMedia("(max-width: 767px)").matches;
    let cancelled = false;

    getCollection("hero_videos")
      .then((docs) => {
        const hero = docs.find((d) => d.single && d.url);
        if (cancelled || !hero) return;
        video.src = (isMobile && hero.mobileUrl) || hero.url;
        video.play().catch(() => {});
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section className="fixed inset-0 h-screen z-0 bg-black overflow-hidden">
      <video
        ref={videoRef}
        muted
        loop
        playsInline
        preload="auto"
        onPlaying={() => setStarted(true)}
        className="absolute inset-0 w-full h-full object-cover transition-opacity duration-[1200ms] ease-linear"
        style={{ opacity: started ? 1 : 0 }}
      />

      {/* Dark overlay so the logo reads over the video */}
      <div className="absolute inset-0 bg-black/40 pointer-events-none" />
    </section>
  );
}
