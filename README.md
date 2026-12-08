# 中文字幕快搜（Yingxia SubSearch）

手機用的單頁工具：打片名 → 揀一條中文字幕 → 複製連結 → 貼入映匣「Add Subtitles from Address」。

## 為什麼要一個 Worker

- SubDL 的 API 沒有 CORS，瀏覽器讀不到。
- SubDL 的下載連結要帶 API key；貼出去等於洩漏 key。
- SubDL 的下載網域在 Cloudflare 後面，只帶 User-Agent 會被 403（實測：要 `referer` +
  `sec-fetch-*` 才放行）。

所以 Worker 在伺服器端用 key 抓 zip，再把位元組串回；給映匣的連結只含 Worker 自己的位址與一個
base64 的 SubDL 路徑，**不含 API key**。

## 部署

```bash
npm install -D wrangler
npx wrangler login          # 或設 CLOUDFLARE_API_TOKEN
npx wrangler secret put SUBDL_KEY     # 貼上 SubDL 的 API key
npx wrangler deploy
```

部署後會得到 `https://yingxia-subsearch.<你的子網域>.workers.dev`。

## 路由

| 路徑 | 用途 |
|---|---|
| `/` | 網頁（手機優先排版） |
| `/api/search?q=片名&type=movie\|tv&langs=ZH&season=1&episode=1` | 搜尋，回 JSON |
| `/d/<token>` | 把該條字幕的 zip 串回（映匣貼這個） |

## 在映匣使用

1. 手機開網頁，輸入片名，按「搜尋」。
2. 揀一條，按「複製連結」。
3. 映匣播放器 → 字幕 → **Add Subtitles from Address** → 貼上。
4. 映匣會下載 zip 並自動解壓（`SubtitleArchive.isArchive` 看內容的 `PK` 魔數，不看副檔名）。

## 注意

- 免責：字幕由 SubDL 提供，各自有版權，只供個人觀賞使用。
- 每日額度：SubDL 免費 key 2,000 次查詢／日、50 次下載／日。
- SubHD 不能加入：它沒有 CORS，且下載要微信公眾號驗證 + Cloudflare Turnstile，無法自動化。

## 純靜態版（不需要 Worker，iPhone 直接開）

`docs/index.html` 是一個單頁網頁，直接用 SubDL 的公開 API（CORS 已開放），
不需要部署 Worker：

- 開網頁 → 展開「設定 API Key」貼上 key（只存在手機的 localStorage）
- 打片名 → 搜尋 → 複製連結 → 貼入映匣

部署到 GitHub Pages：repo → Settings → Pages → Source 選 `main` / `/docs`。
網址會是 `https://kamangkw.github.io/yingxia-subsearch/`。

**注意**：這個版本的「複製連結」會包含你的 API key（因為 SubDL 的下載必須帶 key）。
連結只貼給自己的映匣，不要公開分享。
