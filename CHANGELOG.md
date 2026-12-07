# Changelog

All notable changes to `vidleaf-open` are documented in this file.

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
