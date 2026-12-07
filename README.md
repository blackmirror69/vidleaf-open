# Open in Vidleaf — Browser Bookmarklet, Userscript & Obsidian Video Citation Templates

**English** | [简体中文](./README.zh-CN.md) | [Changelog](./CHANGELOG.md)

Lightweight, zero-permission browser shortcuts and Obsidian note templates to open any **YouTube**, **Bilibili**, **TikTok**, **Vimeo**, **Facebook (Videos & Reels)**, **X (Twitter)**, **Douyin**, or **Xiaohongshu (RedNote)** video directly in **[Vidleaf](https://vidleaf.app/en/)** ([简体中文](https://vidleaf.app/) · [Español](https://vidleaf.app/es/) · [繁體中文](https://vidleaf.app/zh-Hant/) · [日本語](https://vidleaf.app/ja/) · [Português](https://vidleaf.app/pt-BR/)) — a browser-based video transcript reader, exact-quote search tool, and subtitle extractor.

- **YouTube Transcript & Subtitle Extractor (English)**: [https://vidleaf.app/en/youtube-transcript](https://vidleaf.app/en/youtube-transcript)
- **Extractor de Subtítulos de YouTube (Español)**: [https://vidleaf.app/es/youtube-transcript](https://vidleaf.app/es/youtube-transcript)
- **YouTube 字幕提取与时间戳导出专页（中文）**: [https://vidleaf.app/zh/youtube-transcript](https://vidleaf.app/zh/youtube-transcript)

Read existing video captions in seconds **without signing in, installing heavy browser extensions, or hitting a daily reading cap**, search exact phrases in straight double quotes (such as `"fair use"`), jump straight to the matching video timestamp (`?t=`), and export either the full caption track or selected multi-row sentences as clean **SRT**, **TXT**, or **timestamped Markdown** notes (localized across 6 UI languages) for Obsidian, Notion, and academic citations. When a video has **no captions or subtitles disabled**, Vidleaf displays exact duration and allowance up front and only runs audio transcription or speaker diarization after your confirmation.

## Why Use This Instead of a Heavy Browser Extension?

Most "YouTube transcript" Chrome extensions request persistent `Read and change all your data on all websites` permissions just to grab a caption track, inject sidebars on every tab, and break whenever YouTube, Bilibili, TikTok, Vimeo, Facebook, or X updates its player DOM.

This repository gives you four zero-bloat browser workflows (plus an official MCP server for AI coding/chat apps) to jump straight from a video to its searchable transcript, chapter summary, and research notes:

| Method | Setup | Best For |
| :--- | :--- | :--- |
| **1. URL Bar Domain Swap** | Zero install | Desktop & mobile browsers — replace `youtube.com`, `bilibili.com`, or `x.com` (`twitter.com`) with `vidleaf.app` in the address bar |
| **2. One-Line Bookmarklet** ([`bookmarklet.js`](./bookmarklet.js)) | 1 browser bookmark | Safari, Chrome, Edge, Firefox, Arc — zero background scripts, runs only when clicked across all 8 platforms |
| **3. Userscript** ([`vidleaf-open.user.js`](./vidleaf-open.user.js)) | Tampermonkey / Violentmonkey | Inline **Open in Vidleaf** pill on YouTube & Bilibili toolbars (floating pill on TikTok, Vimeo, Facebook, X, Shorts, Douyin, Xiaohongshu) + `Alt + V` (transcript) / `Alt + Shift + V` (summary) |
| **4. Obsidian Templates** ([`obsidian/`](./obsidian)) | Drop `.md` into Vault | Clean separation between verbatim timestamped quotes, machine translations, and your own commentary |
| **5. AI Agents & MCP / CLI** ([`vidleaf-mcp`](https://github.com/blackmirror69/vidleaf-mcp)) | `uvx vidleaf-mcp` / `npx` / `.mcpb` | Claude Desktop, Cursor, Cherry Studio, Windsurf & terminal — read timestamped captions or search quotes directly inside AI chats ([PyPI](https://pypi.org/project/vidleaf-mcp/)) |

---

## Option 1: Built-in URL Bar Domain Swap (Zero Install)

When watching a public YouTube, Bilibili, or X (Twitter) video, replace `youtube.com`, `bilibili.com`, or `x.com` with `vidleaf.app` in your browser's address bar and press `Enter`:

```text
YouTube (preserves ?t= start timestamp; also works on /shorts/, /live/, /embed/):
  Before: https://www.youtube.com/watch?v=zxRgfBXn6Mg&t=120s
  After:  https://www.vidleaf.app/watch?v=zxRgfBXn6Mg&t=120s

Bilibili (supports multi-part ?p=, ?t=, /bangumi/play/ep..., and ?bvid= lists):
  Before: https://www.bilibili.com/video/BV1GJ411x7h7?p=2
  After:  https://www.vidleaf.app/video/BV1GJ411x7h7?p=2

X / Twitter video posts (x.com or twitter.com):
  Before: https://x.com/OpenAI/status/1790066875705471001
  After:  https://vidleaf.app/OpenAI/status/1790066875705471001
```

---

## Option 2: Browser Bookmarklet (No Extension Needed)

1. Create a new bookmark in Chrome, Edge, Firefox, Arc, or Safari.
2. Name it **`Open in Vidleaf`**.
3. Copy the single-line `javascript:...` URL below into the bookmark's **URL** field:

```javascript
javascript:(function(){var E='https://vidleaf.app/open?url=',H=/(^|\.)(youtube\.com|youtu\.be|youtube-nocookie\.com|bilibili\.com|bilibili\.tv|biliintl\.com|b23\.tv|bili\.im|bili2233\.cn|tiktok\.com|vm\.tiktok\.com|vt\.tiktok\.com|vimeo\.com|facebook\.com|fb\.watch|fb\.com|douyin\.com|iesdouyin\.com|xiaohongshu\.com|rednote\.com|xhslink\.com|xhslink\.cn|x\.com|twitter\.com|t\.co)$/i,K=/^(i|home|explore|search|notifications|messages|settings|compose|hashtag|tos|privacy|intent|share|safety|login|logout|signup)$/i,T=/[.,;:!?]+$/;function P(v){var n=v&&/^[1-9]\d{0,3}$/.test(v)?Number(v):0;return n>=2&&n<=1000?String(n):''}function C(x){var s=String(x||'').trim();if(!s)return'';var dm=s.match(/bilibili:\/\/video\/(BV[0-9A-Za-z]{10}|av[1-9]\d{0,19}|[1-9]\d{0,19})(?:[/?#]([A-Za-z0-9\-._~:/?#@!$&*+,;=%]*))?/i);if(dm){var lw=dm[1].toLowerCase(),vd=lw.indexOf('bv')===0?'BV'+dm[1].slice(2):lw.indexOf('av')===0?'av'+dm[1].slice(2):'av'+dm[1],qs=dm[2]?dm[2].replace(T,'').split('#')[0].replace(/^[/?]+/,''):'',dq=new URLSearchParams(qs),ep=P(dq.get('p'));if(!ep&&dq.get('h5awaken')&&typeof atob==='function'){try{var aw=dq.get('h5awaken');if(aw.indexOf('%')>=0)aw=decodeURIComponent(aw);var b6=aw.trim().replace(/ /g,'+').replace(/-/g,'+').replace(/_/g,'/'),dc=atob(b6+'==='.slice((b6.length+3)%4)),ou=dc.charAt(0)==='{'?(JSON.parse(dc).open_app_url||''):(new URLSearchParams(dc.replace(/^\?/,'')).get('open_app_url')||'');if(/^https?%3a/i.test(ou))ou=decodeURIComponent(ou);if(ou)ep=P(new URL(ou).searchParams.get('p'))}catch(e){}}return'https://www.bilibili.com/video/'+vd+(ep?'?p='+ep:'')}var hm=s.match(/https?:\/\/[A-Za-z0-9\-._~:/?#@!$&*+,;=%]+/gi);if(hm){var f='';for(var j=0;j<hm.length;j++){var c=hm[j].replace(T,'');if(!f)f=c;try{if(H.test(new URL(c).hostname.toLowerCase()))return c}catch(e){}}return f}var bm=s.match(/(?:^|[^A-Za-z0-9@:/\\.-])(?:\/\/)?((?:(?:www|m|mobile|music|player|vm|vt|web|v)\.)?(?:youtube\.com|youtu\.be|youtube-nocookie\.com|bilibili\.com|bilibili\.tv|biliintl\.com|b23\.tv|bili\.im|bili2233\.cn|tiktok\.com|vimeo\.com|facebook\.com|fb\.watch|fb\.com|douyin\.com|iesdouyin\.com|xiaohongshu\.com|rednote\.com|xhslink\.com|xhslink\.cn|x\.com|twitter\.com|t\.co)\/[A-Za-z0-9\-._~:/?#@!$&*+,;=%]+)/i);if(bm)return'https://'+bm[1].replace(T,'');var bv=s.match(/(?:^|[^A-Za-z0-9])(BV[0-9A-Za-z]{10})(?:(?:\/p=|[?&]p=)([1-9]\d{0,3}))?(?![A-Za-z0-9])/);if(bv){var bp=P(bv[2]);return'https://www.bilibili.com/video/'+bv[1]+(bp?'?p='+bp:'')}var av=s.match(/(?:^|[^A-Za-z0-9])av([1-9]\d{0,19})(?:(?:\/p=|[?&]p=)([1-9]\d{0,3}))?(?![A-Za-z0-9])/i);if(av){var ap=P(av[2]);return'https://www.bilibili.com/video/av'+av[1]+(ap?'?p='+ap:'')}return s}var s='',u='',l=location,h=(l.hostname||'').toLowerCase(),p=l.pathname||'/',q=new URLSearchParams(l.search||''),t=q.get('t'),tp=t&&/^[0-9hms.]+$/i.test(t)?t:'';try{var g=String(getSelection()).trim();if(/bilibili:\/\/video\/|https?:\/\//i.test(g))s=C(g)}catch(e){}if(s){u=s}else if(H.test(h)){if(/(^|\.)(youtube\.com|youtube-nocookie\.com)$/i.test(h)){u=p==='/watch'&&q.get('v')?'https://www.youtube.com/watch?v='+encodeURIComponent(q.get('v'))+(tp?'&t='+encodeURIComponent(tp):''):/^\/(shorts|live|embed)\/[A-Za-z0-9_-]{11}\/?$/.test(p)?'https://www.youtube.com'+p.replace(/\/$/,''):''}else if(h==='youtu.be'){var y=p.replace(/^\/+|\/+$/g,'');u=/^[A-Za-z0-9_-]{11}$/.test(y)?'https://youtu.be/'+y+(tp?'?t='+encodeURIComponent(tp):''):''}else if(/(^|\.)bilibili\.com$/i.test(h)){if(/^\/(bangumi\/play\/(ep|ss)|cheese\/play\/ep)[1-9]\d*\/?$/i.test(p)){u='https://www.bilibili.com'+p.replace(/\/$/,'')}else{var b=p.match(/^\/video\/(BV[A-Za-z0-9]{10}|av\d+)/i),bv2=b?b[1]:/^\/(festival|list|medialist|blackboard)\//i.test(p)&&/^BV[A-Za-z0-9]{10}$/.test(q.get('bvid')||'')?q.get('bvid'):'';if(bv2){var ep2=q.get('p'),qp=[];if(ep2&&ep2!=='1'&&/^\d+$/.test(ep2))qp.push('p='+encodeURIComponent(ep2));if(tp)qp.push('t='+encodeURIComponent(tp));u='https://www.bilibili.com/video/'+bv2+(qp.length?'?'+qp.join('&'):'')}}}else if(/(^|\.)(bilibili\.tv|biliintl\.com)$/i.test(h)){var bi=p.match(/\/video\/([1-9]\d{0,19})\/?$/);u=bi?'https://www.bilibili.tv/en/video/'+bi[1]:''}else if(h==='vm.tiktok.com'||h==='vt.tiktok.com'){u=p.replace(/^\/+|\/+$/g,'')?l.href:''}else if(/(^|\.)tiktok\.com$/i.test(h)){if(!/^\/(?:@(?:[A-Za-z0-9._-]{1,64})?\/)?photo\/[1-9]\d{0,24}\/?$/.test(p)&&!/^\/(?:@[A-Za-z0-9._-]{1,64}\/live|share\/live\/[1-9]\d{0,24}|live)(\/|$)/.test(p))u=/^\/(?:@(?:[A-Za-z0-9._-]{1,64})?\/video\/[1-9]\d{0,24}|share\/video\/[1-9]\d{0,24}|(?:embed(?:\/v2)?|player\/v1)\/[1-9]\d{0,24}|t\/[A-Za-z0-9_-]{1,64})\/?$/.test(p)?'https://www.tiktok.com'+p.replace(/\/$/,''):h==='m.tiktok.com'&&/^\/v\/[1-9]\d{0,24}(?:\.html)?\/?$/.test(p)?'https://m.tiktok.com'+p.replace(/\/$/,''):''}else if(/(^|\.)vimeo\.com$/i.test(h)){if(!q.has('h')&&!/^\/(?:(?:video|videos|manage\/videos)\/)?[1-9]\d{0,19}\/[0-9a-fA-F]{6,64}\/?$/.test(p)&&!/^\/(review|ondemand|event)(\/|$)/.test(p)){var vm=h==='player.vimeo.com'?p.match(/^\/video\/([1-9]\d{0,19})\/?$/):p.match(/^\/(?:(?:video|videos|manage\/videos)\/|channels\/[A-Za-z0-9._-]{1,120}\/|groups\/[A-Za-z0-9._-]{1,120}\/videos\/|(?:album|showcase)\/[1-9]\d{0,19}\/video\/)?([1-9]\d{0,19})\/?$/);u=vm?'https://vimeo.com/'+vm[1]:''}}else if(/(^|\.)facebook\.com$/i.test(h)){if(p==='/watch'||p==='/watch/'||p==='/video.php'){var fv=q.getAll('v');u=fv.length===1&&/^[1-9]\d{0,19}$/.test(fv[0])?'https://www.facebook.com/watch/?v='+fv[0]:''}else if(p==='/story.php'){var sf=q.getAll('story_fbid'),fi=q.getAll('id');u=sf.length===1&&fi.length===1&&/^[1-9]\d{0,19}$/.test(sf[0])&&/^[1-9]\d{0,19}$/.test(fi[0])?'https://www.facebook.com/story.php?story_fbid='+sf[0]+'&id='+fi[0]:''}else{var fm=p.match(/^\/(?:reel|[A-Za-z0-9._-]+\/videos)\/([1-9]\d{0,19})\/?$/);u=fm?'https://www.facebook.com/watch/?v='+fm[1]:/^\/share\/[vr]\/[A-Za-z0-9_-]{1,64}\/?$/.test(p)?'https://www.facebook.com'+p:''}}else if(h==='fb.watch'){u=p.replace(/^\/+|\/+$/g,'')?l.href:''}else if(/(^|\.)(douyin\.com|iesdouyin\.com)$/i.test(h)){var d=q.get('modal_id'),dy=p.match(/^\/(?:share\/)?video\/(\d+)/);u=d&&/^\d+$/.test(d)?'https://www.douyin.com/video/'+d:dy?'https://www.douyin.com/video/'+dy[1]:''}else if(/(^|\.)(xiaohongshu|rednote)\.com$/i.test(h)){u=/^\/(explore|discovery\/item)\/[0-9a-fA-F]{24}\/?$/.test(p)?l.href:''}else if(/(^|\.)(x|twitter)\.com$/i.test(h)){var xm=p.match(/^\/(?:i(?:\/web)?\/status|statuses|([A-Za-z0-9_]{1,15})\/status(?:es)?)\/([1-9]\d{0,19})(?:\/(video|photo)\/([^/]*))?\/?$/i);if(xm&&(!xm[1]||!K.test(xm[1]))&&xm[3]!=='photo'&&!(xm[3]==='video'&&!/^[1-4]$/.test(xm[4]||'')))u='https://x.com/i/status/'+xm[2]+(xm[3]==='video'&&xm[4]!=='1'?'/video/'+xm[4]:'')}else{u=l.href}}if(!u){var i=prompt('Open in Vidleaf — paste a YouTube, Bilibili, TikTok, Vimeo, Facebook, X (Twitter), Douyin, or Xiaohongshu video URL or share text:');u=C(i);if(!u)return}var r=E+encodeURIComponent(u),w=open(r,'_blank','noopener,noreferrer');if(!w)l.href=r})();
```

### Smart Bookmarklet Capabilities

- **8-platform normalization & timestamp sync**: Recognizes YouTube (`/watch`, `/shorts/`, `/live/`, `/embed/`, `music.youtube.com`, `youtu.be`, preserving `?t=`), Bilibili (`BV`/`av` + `?p=` & `?t=`, `/bangumi/play/ep|ss`, `/cheese/play/ep`, `?bvid=` playlists, `bilibili.tv`), TikTok (`/@user/video/<id>`, `/share/video/<id>`, `/t/<token>`, `vm.tiktok.com`, `vt.tiktok.com`), public Vimeo (`vimeo.com/<id>`, channels/groups/showcases, `player.vimeo.com/video/<id>`), Facebook (`/watch/?v=`, `/video.php?v=`, `/reel/<id>`, `/<page>/videos/<id>`, `/share/v|r/<token>`, `/story.php`, `fb.watch`), X / Twitter (`x.com` / `twitter.com` video posts including `/video/1..4`), Douyin (`/video/` and feed `?modal_id=`), and Xiaohongshu / RedNote.
- **Selected link, mobile share copy & redirector unwrapping**: Highlight a video URL or glued mobile share snippet (even wrapped in `l.facebook.com`, `youtube.com/redirect`, `out.reddit.com`, or glued directly against CJK text, brackets, quotes, fullwidth punctuation, or emoji) inside a thread, blog post, or document and click the bookmarklet to open the clean URL directly.
- **Smart fallback prompt (`bilibili://`, schemeless URLs & `BV`/`av` IDs)**: Clicking it on any other tab opens a quick prompt where you can paste full Douyin/Xiaohongshu/TikTok/Bilibili share copy, `bilibili://video/...` mobile deep links (preserving `?p=`), schemeless URLs (`bilibili.com/video/BV...`, `youtu.be/...`, `b23.tv/...`, `v.douyin.com/...`, `vm.tiktok.com/...`, `vimeo.com/...`, `xhslink.com/...`), or bare/CJK-glued `BV...` / `av...` IDs.

---

## Option 3: Tampermonkey / Violentmonkey Userscript

If you use a userscript manager ([Violentmonkey](https://violentmonkey.github.io/) or [Tampermonkey](https://www.tampermonkey.net/)), install [`vidleaf-open.user.js`](./vidleaf-open.user.js):

1. **[Click here for 1-click Raw install (`vidleaf-open.user.js` v1.4.0)](https://raw.githubusercontent.com/blackmirror69/vidleaf-open/main/vidleaf-open.user.js)** (or open [`vidleaf-open.user.js`](./vidleaf-open.user.js) on GitHub and click **Raw**).
2. Open any YouTube, Bilibili, TikTok, Vimeo, Facebook, X (Twitter), Douyin, or Xiaohongshu video:
   - Click the inline **Open in Vidleaf** pill rendered next to the YouTube or Bilibili video toolbar (auto-localizes across English, Español, 简体中文, 繁體中文, 日本語, and Português; falls back to a dismissible corner pill on TikTok, Vimeo, Facebook videos/Reels, X video posts, YouTube Shorts, Douyin, and Xiaohongshu).
   - Press **`Alt + V`** to open the searchable transcript, or **`Alt + Shift + V`** (also available in the userscript menu) to jump straight to Vidleaf's timestamped chapter summary (`&goal=summary`).

---

## Option 4: Obsidian Video Citation Templates

Copy any template from [`obsidian/`](./obsidian) into your Obsidian Vault's templates folder:

- [`obsidian/video-citation-note.md`](./obsidian/video-citation-note.md) — Core **Templates** plugin (English, zero community plugins needed).
- [`obsidian/video-citation-note.zh-CN.md`](./obsidian/video-citation-note.zh-CN.md) — Core **Templates** plugin (Simplified Chinese / 简体中文).
- [`obsidian/templater-vidleaf-note.md`](./obsidian/templater-vidleaf-note.md) — **Templater** plugin version: prompts for a YouTube, Bilibili, TikTok, Vimeo, Facebook, X (Twitter), Douyin, or Xiaohongshu URL (or full mobile share copy, `bilibili://video/...` deep link, schemeless URL, or `BV`/`av` ID) on note creation and auto-populates clean YAML frontmatter (`source_url`, `vidleaf_reader`) plus direct transcript and chapter-summary links.

### How It Pairs with Vidleaf's Markdown Quote Export

In Vidleaf, check the exact caption rows you want to cite (merging split auto-caption fragments into complete thoughts) and click **Export → Markdown**. Vidleaf exports structured, source-linked blocks (localized across 6 UI languages) ready to paste straight into the template:

```markdown
# Justice: What's The Right Thing To Do? Episode 01

Source: <https://www.youtube.com/watch?v=kBdfcR-8hEY>

Caption source: platform human captions

Exported: 2026-12-05T08:00:00+00:00 · Vidleaf

## 00:01:02–00:01:12 · Michael Sandel

> Original: Suppose you're the driver of a trolley car, and your trolley car is hurtling down the track at sixty miles an hour.
>
> Translation: 假设你是一辆有轨电车的司机，电车正以每小时六十英里的速度沿着轨道疾驰。 [machine translation]
```

---

## Option 5: AI Coding & Chat Apps (`vidleaf-mcp`)

Using **Claude Desktop, Cursor, Cherry Studio, Windsurf, Cline, or Claude Code**? Install or run our companion zero-dependency MCP Server & CLI **[`blackmirror69/vidleaf-mcp`](https://github.com/blackmirror69/vidleaf-mcp)** directly via the official [PyPI](https://pypi.org/project/vidleaf-mcp/) short package command **`uvx vidleaf-mcp`** (also available via `npx -y github:blackmirror69/vidleaf-mcp` and the 1-click Claude Desktop `.mcpb` bundle) to fetch paginated `[MM:SS]` transcripts and search exact quotes directly inside AI conversations.

---

## Related Vidleaf Tools & Guides (6 Languages)

- **YouTube & YouTube Shorts Transcript Extractors**: [English (`/en/youtube-transcript`)](https://vidleaf.app/en/youtube-transcript) · [Español (`/es/youtube-transcript`)](https://vidleaf.app/es/youtube-transcript) · [简体中文 (`/zh/youtube-transcript`)](https://vidleaf.app/zh/youtube-transcript) · [繁體中文 (`/zh-Hant/youtube-transcript`)](https://vidleaf.app/zh-Hant/youtube-transcript) · [日本語 (`/ja/youtube-transcript`)](https://vidleaf.app/ja/youtube-transcript) · [Português (`/pt-BR/youtube-transcript`)](https://vidleaf.app/pt-BR/youtube-transcript) · [YouTube Shorts Transcript (EN)](https://vidleaf.app/en/youtube-shorts-transcript) · [YouTube Shorts 字幕提取 (ZH)](https://vidleaf.app/zh/youtube-shorts-transcript)
- **YouTube & Bilibili Video Summarizers with Timestamps**: [YouTube Summary (EN)](https://vidleaf.app/en/youtube-summary) · [Español (`/es/youtube-summary`)](https://vidleaf.app/es/youtube-summary) · [简体中文 (`/zh/youtube-summary`)](https://vidleaf.app/zh/youtube-summary) · [Bilibili Video Summarizer (EN)](https://vidleaf.app/en/bilibili-summary) · [B站视频总结 (ZH)](https://vidleaf.app/zh/bilibili-summary) — Chapter outlines and timestamped key points linked back to verifiable source captions.
- **TikTok & Vimeo Transcript Extractors**: [TikTok Transcript (EN)](https://vidleaf.app/en/tiktok-video-transcript) · [TikTok (ES)](https://vidleaf.app/es/tiktok-video-transcript) · [TikTok 视频转文字 (ZH)](https://vidleaf.app/zh/tiktok-video-transcript) · [Vimeo Transcript (EN)](https://vidleaf.app/en/vimeo-video-transcript) · [Vimeo (ES)](https://vidleaf.app/es/vimeo-video-transcript) · [Vimeo 字幕提取 (ZH)](https://vidleaf.app/zh/vimeo-video-transcript)
- **Facebook, X (Twitter), Bilibili, Douyin & Xiaohongshu Extractors**: [Facebook Video & Reels (EN)](https://vidleaf.app/en/facebook-video-transcript) · [X / Twitter Video (EN)](https://vidleaf.app/en/x-video-transcript) · [Bilibili (EN)](https://vidleaf.app/en/bilibili-transcript) · [Bilibili (ES)](https://vidleaf.app/es/bilibili-transcript) · [B站字幕提取 (ZH)](https://vidleaf.app/zh/bilibili-transcript) · [Douyin Transcript (EN)](https://vidleaf.app/en/douyin-transcript) · [抖音视频转文字 (ZH)](https://vidleaf.app/zh/douyin-transcript) · [Xiaohongshu / RedNote Transcript (EN)](https://vidleaf.app/en/xiaohongshu-transcript) · [小红书视频转文字 (ZH)](https://vidleaf.app/zh/xiaohongshu-transcript)
- **Video Subtitle Translator, Local MP4/MOV, Meeting Audio & SRT Converter**: [Video Subtitle Translator (EN)](https://vidleaf.app/en/video-subtitle-translator) · [视频字幕翻译 (ZH)](https://vidleaf.app/zh/video-subtitle-translator) · [MP4 to Text (EN)](https://vidleaf.app/en/mp4-to-text) · [Meeting Recording to Text (EN)](https://vidleaf.app/en/meeting-recording-transcript) · [Free Local SRT/VTT Converter (EN)](https://vidleaf.app/en/srt-converter) · [Transcribe Audio (EN)](https://vidleaf.app/en/transcribe-audio-to-text) · [MP4 视频转文字 (ZH)](https://vidleaf.app/zh/mp4-to-text) · [会议录音转纪要 (ZH)](https://vidleaf.app/zh/meeting-recording-transcript) · [SRT 字幕格式转换 (ZH)](https://vidleaf.app/zh/srt-converter)
- **1-on-1 Competitor Alternatives (Available Across All 6 Languages)**: [DownSub Alternative](https://vidleaf.app/en/alternatives/downsub) · [NoteGPT Alternative](https://vidleaf.app/en/alternatives/notegpt) · [Tactiq Alternative](https://vidleaf.app/en/alternatives/tactiq) · [Filmot Alternative](https://vidleaf.app/en/alternatives/filmot)
- **Bilibili SRT, Podcast, No-Caption & Exact-Quote Workflow Guides**: [Bilibili SRT Subtitle Guide (EN)](https://vidleaf.app/en/guides/bilibili-srt) · [B站 SRT 字幕指南 (ZH)](https://vidleaf.app/zh/guides/bilibili-srt) · [Podcast Speaker Labels (EN)](https://vidleaf.app/en/guides/youtube-podcast-transcription) · [Transcripts Without Captions (EN)](https://vidleaf.app/en/guides/youtube-transcript-without-captions) · [Search Exact Quotes (EN)](https://vidleaf.app/en/guides/search-youtube-transcript) · [Compare Tools (EN)](https://vidleaf.app/en/guides/youtube-transcript-tools-comparison) · [Markdown Research Notes (EN)](https://vidleaf.app/en/guides/youtube-transcript-to-research-notes) · [Bilingual Notes (EN)](https://vidleaf.app/en/guides/youtube-bilingual-notes)
- **Public CC BY Lecture & Interview Transcripts (100 Full Lectures, 6 Languages)**: [English Library (`/en/transcripts/`)](https://vidleaf.app/en/transcripts/) · [Biblioteca en Español (`/es/transcripts/`)](https://vidleaf.app/es/transcripts/) · [中文公开课逐字稿文库 (`/zh/transcripts/`)](https://vidleaf.app/zh/transcripts/)

## Privacy & Permissions

- **Zero analytics or silent background requests**: Both the bookmarklet and userscript run 100% locally in your browser and only navigate to `https://vidleaf.app/open?url=...` when you explicitly click the button or press `Alt + V` / `Alt + Shift + V`.
- **Captions-first, transparent no-caption fallback**: Checking, searching, and exporting existing platform captions on Vidleaf is free without signing in and without daily reading caps; audio transcription and speaker detection are only started after showing video duration and receiving explicit confirmation when a video has no available captions.

## License

Released under the [MIT License](./LICENSE).
