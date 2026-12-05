# Changelog

All notable changes to `vidleaf-open` are documented in this file.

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
