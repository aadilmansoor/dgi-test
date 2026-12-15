// Temporary: measures the host CDN's maximum cacheable response size.
// Random bytes, so compression cannot flatter the result.
export async function GET(request, { params }) {
  const kb = Math.min(Number((await params).kb) || 0, 40000);
  const body = new Uint8Array(kb * 1024);
  for (let i = 0; i < body.length; i += 65536) {
    crypto.getRandomValues(body.subarray(i, Math.min(i + 65536, body.length)));
  }
  return new Response(body, {
    headers: {
      "content-type": "application/octet-stream",
      "cache-control": "public, max-age=31536000, s-maxage=31536000, immutable",
    },
  });
}
