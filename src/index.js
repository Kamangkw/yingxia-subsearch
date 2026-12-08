// 中文字幕快搜 — Cloudflare Worker
//
// 手機用：打開網頁 → 打片名 → 揀一條中文字幕 → 複製連結 → 貼入映匣「Add Subtitles from Address」。
//
// 為什麼要 Worker：SubDL 的 API 沒有 CORS，瀏覽器讀不到；而且 API key 不能出現在複製給
// 映匣的連結裡。Worker 用伺服器端的 key 抓字幕，再把位元組串回，連結只含 Worker 自己的位址。
//
// 部署：
//   npx wrangler deploy
//   npx wrangler secret put SUBDL_KEY      # 你的 SubDL API key
//
// 路由：
//   GET /                     網頁
//   GET /api/search?q=片名     搜尋（回 JSON，每條帶一個 /d/ 連結）
//   GET /d/<token>            把該條字幕的 zip 串回（映匣貼這個）

const SUBDL_API = 'https://api.subdl.com/api/v1/subtitles';
const SUBDL_DL = 'https://dl.subdl.com';
const UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

/** SubDL 只收 ISO 639-1 兩字母。 */
function apiLanguage(tag) {
  const s = String(tag || '').toLowerCase();
  if (s.startsWith('zh')) return 'ZH';
  if (s.startsWith('en')) return 'EN';
  if (s.startsWith('ja')) return 'JA';
  if (s.startsWith('ko')) return 'KO';
  return s.split('-')[0].toUpperCase();
}

function bcp47(code, lang, release) {
  const c = String(code || '').toUpperCase();
  const tail = `${lang || ''} ${release || ''}`;
  if (c === 'ZH') return /cht|繁|traditional|\btc\b|big5/i.test(tail) ? 'zh-Hant' : 'zh-Hans';
  if (c === 'EN') return 'en';
  if (c === 'JA') return 'ja';
  if (c === 'KO') return 'ko';
  return c ? c.toLowerCase() : '';
}

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  });

/** base64url，用來把 SubDL 的下載路徑藏進 Worker 連結（不含 API key）。 */
function encodeToken(path) {
  return btoa(path).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function decodeToken(token) {
  if (!/^[A-Za-z0-9_-]+$/.test(token)) return '';
  const padded = token.replace(/-/g, '+').replace(/_/g, '/');
  let text;
  try {
    text = atob(padded + '='.repeat((4 - (padded.length % 4)) % 4));
  } catch {
    return '';
  }
  // 只准 SubDL 的下載路徑，防止這個 Worker 被當成任意代理。
  return /^\/subtitle\/[\w-]+(?:\.zip)?$/.test(text) ? text : '';
}

async function search(request, env) {
  const url = new URL(request.url);
  const q = (url.searchParams.get('q') || '').trim();
  if (!q) return json({ error: 'missing q' }, 400);
  const key = env.SUBDL_KEY;
  if (!key) return json({ error: 'server has no SubDL key' }, 500);

  const type = url.searchParams.get('type') === 'tv' ? 'tv' : 'movie';
  const season = url.searchParams.get('season');
  const episode = url.searchParams.get('episode');
  const langs = (url.searchParams.get('langs') || 'ZH')
    .split(',')
    .map(apiLanguage)
    .filter(Boolean)
    .slice(0, 2);

  const out = [];
  const seen = new Set();
  const ask = async (params) => {
    const pairs = new URLSearchParams({ api_key: key, ...params });
    const response = await fetch(`${SUBDL_API}?${pairs}`, { headers: { 'user-agent': UA } });
    if (!response.ok) return [];
    let data;
    try {
      data = await response.json();
    } catch {
      return [];
    }
    return Array.isArray(data.subtitles) ? data.subtitles : [];
  };

  for (const language of langs) {
    const base = { type, languages: language };
    if (type === 'tv' && season && episode) {
      base.season_number = season;
      base.episode_number = episode;
    }
    let list = await ask({ ...base, film_name: q });
    if (!list.length) list = await ask({ ...base, file_name: q });
    for (const item of list) {
      if (!item || typeof item.url !== 'string') continue;
      // API 給的 url 帶 api_key；只留路徑，換成我們自己的 token。
      const path = String(item.url).split('?')[0];
      if (!/^\/subtitle\/[\w-]+(?:\.zip)?$/.test(path)) continue;
      if (seen.has(path)) continue;
      seen.add(path);
      const release = String(item.release_name || item.name || 'SubDL').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
      out.push({
        token: encodeToken(path),
        title: release,
        language: bcp47(item.language, item.lang, release),
        season: Number(item.season) > 0 ? Number(item.season) : null,
        episode: Number(item.episode) > 0 ? Number(item.episode) : null,
        hi: item.hi === true,
        author: item.author || '',
      });
      if (out.length >= 40) break;
    }
    if (out.length >= 40) break;
  }

  const rank = (c) => (c.language === 'zh-Hans' || c.language === 'zh-Hant' ? 0 : c.language === 'en' ? 1 : 2);
  out.sort((a, b) => rank(a) - rank(b));
  return json({ query: q, count: out.length, results: out });
}

/** 用伺服器端的 API key 抓那條 zip，把位元組原樣串回。 */
async function download(token, env) {
  const path = decodeToken(token);
  if (!path) return new Response('bad token', { status: 400 });
  const key = env.SUBDL_KEY;
  if (!key) return new Response('server has no SubDL key', { status: 500 });

  // Cloudflare 前面會擋只帶 UA 的請求；這一組 header 實測能過（缺 referer 或 sec-fetch 就 403）。
  const upstream = await fetch(`${SUBDL_DL}${path}`, {
    headers: {
      'x-api-key': key,
      'user-agent': UA,
      accept: '*/*',
      'accept-language': 'en-US,en;q=0.9',
      referer: 'https://subdl.com/',
      'sec-fetch-dest': 'empty',
      'sec-fetch-mode': 'cors',
      'sec-fetch-site': 'same-site',
    },
  });
  if (!upstream.ok) {
    return new Response(`SubDL answered ${upstream.status}`, { status: 502 });
  }
  return new Response(upstream.body, {
    status: 200,
    headers: {
      'content-type': 'application/zip',
      'cache-control': 'no-store',
      'access-control-allow-origin': '*',
    },
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/search') return search(request, env);
    if (url.pathname.startsWith('/d/')) return download(url.pathname.slice(3), env);
    if (url.pathname === '/' || url.pathname === '/index.html') {
      return new Response(PAGE, { headers: { 'content-type': 'text/html; charset=utf-8' } });
    }
    return new Response('not found', { status: 404 });
  },
};

const PAGE = `<!doctype html>
<html lang="zh-Hant">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>中文字幕快搜</title>
<style>
  :root { color-scheme: dark; }
  * { box-sizing: border-box; -webkit-tap-highlight-color: transparent; }
  body { margin: 0; padding: 16px 14px 40px; font: 16px/1.45 -apple-system, system-ui, "PingFang HK", sans-serif;
         background: #0b0f14; color: #e8eef5; }
  h1 { font-size: 19px; margin: 4px 0 14px; font-weight: 650; }
  .bar { display: flex; gap: 8px; position: sticky; top: 0; padding: 8px 0 12px; background: #0b0f14; z-index: 2; }
  input, select, button { font: inherit; border-radius: 10px; border: 1px solid #24313f; background: #131b24; color: inherit; padding: 11px 12px; }
  input { flex: 1; min-width: 0; }
  button { background: #1f6feb; border-color: #1f6feb; font-weight: 600; }
  button:disabled { opacity: .5; }
  .row { display: flex; gap: 8px; margin-bottom: 12px; }
  .row select { flex: 1; }
  .card { border: 1px solid #1e2836; background: #111923; border-radius: 12px; padding: 12px; margin-bottom: 10px; }
  .t { font-weight: 600; word-break: break-word; }
  .m { color: #8fa3b8; font-size: 13px; margin-top: 4px; }
  .tag { display: inline-block; font-size: 12px; padding: 1px 7px; border-radius: 999px; background: #1b2735; color: #9fb4c9; margin-right: 6px; }
  .zh { background: #14361f; color: #7ee2a8; }
  .acts { display: flex; gap: 8px; margin-top: 10px; }
  .acts a, .acts button { flex: 1; text-align: center; text-decoration: none; padding: 9px; border-radius: 9px; font-size: 14px; }
  .copy { background: #1f6feb; border: 1px solid #1f6feb; color: #fff; }
  .open { background: #131b24; border: 1px solid #24313f; color: #cfe0f0; }
  .hint { color: #7d90a5; font-size: 13px; margin: 18px 0 0; }
  .err { color: #ff9b9b; }
</style>
</head>
<body>
<h1>中文字幕快搜</h1>
<form class="bar" id="f">
  <input id="q" placeholder="片名（中／英）" autocomplete="off" autocapitalize="off" enterkeyhint="search">
  <button id="go">搜尋</button>
</form>
<div class="row">
  <select id="type"><option value="movie">電影</option><option value="tv">劇集</option></select>
  <select id="lang"><option value="ZH">中文</option><option value="ZH,EN">中文＋英文</option><option value="EN">英文</option></select>
  <input id="se" placeholder="S" inputmode="numeric" style="width:56px;flex:none" hidden>
  <input id="ep" placeholder="E" inputmode="numeric" style="width:56px;flex:none" hidden>
</div>
<div id="out"></div>
<p class="hint">複製連結後，在映匣播放器 → 字幕 → Add Subtitles from Address 貼上。</p>
<script>
const $ = (id) => document.getElementById(id);
const out = $('out');
const typeSel = $('type');
typeSel.onchange = () => { const tv = typeSel.value === 'tv'; $('se').hidden = !tv; $('ep').hidden = !tv; };

function esc(s) { return String(s).replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }

$('f').onsubmit = async (e) => {
  e.preventDefault();
  const q = $('q').value.trim();
  if (!q) return;
  out.innerHTML = '<div class="card">搜尋中…</div>';
  $('go').disabled = true;
  try {
    const p = new URLSearchParams({ q, type: typeSel.value, langs: $('lang').value });
    if (typeSel.value === 'tv') { if ($('se').value) p.set('season', $('se').value); if ($('ep').value) p.set('episode', $('ep').value); }
    const r = await fetch('/api/search?' + p);
    const data = await r.json();
    if (!r.ok) throw new Error(data.error || '搜尋失敗');
    if (!data.results.length) { out.innerHTML = '<div class="card">沒有結果。試英文片名，或換語言。</div>'; return; }
    out.innerHTML = data.results.map((c) => {
      const link = location.origin + '/d/' + c.token;
      const zh = c.language === 'zh-Hans' || c.language === 'zh-Hant';
      const tags = [
        '<span class="tag' + (zh ? ' zh' : '') + '">' + (zh ? '中文' : esc(c.language || '未知')) + '</span>',
        c.season ? '<span class="tag">S' + c.season + (c.episode ? 'E' + c.episode : '') + '</span>' : '',
        c.hi ? '<span class="tag">HI</span>' : '',
      ].join('');
      return '<div class="card"><div class="t">' + esc(c.title) + '</div><div class="m">' + tags +
        (c.author ? ' · ' + esc(c.author) : '') + '</div><div class="acts">' +
        '<button class="copy" data-link="' + esc(link) + '">複製連結</button>' +
        '<a class="open" href="' + esc(link) + '">下載測試</a></div></div>';
    }).join('');
  } catch (err) {
    out.innerHTML = '<div class="card err">' + esc(err.message) + '</div>';
  } finally { $('go').disabled = false; }
};

out.addEventListener('click', async (e) => {
  const btn = e.target.closest('.copy');
  if (!btn) return;
  const link = btn.dataset.link;
  try { await navigator.clipboard.writeText(link); }
  catch {
    const ta = document.createElement('textarea'); ta.value = link; document.body.appendChild(ta);
    ta.select(); document.execCommand('copy'); ta.remove();
  }
  const was = btn.textContent; btn.textContent = '已複製 ✓';
  setTimeout(() => { btn.textContent = was; }, 1400);
});
</script>
</body>
</html>`;
