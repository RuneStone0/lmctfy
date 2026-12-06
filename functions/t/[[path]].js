// Serves the one /t.html shell for every share link.
//
// This cannot be a _redirects rewrite: Pages normalises an ".html" rewrite
// target into a 308 to /t, which drops the payload before the page can read it.
// A Function runs ahead of that normalisation and returns the shell with a 200,
// leaving window.location.pathname intact.
export async function onRequest({ request }) {
  const res = await fetch(new URL("/t.html", request.url).toString(), { headers: request.headers });
  const headers = new Headers(res.headers);
  headers.set("content-type", "text/html; charset=utf-8");
  headers.set("cache-control", "public, max-age=60");
  headers.delete("location");
  return new Response(res.body, { status: 200, headers });
}
