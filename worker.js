// 字幕搜尋中轉：只轉迅雷同射手網搜尋，俾 kamangkw.github.io 個頁讀到。
// 唔儲存任何 Key，射手網 Token 由個頁即時傳入，轉完即棄。
// 迅雷結果快取一日，第二次搜同一套快好多。
const ALLOWED_ORIGIN = 'https://kamangkw.github.io';
const ROUTES = {
  '/xunlei': 'https://api-shoulei-ssl.xunlei.com/oracle/subtitle',
  '/assrt/search': 'https://api.assrt.net/v1/sub/search',
  '/assrt/detail': 'https://api.assrt.net/v1/sub/detail',
};

export default {
  async fetch(request, env, ctx) {
    const cors = {
      'Access-Control-Allow-Origin': ALLOWED_ORIGIN,
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Access-Control-Allow-Headers': 'Accept',
      'Vary': 'Origin',
    };
    if (request.method === 'OPTIONS') return new Response(null, { headers: cors });
    if (request.method !== 'GET') return new Response('Method not allowed', { status: 405, headers: cors });

    const url = new URL(request.url);
    const target = ROUTES[url.pathname];
    if (!target) return new Response('Not found', { status: 404, headers: cors });

    const cacheable = url.pathname === '/xunlei';
    const cache = caches.default;
    if (cacheable) {
      const hit = await cache.match(request);
      if (hit) return hit;
    }

    const upstream = new URL(target);
    upstream.search = url.search;
    const res = await fetch(upstream, { headers: { 'Accept': 'application/json' } });
    const body = await res.text();
    const response = new Response(body, {
      status: res.status,
      headers: {
        ...cors,
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': cacheable && res.ok ? 'public, max-age=86400' : 'no-store',
      },
    });
    if (cacheable && res.ok) ctx.waitUntil(cache.put(request, response.clone()));
    return response;
  },
};
