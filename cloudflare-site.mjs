export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      return new Response('Method Not Allowed', { status: 405, headers: { Allow: 'GET, HEAD' } });
    }
    if (url.pathname === '/index.html') {
      url.pathname = '/';
      return Response.redirect(url.toString(), 301);
    }
    if (url.pathname === '/admin') {
      url.pathname = '/admin/';
      return Response.redirect(url.toString(), 301);
    }
    if (url.pathname.endsWith('/')) {
      url.pathname += 'index.html';
      const asset = await env.ASSETS.fetch(new Request(url, request));
      if (asset.status !== 404) return asset;
    }
    const asset = await env.ASSETS.fetch(request);
    if (asset.status !== 404) return asset;
    url.pathname = '/404.html';
    const page = await env.ASSETS.fetch(new Request(url, request));
    if (page.ok) return new Response(page.body, { status: 404, headers: page.headers });
    return new Response('Not Found', { status: 404 });
  }
};
