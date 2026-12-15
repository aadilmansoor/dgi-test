// Temporary: measures the host CDN's maximum cacheable response size.
export async function GET(request, { params }) {
  const kb = Math.min(Number((await params).kb) || 0, 40000);
  return new Response(new Uint8Array(kb * 1024), {
    headers: {
      "content-type": "application/octet-stream",
      "cache-control": "public, max-age=31536000, s-maxage=31536000, immutable",
    },
  });
}
