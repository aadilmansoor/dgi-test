// Hero media, served through the site so the host's CDN caches it.
//
// Firebase Storage sits behind no CDN and takes 2-3 seconds to answer every
// request, whatever the file size, while this site's own assets come off the
// edge in about 0.2. Streaming the object through here puts it on that edge:
// only the first visitor at each location pays the slow fetch. Upload paths
// carry a timestamp, so a new upload is a new URL and nothing has to be
// cleared when the client changes the video.

const BUCKET = process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET;

// Hero media only, and nothing that could climb out of it: this must never
// become a proxy for anything else in the bucket, or outside it.
const allowed = (segments) =>
  segments.length > 1 &&
  segments[0] === "hero_videos" &&
  segments.every((s) => s && s !== "." && s !== "..");

// Headers worth passing on. Content-Length and Content-Range must survive or
// the browser cannot seek; the validators let the CDN revalidate cheaply.
const PASS = ["content-type", "content-length", "content-range", "etag", "last-modified"];

async function serve(request, params, method) {
  const segments = (await params).path ?? [];
  if (!BUCKET) {
    console.error("Hero media: no storage bucket configured");
    return new Response("Not configured", { status: 503 });
  }
  if (!allowed(segments)) return new Response("Not found", { status: 404 });

  const url = `https://storage.googleapis.com/${BUCKET}/${segments.map(encodeURIComponent).join("/")}`;
  const range = request.headers.get("range");
  // Browsers ask for the whole file as "bytes=0-", which upstream answers with
  // a 206 that CDNs refuse to cache. Asking for no range instead gets a plain
  // 200 that they will cache, and a client that sent Range must accept one.
  // Genuine partial requests (iOS probes with "bytes=0-1" first) still pass
  // through, and Vary keeps their answers out of the cached full response.
  const whole = !range || /^bytes\s*=\s*0-\s*$/i.test(range);

  let upstream;
  try {
    // no-store: the body is streamed straight through, never held in a cache
    // here. Caching is the CDN's job, and these files are far too big for
    // Next's data cache.
    upstream = await fetch(url, {
      method,
      headers: whole ? undefined : { Range: range },
      cache: "no-store",
    });
  } catch (e) {
    console.error("Hero media: upstream fetch failed", segments.join("/"), e);
    return new Response("Upstream unavailable", { status: 502 });
  }

  if (upstream.status !== 200 && upstream.status !== 206) {
    return new Response("Not found", { status: upstream.status === 404 ? 404 : 502 });
  }

  const headers = new Headers();
  for (const name of PASS) {
    const value = upstream.headers.get(name);
    if (value) headers.set(name, value);
  }
  headers.set("accept-ranges", "bytes");
  // Safe forever: the path changes whenever the file does.
  headers.set("cache-control", "public, max-age=31536000, s-maxage=31536000, immutable");
  // Deliberately no "Vary: range". Google's CDN refuses to cache a response
  // whose Vary names a header outside its allowed set, so adding it meant this
  // route was never cached on App Hosting - measured: every request a MISS,
  // while /llms.txt with the same Next headers but no "range" gets a HIT. The
  // CDN serves byte ranges out of the cached full object itself, so nothing
  // needs guarding here.

  return new Response(method === "HEAD" ? null : upstream.body, {
    status: upstream.status,
    headers,
  });
}

export const GET = (request, { params }) => serve(request, params, "GET");
export const HEAD = (request, { params }) => serve(request, params, "HEAD");
