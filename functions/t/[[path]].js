// Serves the one /t.html shell for every share link.
//
// Two things make this a Function rather than a _redirects rule:
// 1. Pages normalises an ".html" target into a 308, which drops the payload
//    before the page can read window.location.pathname.
// 2. The shell must therefore be read through the assets binding, not fetched
//    from the zone: requesting /t.html over HTTP redirects to /t, which lands
//    back in this Function and loops.
export async function onRequest({ request, env }) {
  const assetUrl = new URL("/t.html", request.url);
  const res = await env.ASSETS.fetch(assetUrl.toString(), { headers: request.headers });

  const headers = new Headers(res.headers);
  headers.set("content-type", "text/html; charset=utf-8");
  headers.set("cache-control", "public, max-age=60");
  headers.delete("location");

  return new Response(res.body, { status: 200, headers });
}
