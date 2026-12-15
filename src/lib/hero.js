// The home page's hero video, read on the server so the <video> can carry its
// src in the first HTML the browser receives. Doing this in the browser cost
// about 0.85s: the page had to load its JavaScript, hydrate, and only then ask
// Firestore what to play.
//
// Firestore's REST API rather than the client SDK, so this stays a plain
// cached fetch with no SDK to initialise on the server.

const PROJECT = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;

// Built-in clips, used when the dashboard has nothing (or Firestore fails).
const builtIn = (res) =>
  Array.from({ length: 11 }, (_, i) => `/videos/hero/${res}/${String(i + 1).padStart(2, "0")}.webm`);

// Firebase Storage takes 2-3s to answer every request and has no CDN in front
// of it. /hero-media streams the same object through this site instead, so the
// host's CDN serves it from an edge. The original URL, which carries an access
// token, is kept to fall back to if the proxy ever fails.
export const fastUrl = (url) => {
  const m = /^https:\/\/firebasestorage\.googleapis\.com\/v0\/b\/[^/]+\/o\/([^?]+)/.exec(url || "");
  if (!m) return url;
  const path = decodeURIComponent(m[1]).split("/").map(encodeURIComponent).join("/");
  return `/hero-media/${path}`;
};

const str = (doc, field) => doc.fields?.[field]?.stringValue || "";
const bool = (doc, field) => doc.fields?.[field]?.booleanValue === true;
const num = (doc, field) => Number(doc.fields?.[field]?.integerValue ?? 0);

const sources = (docs, field, fallbackField) => {
  const originals = docs.map((d) => str(d, field) || str(d, fallbackField));
  return { urls: originals.map(fastUrl), originals };
};

// { desktop, mobile } — each { urls, originals }. Phones get the smaller
// mobileUrl copy when a clip has one.
export async function getHeroSources() {
  try {
    const res = await fetch(
      `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents/hero_videos?pageSize=60`,
      // A dashboard upload shows up within a minute without rebuilding.
      { next: { revalidate: 60 } },
    );
    if (res.ok) {
      const docs = (await res.json()).documents || [];

      // A video uploaded from the dashboard replaces the clips entirely.
      const uploaded = docs.find((d) => bool(d, "single") && bool(d, "active") && str(d, "url"));
      const chosen = uploaded
        ? [uploaded]
        : docs
            .filter((d) => str(d, "url") && !bool(d, "single"))
            .sort((a, b) => num(a, "order") - num(b, "order"));

      if (chosen.length) {
        return {
          desktop: sources(chosen, "url"),
          mobile: sources(chosen, "mobileUrl", "url"),
        };
      }
    }
  } catch (e) {
    // The hero falls back to the built-in clips; never block the page on this.
    console.error("Hero sources: could not read Firestore", e);
  }
  const desktop = { urls: builtIn(1080), originals: builtIn(1080) };
  return { desktop, mobile: { urls: builtIn(720), originals: builtIn(720) } };
}
