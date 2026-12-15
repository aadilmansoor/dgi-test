// Temporary: probes what the host CDN will cache. ?gcs=1 reproduces the hero
// proxy exactly - fetch that many KB from Storage, stream it back as a 200.
const OBJ =
  "https://storage.googleapis.com/dginteriors-a4435.firebasestorage.app/hero_videos/single/hero-1080.mp4";

export async function GET(request, { params }) {
  const kb = Math.min(Number((await params).kb) || 0, 40000);
  const total = kb * 1024;
  const headers = {
    "content-type": "video/mp4",
    "content-length": String(total),
    "cache-control": "public, max-age=31536000, s-maxage=31536000, immutable",
  };

  if (new URL(request.url).searchParams.get("gcs") === "1") {
    const upstream = await fetch(OBJ, {
      headers: { Range: `bytes=0-${total - 1}` },
      cache: "no-store",
    });
    return new Response(upstream.body, { headers });
  }

  const chunk = new Uint8Array(65536);
  crypto.getRandomValues(chunk);
  const body = new Uint8Array(total);
  for (let i = 0; i < total; i += 65536) body.set(chunk.subarray(0, Math.min(65536, total - i)), i);
  return new Response(body, { headers });
}
