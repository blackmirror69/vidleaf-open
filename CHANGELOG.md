# Changelog

All notable changes to `vidleaf-open` are documented in this file.

## [1.8.0] - 2026-12-29

### Added
- **CCTV `*.cctv.cn` domain & `articctvcn_` self-link support (`bookmarklet.js`, `vidleaf-open.user.js` & `obsidian/templater-vidleaf-note.md`)**:
  - Added explicit `@match *://*.cctv.cn/*` in `vidleaf-open.user.js` and accepted `(?:cctv\.(?:com|cn)|cntv\.cn)` across host matchers, schemeless bare-host scanners, paste-repair host allowlists, Podcast RSS exclusions, and `ARTI` subdomain validation (`^[a-z0-9]{1,24}\.(?:cctv\.(?:com|cn)|cntv\.cn)$`), plus `#/v/cctv_articctvcn_...` self-link unwrapping alongside `arti_` and `articntv_`.
- **Ximalaya mobile track & share URL resolution (`resolveXimalayaTrack`)**:
  - Recognizes `/m-revision/(?:common|page)/track(?:/v[123])?/<id>`, `/mobile-playpage/track/<id>(/<slug>)?` (rejecting `..` dot-segments and whitespace/control characters), and query-based mobile track shares (`/mobile/v1/track/share/content`, `/m-revision/(?:common|page)/track(?:/v[123])?`, `/revision/track` with a single valid `trackId=<1-9><0-9>{0,19}`), plus mixed-case category slugs with case-insensitive reserved slug exclusion (`gatekeeper`, `page`, `common`, etc.), canonicalizing all to `https://www.ximalaya.com/sound/<id>`.
- **Xiaohongshu / RedNote locale-prefixed paths**:
  - Accepts optional BCP-47 locale prefixes (`/(?:[A-Za-z]{2,3}(?:-[A-Za-z0-9]{2,8}){0,2}/)?`) before `/explore/<24hex>`, `/discovery/item/<24hex>`, and `/user/profile/<24hex>/<24hex>` on `xiaohongshu.com` and `rednote.com`.
- **Short-link glued encoded-space, NBSP & ideographic-space tail stripping (`trimGluedUrlTail`)**:
  - Strips trailing `(%20|%c2%a0|%e3%80%80|%09|%0a|%0d|\u00a0|\u3000).*` captions glued onto supported short-link paths (`vt.tiktok.com`, `vm.tiktok.com`, `v.douyin.com`, `fb.watch`, `xima.tv`, `v.ixigua.com`, `b23.tv`, `bili2233.cn`, `bili.im`, `t.co`, `xhslink.com`, `xhslink.cn`, `r.rednote.com/o/`, `www.rednote.com/o/`) when the tail contains no nested `://` or `https?%3a%2f%2f`.
- **Bilibili wrapper domain unwrapping & glued `BV1...https://...` split**:
  - Unwraps `downsub.com`, `savesubs.com`, and `bilibilivideosdownloader.com` (`www.` optional) `/BV1[0-9A-Za-z]{9}`, `/video/BV1[0-9A-Za-z]{9}`, and `?url=BV1...` or `?url=https://www.bilibili.com/video/BV1...` (preserving valid `?p=2..1000`, while excluding `bilibilivideosdownloader.com` from Podcast RSS), and splits glued `BV1[0-9A-Za-z]{9}(?=https?://)` tokens in pasted text.
- **Bilibili dynamic/text post exclusion & `?start=` / `#t=` timestamp inheritance**:
  - Explicitly excludes `t.bilibili.com` and `bilibili.com/(?:<locale>/)?(?:opus|dynamic|v/opus|h5/dynamic(?:/detail)?)(?:/<id>)?` dynamic/text posts (unless `?bvid=BV1...` is present) so `vidleaf-open.user.js` never shows a floating pill on non-video dynamic posts, and inherits valid `?start=<seconds>` or `#t=<seconds|1m2s>` timestamps as `t=` on YouTube and Bilibili links when `?t=` is absent.
- **Ecosystem cross-linking (`Vidleaf Video Reader` Chrome extension, `vidleaf-mcp` `v1.6.0` & compliance backlinks)**:
  - Added **Option 6: Official Minimal-Permission Chrome Extension** ([Vidleaf Video Reader](https://chromewebstore.google.com/detail/vidleaf-video-reader/hodadogncffpjilbkdaghpaoafmklfdc) — `activeTab` + `contextMenus` only, zero `<all_urls>` host permissions or page-script injection), bumped companion [`vidleaf-mcp` `v1.6.0`](https://github.com/blackmirror69/vidleaf-mcp) references, and added canonical [Privacy Policy](https://vidleaf.app/en/privacy) & [Content Rules](https://vidleaf.app/en/content-rules) links.

## [1.7.0] - 2026-12-25

### Added
- **Xiaohongshu / RedNote `r.rednote.com/o/<id>` short links & `www.` host typo normalization (`bookmarklet.js`, `vidleaf-open.user.js` & `obsidian/templater-vidleaf-note.md`)**:
  - Recognizes `r.rednote.com/o/<1-64 alphanumeric>` (with optional trailing `/`, including schemeless `(?:www.)?r.rednote.com/o/...`) across the bookmarklet, userscript, and Obsidian Templater note template, while excluding `r.rednote.com` from generic Podcast RSS fallback.
  - Normalizes pasted mobile share host typos `www.r.rednote.com/o/<id>` and `www.rednote.com/o/<id>` (without custom port or credentials) to `https://r.rednote.com/o/<id>` in `cleanPastedInput`.
- **Feishu safety interstitial redirector unwrapping (`cleanPastedInput` in `bookmarklet.js` & `obsidian/templater-vidleaf-note.md`)**:
  - Unwraps single-hop `security.feishu.cn/link/safety?target=...` (and `/link/safety/`) safety interstitial URLs to supported video, short-link, and Podcast RSS destinations.
- **X (Twitter) fullscreen `/status/<id>/mediaViewer` support (`vidleaf-open.user.js`, `bookmarklet.js` & `obsidian/templater-vidleaf-note.md`)**:
  - Recognizes `/<user>|i/status/<id>/mediaViewer` fullscreen video viewer URLs and canonicalizes them to `https://x.com/i/status/<id>` so the **Open in Vidleaf** button and `Alt + V` / `Alt + Shift + V` shortcuts work seamlessly in fullscreen mode.
- **TikTok / TikTok Lite app-promo filtering (`/tiktoklite`, `/download`)**:
  - Filters out `tiktok.com/tiktoklite` and `tiktok.com/download` (across `tiktok.com`, `www.tiktok.com`, and `m.tiktok.com`) when multi-link mobile share text contains another HTTP candidate so the real video URL always wins, and returns empty on `/tiktoklite` and `/download` pages.
- **Strict `BV1[0-9A-Za-z]{9}` Bilibili ID validation**:
  - Tightens Bilibili BV matching from `BV[0-9A-Za-z]{10}` to `BV1[0-9A-Za-z]{9}` across `/video/BV1...`, `?bvid=BV1...`, `bilibili://video/BV1...`, and bare/inline `BV1...` extraction so non-`BV1` 12-character tokens (such as `BV2026ABCDEF` or `BVgFSbz6EAhr`) are never misclassified as Bilibili videos.
- **Symmetric `vidleaf.app` & `getvidleaf.com` (`www.` / `m.`) self-link unwrapping (`cleanPastedInput`)**:
  - Clicking the bookmarklet while browsing `vidleaf.app` or `getvidleaf.com` continues opening the `win.prompt(...)` input box cleanly (`resolvePageVideoUrl` returns `''`), while pasting any `vidleaf.app` or `getvidleaf.com` `/open?url=<inner>`, `/#/v/<key>` (or `/<locale>/#/v/<key>`), or domain-swapped link into `cleanPastedInput` symmetrically unwraps it back to the canonical upstream source URL (and excludes `getvidleaf.com` from Podcast RSS fallback).
- **Expanded multilingual guide backlinks, `/about` entity links & `vidleaf-mcp` `v1.5.0` sync**:
  - Synced companion [`vidleaf-mcp` `v1.5.0`](https://github.com/blackmirror69/vidleaf-mcp) references and added verified multilingual guide backlinks ([Compare Tools](https://vidleaf.app/en/guides/youtube-transcript-tools-comparison) across 6 locales, [Markdown Research Notes](https://vidleaf.app/en/guides/youtube-transcript-to-research-notes) across 4 locales, and [Bilingual Notes](https://vidleaf.app/en/guides/youtube-bilingual-notes) across EN/ZH/ES) plus bidirectional entity links to [About Vidleaf](https://vidleaf.app/en/about) (`/en/about` and `/about`).

## [1.6.0] - 2026-12-20

### Added
- **Official Douyin, Xigua, Ximalaya, Filmot & bare YouTube URL aliases (`bookmarklet.js`, `vidleaf-open.user.js` & `obsidian/templater-vidleaf-note.md`)**:
  - **Douyin Jingxuan & Xigua Video shares**: Recognizes `jingxuan.douyin.com/m/video/<10-25 digits>` and `iesdouyin.com/xg/video/<1-9><0-9>{9,24}` (across `iesdouyin.com` and `www.iesdouyin.com`), canonicalizing both to `https://www.douyin.com/video/<id>` and adding explicit `@match` rules in `vidleaf-open.user.js`.
  - **Ximalaya Gatekeeper Podcast shares**: Recognizes `ximalaya.com/gatekeeper/podcast-share/sound/<1-9><0-9>{0,19}` (across `www.`, `m.`, `mobile.`, bare host, and `/jt/...` share wrappers) and canonicalizes to `https://www.ximalaya.com/sound/<id>`, while continuing to skip `/gatekeeper/podcast-share/album/<id>` album pages.
  - **Filmot video wrappers & bare YouTube root IDs**: Recognizes `filmot.com/video/<11-char ID>` and `filmot.com/sidebyside/<11-char ID>` (across `filmot.com` and `www.filmot.com`, with explicit userscript `@match` rules and Podcast RSS exclusion) plus bare YouTube root paths `youtube.com/<11-char ID>` (`youtube.com`, `www.youtube.com`, `m.youtube.com` without `v=`, requiring at least one `[A-Z0-9_-]` so lowercase paths like `/feed` or `/preferences` never match), canonicalizing to `https://www.youtube.com/watch?v=<id>`.
- **Damaged scheme, accidental host space & glued double-paste self-healing (`cleanPastedInput` in `bookmarklet.js` & `obsidian/templater-vidleaf-note.md`)**:
  - Repairs clipped leading scheme prefixes (`ttps://`, `tps://`, `://` → `https://`; `ttp://` → `http://`) when the candidate resolves to a valid supported video, podcast, short link, or Podcast RSS URL.
  - Repairs accidental horizontal spaces inside known video/podcast hostnames (`w w w.youtube.com/watch?v=...`, `https://www. bilibili.com/video/BV...`, `m. youtube.com/...`, `v. douyin.com/...`, `podcasts. apple.com/...`, `music. youtube.com/...`, `https://www.you tube.com/...`).
  - Splits glued double-pasted URLs without whitespace (`https://...https://...`) so the first complete video or podcast URL is extracted cleanly without leaking `https://...` into the ID or query string.
- **Expanded 6-language podcast, Ximalaya, CCTV & Bilibili guide documentation**: Synced companion [`vidleaf-mcp` `v1.4.0`](https://github.com/blackmirror69/vidleaf-mcp) references and added all 29 new 6-locale [Podcast Transcript Hub](https://vidleaf.app/en/podcast-transcript), [Ximalaya Transcript](https://vidleaf.app/en/ximalaya-transcript), [CCTV Video Transcript](https://vidleaf.app/en/cctv-video-transcript), [Search Bilibili Transcript](https://vidleaf.app/en/guides/search-bilibili-transcript), and Traditional Chinese comparison/course guide links across `README.md`, `README.zh-CN.md`, and `obsidian/`.

## [1.5.0] - 2026-12-13

### Added
- **Expanded platform coverage from 8 to 14 video & podcast platforms (`bookmarklet.js`, `vidleaf-open.user.js` & `obsidian/`)**:
  - **Xiaoyuzhou (小宇宙)**: Recognizes public episode pages (`xiaoyuzhoufm.com/episode/<24hex>` across `www.`, `m.`, and bare host) while returning empty on `/podcast/<24hex>` show pages so non-episode pages never show false action buttons.
  - **Ximalaya (喜马拉雅)**: Recognizes public single tracks (`/sound/<id>`, `/selfshare/sound/<id>`, `/<uid>/sound/<id>`, `/<category>/<album>/<id>` excluding reserved slugs, and `/jt/...` wrappers, canonicalized to `https://www.ximalaya.com/sound/<id>`), `xima.tv/<code>` short links, and `/album/<id>.xml` podcast RSS feeds in pasted input, while skipping `/album/` and `/zhubo/` pages.
  - **Apple Podcasts**: Recognizes episode links (`podcasts.apple.com` and `itunes.apple.com` `/podcast/<slug>/id<show>?i=<episode>`), preserving non-ASCII/CJK show slugs in `cleanPastedInput` while trimming glued CJK share text after `?i=<episode>`, and skipping show pages without `?i=`.
  - **Public Podcast RSS**: `cleanPastedInput` (bookmarklet & Obsidian Templater) accepts `https?://` podcast RSS feed and `#vidleaf_ep=<16hex>` episode links (`feeds.*`, `rss.*`, `feed.*`, `.rss`/`.xml`, `/feed/podcast`, `/podcast/rss`, Substack, Anchor, Omny, Audioboom, Pinecast, Spreaker, BBC, and Ximalaya `.xml` feeds) without adding broad wildcard `@match` rules to `vidleaf-open.user.js`.
  - **Toutiao / Xigua Video (今日头条 / 西瓜视频)**: Recognizes `toutiao.com/video/<10-25 digits>/`, `m.toutiao.com/is/<token>`, `ixigua.com/(video/)?<10-25 digits>`, and `v.ixigua.com/<token>`, excluding `/article/`, `/w/`, and `/trending/` pages.
  - **CCTV / CNTV (央视网)**: Recognizes `cctv.com` and `cntv.cn` on-demand video pages (`/\d{4}/\d{2}/\d{2}/(VIDE|ARTI)*.s?html`, `/(v/v1/)?VIDE*.s?html`, `/video/<channel>/<32hex>`, and `?guid=<32hex>` / `?pid=<32hex>`), excluding `/live` and `/epg`.
- **Enhanced URL parsing across existing 8 platforms**:
  - Preserves Douyin non-ASCII/CJK search paths carrying `?modal_id=<10-25 digits>` (e.g. `https://www.douyin.com/搜索/关键词?modal_id=...`) in `cleanPastedInput` without truncating at CJK before `?modal_id=`, and resolves `v.douyin.com` short links directly.
  - Added `bilibili://bangumi/season/ep...` and `biliintl://video/...` deep links, Xiaohongshu `/user/profile/<24hex>/<24hex>` video notes, Facebook `/reels/<id>`, `/videos/<id>`, `/<page>/videos/<slug>/<id>` and `fb.com`, TikTok `/music` exclusion, YouTube `/v/` & `/e/` paths, and single-hop redirector unwrapping (`l.facebook.com`, `youtube.com/redirect`, `link.zhihu.com`, `link.juejin.cn`, `out.reddit.com`, etc.).
- **Documentation, npm/PyPI MCP commands & new SEO tool/guide links**: Updated `README.md` and `README.zh-CN.md` with both `uvx vidleaf-mcp` (PyPI) and `npx -y vidleaf-mcp` (npm), plus links to [Apple Podcasts Transcript](https://vidleaf.app/en/apple-podcasts-transcript), [Xiaoyuzhou Transcript](https://vidleaf.app/en/xiaoyuzhou-transcript), [Xigua & Toutiao Transcript](https://vidleaf.app/en/xigua-video-transcript), 1-on-1 comparisons (`bibigpt`, `turboscribe`, `notta`, `tingwu`, `feishu-minutes`), and Chinese Bilibili multi-part, no-caption, and exam-prep lecture guides.

## [1.4.0] - 2026-12-07

### Added
- **Smart share-copy, `bilibili://`, schemeless URL & CJK-glued `BV`/`av` extraction (`bookmarklet.js` & `obsidian/templater-vidleaf-note.md`)**:
  - Highlighted and pasted `https?://` links now stop cleanly at whitespace, quotes, `<`, `>`, `[`, `]`, `(`, `)`, `{`, `}`, CJK/kana/hangul characters, fullwidth punctuation, and emoji so mobile share copy with glued Chinese text (such as `"7.43 复制打开抖音 https://v.douyin.com/iYAbCdEf/复制此链接"`) never leaks trailing text into `source_url` or `vidleaf.app/open?url=...`.
  - Pasted `bilibili://video/<BV|av|digits>` mobile deep links resolve directly to `https://www.bilibili.com/video/<BV...|av...>` (preserving multi-part `?p=<2..1000>`, including base64 `h5awaken` deep links).
  - Pasted schemeless video URLs (`bilibili.com/video/BV...`, `youtu.be/...`, `b23.tv/...`, `v.douyin.com/...`, `vm.tiktok.com/...`, `vimeo.com/...`, `xhslink.com/...`) automatically prepend `https://`.
  - Pasted bare or CJK-glued Bilibili IDs (`BV[0-9A-Za-z]{10}` and `av[1-9][0-9]{0,19}`, such as `"看BV1GJ411x7h7?p=2"`) resolve to canonical `https://www.bilibili.com/video/...` URLs.
- **Synced `vidleaf-mcp` PyPI (`uvx vidleaf-mcp`) & expanded 6-language Vidleaf tool links**: Updated `README.md` and `README.zh-CN.md` with the official PyPI short package command (`uvx vidleaf-mcp`), dedicated TikTok, Vimeo, YouTube Shorts, Video Subtitle Translator, Bilibili Video Summarizer, English Douyin/RedNote extractors, Bilibili SRT guide, 6-language competitor alternative pages, and 100 full CC BY lecture transcripts across 6 languages (600 pages).

## [1.3.0] - 2026-12-05

### Added
- **8-platform support (TikTok & Vimeo)**: Extended `bookmarklet.js`, `vidleaf-open.user.js` (`@match` + `resolveVideoUrl`), and Obsidian templates (`obsidian/`) to recognize public TikTok videos (`/@user/video/<id>`, `/share/video/<id>`, `/embed/<id>`, `/t/<token>`, `m.tiktok.com/v/<id>`, `vm.tiktok.com`, `vt.tiktok.com`) and public Vimeo videos (`vimeo.com/<id>`, channels/groups/showcases, `player.vimeo.com/video/<id>`), while skipping TikTok photo/live pages and unlisted Vimeo `?h=` / privacy-hash URLs.
- Added Facebook `/story.php?story_fbid=...&id=...` video post normalization alongside `/watch`, `/reel/`, `/share/v|r/`, and `fb.watch`.
- Cross-linked the official [`blackmirror69/vidleaf-mcp`](https://github.com/blackmirror69/vidleaf-mcp) MCP Server & CLI repository and updated documentation links (93 CC BY lectures across 6 languages, MP4/meeting transcription, browser-local SRT/VTT converter, and 1-on-1 tool alternatives).

## [1.2.0] - 2026-12-03

### Added
- Facebook Videos & Reels support, Spanish (`es`) 6-language UI copy, and `Alt + Shift + V` chapter summary shortcut (`&goal=summary`).

## [1.1.0] - 2026-11-27

### Added
- X / Twitter (`x.com` / `twitter.com`) video post normalization and domain-swap shortcuts.

## [1.0.0] - 2026-11-15

### Added
- Initial release of Bookmarklet, Tampermonkey/Violentmonkey Userscript, and Obsidian Video Citation Templates.
