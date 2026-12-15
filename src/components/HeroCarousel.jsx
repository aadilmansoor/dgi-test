"use client";

import { useEffect, useRef, useState } from "react";
import { getCollection } from "@/lib/firestore";

// Built-in clips, used when the dashboard has no hero videos (or Firestore
// fails): 1080p for desktop and 720p for phones.
const builtInClips = (res) =>
  Array.from({ length: 11 }, (_, i) => `/videos/hero/${res}/${String(i + 1).padStart(2, "0")}.webm`);

// Firebase Storage's download endpoint takes 2-3s just to answer, every
// request; the same object on storage.googleapis.com answers in well under a
// second. Objects in this bucket are publicly readable, so play the fast URL
// and keep the original, which carries an access token, to fall back to if
// that ever stops being true.
const fastUrl = (url) => {
  const m = /^https:\/\/firebasestorage\.googleapis\.com\/v0\/b\/([^/]+)\/o\/([^?]+)/.exec(url || "");
  if (!m) return url;
  const path = decodeURIComponent(m[2]).split("/").map(encodeURIComponent).join("/");
  return `https://storage.googleapis.com/${m[1]}/${path}`;
};

// What the hero plays, in order of preference:
//   1. the video uploaded in the dashboard (the "single" doc), on its own
//   2. the split clips in "hero_videos", in their set order
//   3. the built-in clips shipped with the site
// Phones get the smaller mobileUrl copy when there is one. The poster is the
// first clip's own saved frame (thumbUrl), shown while that clip loads; if it
// has none there is no poster (black), so it can never show a wrong frame.
async function loadClips(isMobile) {
  try {
    const docs = await getCollection("hero_videos");

    // A video uploaded from the dashboard replaces the clips entirely.
    const pick = (d) => (isMobile && d.mobileUrl) || d.url;
    const result = (docs, thumb) => ({
      urls: docs.map((d) => fastUrl(pick(d))),
      originals: docs.map(pick),
      poster: thumb ? { url: fastUrl(thumb), original: thumb } : null,
    });

    const uploaded = docs.find((d) => d.single && d.active && d.url);
    if (uploaded) return result([uploaded], uploaded.thumbUrl);

    const clips = docs
      .filter((d) => d.url && !d.single)
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
    if (clips.length) return result(clips, clips[0].thumbUrl);
  } catch {}
  const urls = builtInClips(isMobile ? 720 : 1080);
  return { urls, originals: urls, poster: null };
}

// Home hero: the clips play one after another, pinned behind the page while
// the content scrolls up over it.
//
// Two <video> slots take turns: while one plays, the next clip is already
// loading in the other, hidden one. When a clip ends, the next one cuts in
// straight away, so consecutive clips play as one continuous shot and the
// browser never has to blank a video while it loads a new file. If the next
// clip isn't ready yet, the current one holds its last frame until it is.
export default function HeroCarousel() {
  const slotARef = useRef(null);
  const slotBRef = useRef(null);
  const [front, setFront] = useState(0);         // slot on top
  const [behind, setBehind] = useState(null);     // previous slot, kept a moment under the cut
  const [started, setStarted] = useState(false);  // first clip is playing
  const [poster, setPoster] = useState(null);     // first clip's frame, shown while it loads
  const [loaderGone, setLoaderGone] = useState(false); // loading screen has faded out
  const [gaveUp, setGaveUp] = useState(false);    // clip is taking too long; show the page anyway
  const ready = started || gaveUp;

  useEffect(() => {
    const slots = [slotARef.current, slotBRef.current];
    const isMobile = window.matchMedia("(max-width: 767px)").matches;
    let clips = [];
    let originals = [];
    let cancelled = false;
    const clipIn = [0, 1];  // clip index loaded in each slot
    let frontSlot = 0;
    let switching = false;
    let queueTimer;

    const load = (slot, clip) => {
      clipIn[slot] = clip;
      slots[slot].src = clips[clip];
      slots[slot].load();
    };

    const swap = () => {
      if (switching) return;
      const back = 1 - frontSlot;
      const next = slots[back];
      // Not buffered yet: wait for it (the playing clip holds its last frame)
      if (next.readyState < 3) {
        next.addEventListener("canplay", swap, { once: true });
        return;
      }
      switching = true;
      next.currentTime = 0;
      next.play().catch(() => {});
      const old = frontSlot;
      frontSlot = back;
      setBehind(old); // its last frame stays underneath until the new clip has painted
      setFront(back);

      // Then queue the clip after next in the slot that just finished
      queueTimer = setTimeout(() => {
        setBehind(null);
        slots[old].pause();
        load(old, (clipIn[back] + 1) % clips.length);
        switching = false;
      }, 150);
    };

    // The fast URL relies on the bucket staying publicly readable. If it ever
    // doesn't, fall back to the original token URL rather than show nothing.
    const failed = (slot) => () => {
      const original = originals[clipIn[slot]];
      if (!original || slots[slot].src === original) return;
      slots[slot].src = original;
      slots[slot].load();
      if (slot === frontSlot) slots[slot].play().catch(() => {});
    };

    const listeners = slots.map((v, slot) => {
      const ended = () => {
        if (slot === frontSlot) swap();
      };
      const error = failed(slot);
      v.addEventListener("ended", ended);
      v.addEventListener("error", error);
      return () => {
        v.removeEventListener("ended", ended);
        v.removeEventListener("error", error);
        v.removeEventListener("canplay", swap);
      };
    });

    loadClips(isMobile).then((loaded) => {
      if (cancelled) return;
      setPoster(loaded.poster);
      clips = loaded.urls;
      originals = loaded.originals;
      load(0, 0);
      // One video: let it loop itself rather than cut to a second copy of the
      // same file, which would download it twice.
      slots[0].loop = clips.length === 1;
      slots[0].addEventListener("playing", () => setStarted(true), { once: true });
      slots[0].play().catch(() => {});
      if (clips.length > 1) load(1, 1);
    });

    return () => {
      cancelled = true;
      clearTimeout(queueTimer);
      listeners.forEach((off) => off());
    };
  }, []);

  // Never hold the page behind the loading screen: if the clip hasn't started
  // by now, let people in anyway (the poster is already showing behind it).
  useEffect(() => {
    const t = setTimeout(() => setGaveUp(true), 8000);
    return () => clearTimeout(t);
  }, []);

  // Scrolling while the loading screen is up would fly the hero logo into the
  // navbar before the page is even ready, so hold the page still until it goes.
  // A class on <html> rather than body.style, which Header also writes to for
  // its mobile menu.
  // The CSS stops wheel and touch scrolling; pinning to the top also undoes
  // any scrolling that happened before the page's JavaScript loaded, since the
  // loading screen is already on screen by then.
  useEffect(() => {
    if (loaderGone) return;
    const html = document.documentElement;
    const pin = () => window.scrollTo({ top: 0, behavior: "instant" });
    html.classList.add("hero-loading");
    pin();
    window.addEventListener("scroll", pin, { passive: true });
    return () => {
      html.classList.remove("hero-loading");
      window.removeEventListener("scroll", pin);
    };
  }, [loaderGone]);

  // Clips switch with a straight cut; only the very first one fades in from
  // black.
  const slotProps = (slot) => ({
    muted: true,
    playsInline: true,
    preload: "auto",
    className: "absolute inset-0 w-full h-full object-cover transition-opacity ease-linear",
    style: {
      zIndex: front === slot ? 2 : 1,
      opacity: started && (front === slot || behind === slot) ? 1 : 0,
      transitionDuration: front === slot && behind === null ? "1200ms" : "0ms",
    },
  });

  return (
    <>
    <section className="fixed inset-0 h-screen z-0 bg-black overflow-hidden">
      {/* First clip's own saved frame, shown at once while the clip loads; the
          video fades in over it. Black when the clip has no saved frame. */}
      {poster && (
        <img
          src={poster.url}
          onError={(e) => {
            if (e.currentTarget.src !== poster.original) e.currentTarget.src = poster.original;
          }}
          alt=""
          aria-hidden
          className="absolute inset-0 z-0 w-full h-full object-cover"
        />
      )}
      <video ref={slotARef} {...slotProps(0)} />
      <video ref={slotBRef} {...slotProps(1)} />

      {/* Dark overlay so the logo reads over every clip */}
      <div className="absolute inset-0 bg-black/40 pointer-events-none" />
    </section>

    {/* Branded loading screen on its own background, above everything, until
        the hero is ready. Its mark sits where AnimatedLogo's does and at the
        same size, so fading the screen out leaves the logo in place rather
        than swapping one for another. */}
    {!loaderGone && (
      <div
        aria-hidden
        onTransitionEnd={() => ready && setLoaderGone(true)}
        className={`fixed inset-0 z-[60] touch-none bg-[#0b0b0d] transition-opacity duration-700 ease-out ${
          ready ? "opacity-0 pointer-events-none" : "opacity-100"
        }`}
      >
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(114,27,36,0.38),transparent_62%)]" />
        {/* Centring lives on the wrapper: the breathing animation owns the
            img's transform. */}
        <div className="absolute inset-0 flex items-center justify-center">
          <img
            src="/images/Group 36.png"
            alt=""
            className="hero-loader-mark w-auto"
            style={{ height: "min(clamp(200px, 30vh, 380px), 40vw)" }}
          />
        </div>
      </div>
    )}
    </>
  );
}
