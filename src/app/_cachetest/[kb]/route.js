// Temporary: measures what the host CDN will cache. ?stream=1 sends the body
// as a stream, the way the hero proxy does; otherwise it is sent whole.
export async function GET(request, { params }) {
  const kb = Math.min(Number((await params).kb) || 0, 40000);
  const streamed = new URL(request.url).searchParams.get("stream") === "1";
  const total = kb * 1024;
  const headers = {
    "content-type": "application/octet-stream",
    "content-length": String(total),
    "cache-control": "public, max-age=31536000, s-maxage=31536000, immutable",
  };
  const chunk = new Uint8Array(65536);
  crypto.getRandomValues(chunk);

  if (!streamed) {
    const body = new Uint8Array(total);
    for (let i = 0; i < total; i += 65536) body.set(chunk.subarray(0, Math.min(65536, total - i)), i);
    return new Response(body, { headers });
  }

  let sent = 0;
  const body = new ReadableStream({
    pull(controller) {
      if (sent >= total) return controller.close();
      const n = Math.min(65536, total - sent);
      controller.enqueue(chunk.subarray(0, n));
      sent += n;
    },
  });
  return new Response(body, { headers });
}
