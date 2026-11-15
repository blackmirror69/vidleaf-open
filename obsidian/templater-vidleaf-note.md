<%*
/**
 * Vidleaf × Obsidian Templater Video Citation Note
 * Requires the Obsidian "Templater" community plugin.
 * Prompts for a YouTube, Bilibili, Douyin, or Xiaohongshu URL and automatically
 * builds both the canonical source URL and the one-click Vidleaf transcript link.
 */
const rawInput = (await tp.system.prompt("Paste YouTube, Bilibili, Douyin, or Xiaohongshu video URL:")) || "";
const videoUrl = rawInput.trim();
const vidleafOpenUrl = videoUrl
  ? "https://vidleaf.app/open?url=" + encodeURIComponent(videoUrl)
  : "https://vidleaf.app/en/youtube-transcript";

let directSwapUrl = "";
try {
  const parsed = new URL(videoUrl);
  const host = parsed.hostname.toLowerCase();
  if ((host === "www.youtube.com" || host === "youtube.com" || host === "m.youtube.com") && parsed.pathname === "/watch" && parsed.searchParams.get("v")) {
    directSwapUrl = "https://www.vidleaf.app/watch?v=" + encodeURIComponent(parsed.searchParams.get("v"));
  } else if ((host === "www.bilibili.com" || host === "bilibili.com") && /^\/video\/(BV[A-Za-z0-9]+|av\d+)/i.test(parsed.pathname)) {
    const bv = parsed.pathname.match(/^\/video\/(BV[A-Za-z0-9]+|av\d+)/i)[1];
    const p = parsed.searchParams.get("p");
    directSwapUrl = "https://www.vidleaf.app/video/" + bv + (p && p !== "1" ? "?p=" + encodeURIComponent(p) : "");
  }
} catch (_) {}
-%>
---
title: "<% tp.file.title %>"
type: video-note
source_url: "<% videoUrl %>"
vidleaf_reader: "<% directSwapUrl || vidleafOpenUrl %>"
captured: "<% tp.date.now("YYYY-MM-DD") %>"
caption_source: ""
tags:
  - source/video
  - vidleaf
---

# <% tp.file.title %>

- **Original Video**: <% videoUrl ? `<${videoUrl}>` : "*(paste video URL)*" %>
- **Read & Search Transcript**: [Open in Vidleaf ↗](<% vidleafOpenUrl %>)<% directSwapUrl ? ` · Direct URL swap: <${directSwapUrl}>` : "" %>

## Summary & Synthesis (My Own Words)

- <% tp.file.cursor() %>

---

## Timestamped Quotes (Paste Vidleaf Markdown Export Below)

<!-- In Vidleaf, select exact caption rows -> Export -> Markdown, then paste below -->
