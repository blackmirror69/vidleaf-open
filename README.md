# Open in Vidleaf — Browser Bookmarklet, Userscript & Obsidian Video Citation Templates

**English** | [简体中文](./README.zh-CN.md)

Lightweight, zero-permission browser shortcuts and Obsidian note templates to open any **YouTube**, **Bilibili**, **Douyin**, or **Xiaohongshu** video directly in **[Vidleaf](https://vidleaf.app/en/)** ([中文版工作台](https://vidleaf.app/)) — a browser-based video transcript reader, exact-quote search tool, and subtitle extractor.

- **YouTube Transcript & Subtitle Extractor (English)**: [https://vidleaf.app/en/youtube-transcript](https://vidleaf.app/en/youtube-transcript)
- **YouTube 字幕提取与时间戳导出专页（中文）**: [https://vidleaf.app/zh/youtube-transcript](https://vidleaf.app/zh/youtube-transcript)

Read existing video captions in seconds **without signing in or installing heavy browser extensions**, search exact phrases in straight double quotes (such as `"fair use"`), jump back to exact video timestamps to verify context, and export either the full caption track or selected multi-row sentences as clean **SRT**, **TXT**, or **timestamped Markdown** notes for Obsidian, Notion, and academic citations. When a video has **no captions or subtitles disabled**, Vidleaf displays the video duration first and lets you confirm before running on-demand audio transcription and speaker diarization.

## Why Use This Instead of a Heavy Browser Extension?

Most "YouTube transcript" Chrome extensions request persistent `Read and change all your data on all websites` permissions just to grab a caption track, inject sidebars on every tab, and break whenever YouTube or Bilibili updates its player DOM.

This repository gives you four zero-bloat ways to jump from a video straight to its searchable transcript and research notes:

| Method | Setup | Best For |
| :--- | :--- | :--- |
| **1. URL Bar Domain Swap** | Zero install | Desktop & mobile browsers — replace `youtube.com` or `bilibili.com` with `vidleaf.app` in the address bar |
| **2. One-Line Bookmarklet** ([`bookmarklet.js`](./bookmarklet.js)) | 1 browser bookmark | Safari, Chrome, Edge, Firefox, Arc — zero background scripts, runs only when clicked |
| **3. Userscript** ([`vidleaf-open.user.js`](./vidleaf-open.user.js)) | Tampermonkey / Violentmonkey | Inline **Open in Vidleaf** pill next to the YouTube & Bilibili toolbar + `Alt + V` hotkey |
| **4. Obsidian Templates** ([`obsidian/`](./obsidian)) | Drop `.md` into Vault | Clean separation between verbatim timestamped quotes, machine translations, and your own commentary |

---

## Option 1: Built-in URL Bar Domain Swap (Zero Install)

When watching a public YouTube or Bilibili video, replace `youtube.com` or `bilibili.com` with `vidleaf.app` in your browser's address bar and press `Enter`:

```text
YouTube:
  Before: https://www.youtube.com/watch?v=zxRgfBXn6Mg
  After:  https://www.vidleaf.app/watch?v=zxRgfBXn6Mg

Bilibili (supports multi-part ?p= episodes):
  Before: https://www.bilibili.com/video/BV1GJ411x7h7?p=2
  After:  https://www.vidleaf.app/video/BV1GJ411x7h7?p=2
```

YouTube `/shorts/<id>` and `/live/<id>` paths also work with the same domain replacement.

---

## Option 2: Browser Bookmarklet (No Extension Needed)

1. Create a new bookmark in Chrome, Edge, Firefox, Arc, or Safari.
2. Name it **`Open in Vidleaf`**.
3. Copy the single-line `javascript:...` URL below into the bookmark's **URL** field:

```javascript
javascript:(function(){var E='https://vidleaf.app/open?url=',H=/(^|\.)(youtube\.com|youtu\.be|youtube-nocookie\.com|bilibili\.com|b23\.tv|douyin\.com|iesdouyin\.com|xiaohongshu\.com|xhslink\.com)$/i,s='',u='',l=location,h=(l.hostname||'').toLowerCase(),p=l.pathname||'/',q=new URLSearchParams(l.search||'');try{var m=String(getSelection()).trim().match(/https?:\/\/[^\s"'<>]+/i);if(m)s=m[0]}catch(e){}if(s){u=s}else if(H.test(h)){if(/(^|\.)(youtube\.com|youtube-nocookie\.com)$/i.test(h)){u=p==='/watch'&&q.get('v')?'https://www.youtube.com/watch?v='+encodeURIComponent(q.get('v')):/^\/(shorts|live|embed)\/[A-Za-z0-9_-]+/.test(p)?'https://www.youtube.com'+p:''}else if(h==='youtu.be'){u=p.length>1?'https://youtu.be'+p:''}else if(/(^|\.)bilibili\.com$/i.test(h)){var b=p.match(/^\/video\/(BV[A-Za-z0-9]+|av\d+)/i);if(b){var ep=q.get('p');u='https://www.bilibili.com/video/'+b[1]+(ep&&ep!=='1'?'?p='+encodeURIComponent(ep):'')}}else if(/(^|\.)(douyin\.com|iesdouyin\.com)$/i.test(h)){var d=q.get('modal_id');u=d&&/^\d+$/.test(d)?'https://www.douyin.com/video/'+d:/^\/video\/\d+/.test(p)?'https://www.douyin.com'+p:''}else if(/(^|\.)xiaohongshu\.com$/i.test(h)){u=/^\/(explore|discovery\/item)\/[A-Za-z0-9]+/.test(p)?l.href:''}else{u=l.href}}if(!u){var i=prompt('Open in Vidleaf — paste a YouTube, Bilibili, Douyin, or Xiaohongshu video URL:');if(!i||!i.trim())return;u=i.trim()}var t=E+encodeURIComponent(u),w=open(t,'_blank','noopener,noreferrer');if(!w)l.href=t})();
```

### Smart Bookmarklet Capabilities

- **On a video page**: Normalizes YouTube (`/watch`, `/shorts/`, `/live/`, `youtu.be`), Bilibili (`BV`/`av` + multi-part `?p=` episode index), Douyin (`/video/` and feed `?modal_id=`), and Xiaohongshu links, then opens the transcript in a new tab.
- **Selected link on any site**: Highlight a video URL inside a Reddit thread, Hacker News comment, blog post, or document and click the bookmarklet to open that link directly.
- **Fallback prompt**: Clicking it on any other tab opens a quick prompt where you can paste a video URL or share link (`b23.tv`, `xhslink.com`).

---

## Option 3: Tampermonkey / Violentmonkey Userscript

If you use a userscript manager ([Violentmonkey](https://violentmonkey.github.io/) or [Tampermonkey](https://www.tampermonkey.net/)), install [`vidleaf-open.user.js`](./vidleaf-open.user.js):

1. **[Click here for 1-click Raw install (`vidleaf-open.user.js`)](https://raw.githubusercontent.com/blackmirror69/vidleaf-open/main/vidleaf-open.user.js)** (or open [`vidleaf-open.user.js`](./vidleaf-open.user.js) on GitHub and click **Raw**).
2. Open any YouTube or Bilibili video:
   - Click the inline **Open in Vidleaf** pill rendered next to the video toolbar (adapts to light/dark themes and SPA navigation; falls back to a dismissible corner pill on YouTube Shorts, Douyin, and Xiaohongshu).
   - Press **`Alt + V`** on any supported video page to open its transcript in a new tab without touching the mouse (automatically yields when typing in search or comment inputs).

---

## Option 4: Obsidian Video Citation Templates

Copy any template from [`obsidian/`](./obsidian) into your Obsidian Vault's templates folder:

- [`obsidian/video-citation-note.md`](./obsidian/video-citation-note.md) — Core **Templates** plugin (English, zero community plugins needed).
- [`obsidian/video-citation-note.zh-CN.md`](./obsidian/video-citation-note.zh-CN.md) — Core **Templates** plugin (Simplified Chinese / 简体中文).
- [`obsidian/templater-vidleaf-note.md`](./obsidian/templater-vidleaf-note.md) — **Templater** plugin version: prompts for a YouTube or Bilibili URL on note creation and auto-populates YAML frontmatter (`source_url`, `vidleaf_reader`) plus a direct Vidleaf reader link.

### How It Pairs with Vidleaf's Markdown Quote Export

In Vidleaf, check the exact caption rows you want to cite (merging split auto-caption fragments into complete thoughts) and click **Export → Markdown**. Vidleaf exports structured, source-linked blocks ready to paste straight into the template:

```markdown
# Justice: What's The Right Thing To Do? Episode 01

Source: <https://www.youtube.com/watch?v=kBdfcR-8hEY>

Caption source: platform human captions

Exported: 2026-11-15T12:00:00+00:00 · Vidleaf

## 00:01:02–00:01:12 · Michael Sandel

> Original: Suppose you're the driver of a trolley car, and your trolley car is hurtling down the track at sixty miles an hour.
>
> Translation: 假设你是一辆有轨电车的司机，电车正以每小时六十英里的速度沿着轨道疾驰。 [machine translation]
```

---

## Related Vidleaf Tools & Guides (EN / 中文)

- **YouTube Transcript & Subtitle Extractor**: [English (`/en/youtube-transcript`)](https://vidleaf.app/en/youtube-transcript) · [简体中文 (`/zh/youtube-transcript`)](https://vidleaf.app/zh/youtube-transcript) — Read existing YouTube captions with no login, search exact phrases in quotes, and export full or selected tracks to SRT, TXT, or Markdown; confirm duration & allowance before transcribing videos with no captions.
- **YouTube Video Summarizer with Timestamps**: [English (`/en/youtube-summary`)](https://vidleaf.app/en/youtube-summary) · [简体中文 (`/zh/youtube-summary`)](https://vidleaf.app/zh/youtube-summary) — Chapter outlines and timestamped key points linked back to source captions.
- **Bilibili Subtitle Extractor**: [English (`/en/bilibili-transcript`)](https://vidleaf.app/en/bilibili-transcript) · [简体中文 (`/zh/bilibili-transcript`)](https://vidleaf.app/zh/bilibili-transcript) — Extract and export Bilibili (`BV` / `b23.tv` / multi-part `?p=`) subtitles online.
- **Export Selected YouTube Captions to Markdown**: [English Guide](https://vidleaf.app/en/guides/youtube-transcript-to-research-notes) · [中文指南](https://vidleaf.app/zh/guides/youtube-transcript-to-research-notes) — Workflow for keeping clean multi-line quotes and source timestamps in Obsidian or Notion.
- **Bilingual Lecture Notes Guide**: [English Guide](https://vidleaf.app/en/guides/youtube-bilingual-notes) · [中文指南](https://vidleaf.app/zh/guides/bilingual-notes) — Keep original captions, labelled machine translations, and your own study notes distinct.
- **Public CC BY Lecture & Interview Transcripts**: [English Library (`/en/transcripts/`)](https://vidleaf.app/en/transcripts/) · [中文公开课逐字稿文库 (`/zh/transcripts/`)](https://vidleaf.app/zh/transcripts/) — Complete open-licensed lecture transcripts with timestamps.

## Privacy & Permissions

- **Zero analytics or silent background requests**: Both the bookmarklet and userscript run 100% locally in your browser and only navigate to `https://vidleaf.app/open?url=...` when you explicitly click the button or press `Alt + V`.
- **Captions-first, transparent no-caption fallback**: Checking, searching, and exporting existing platform captions on Vidleaf is free without signing in; audio transcription and speaker detection are only started after showing video duration and receiving explicit user confirmation when a video has no available captions.

## License

Released under the [MIT License](./LICENSE).
