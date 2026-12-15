// Temporary: finds the largest response the host CDN will cache. Sends the
// same headers the hero proxy does, so the answer applies to it.
export async function GET(request, { params }) {
  const kb = Math.min(Number((await params).kb) || 0, 40000);
  const total = kb * 1024;
  const chunk = new Uint8Array(65536);
  crypto.getRandomValues(chunk);
  const body = new Uint8Array(total);
  for (let i = 0; i < total; i += 65536) body.set(chunk.subarray(0, Math.min(65536, total - i)), i);
  return new Response(body, {
    headers: {
      "content-type": "video/mp4",
      "content-length": String(total),
      "accept-ranges": "bytes",
      "cache-control": "public, max-age=31536000, s-maxage=31536000, immutable",
      vary: "range",
    },
  });
}
