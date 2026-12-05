<%*
/**
 * Vidleaf × Obsidian Templater Video Citation Note (v1.3.0)
 * Requires the Obsidian "Templater" community plugin.
 * Prompts for a YouTube, Bilibili, TikTok, Vimeo, Facebook, X (Twitter), Douyin, or Xiaohongshu URL and automatically
 * builds both the canonical source URL and the one-click Vidleaf transcript link.
 */
const rawInput = (await tp.system.prompt("Paste YouTube, Bilibili, TikTok, Vimeo, Facebook, X (Twitter), Douyin, or Xiaohongshu video URL:")) || "";
const videoUrl = rawInput.trim();
const vidleafOpenUrl = videoUrl
  ? "https://vidleaf.app/open?url=" + encodeURIComponent(videoUrl)
  : "https://vidleaf.app/en/youtube-transcript";
const vidleafSummaryUrl = videoUrl
  ? "https://vidleaf.app/open?url=" + encodeURIComponent(videoUrl) + "&goal=summary"
  : "";

let directSwapUrl = "";
try {
  const parsed = new URL(videoUrl);
  const host = parsed.hostname.toLowerCase();
  const t = parsed.searchParams.get("t");
  const tSafe = t && /^[0-9hms.]+$/i.test(t) ? t : "";
  if (/(^|\.)youtube\.com$/.test(host)) {
    if (parsed.pathname === "/watch" && parsed.searchParams.get("v")) {
      directSwapUrl = "https://www.vidleaf.app/watch?v=" + encodeURIComponent(parsed.searchParams.get("v")) + (tSafe ? "&t=" + encodeURIComponent(tSafe) : "");
    } else if (/^\/(shorts|live|embed)\/[A-Za-z0-9_-]{11}\/?$/.test(parsed.pathname)) {
      directSwapUrl = "https://www.vidleaf.app" + parsed.pathname.replace(/\/$/, "");
    }
  } else if (/(^|\.)bilibili\.com$/.test(host)) {
    if (/^\/(bangumi\/play\/(ep|ss)|cheese\/play\/ep)[1-9]\d*\/?$/i.test(parsed.pathname)) {
      directSwapUrl = "https://www.vidleaf.app" + parsed.pathname.replace(/\/$/, "");
    } else if (/^\/video\/(BV[A-Za-z0-9]{10}|av\d+)/i.test(parsed.pathname)) {
      const bv = parsed.pathname.match(/^\/video\/(BV[A-Za-z0-9]{10}|av\d+)/i)[1];
      const p = parsed.searchParams.get("p");
      const qp = [];
      if (p && p !== "1" && /^\d+$/.test(p)) qp.push("p=" + encodeURIComponent(p));
      if (tSafe) qp.push("t=" + encodeURIComponent(tSafe));
      directSwapUrl = "https://www.vidleaf.app/video/" + bv + (qp.length ? "?" + qp.join("&") : "");
    }
  } else if (/(^|\.)(x|twitter)\.com$/.test(host)) {
    const xm = parsed.pathname.match(/^\/(?:i(?:\/web)?\/status|statuses|([A-Za-z0-9_]{1,15})\/status(?:es)?)\/([1-9]\d{0,19})(?:\/video\/([1-4]))?\/?$/i);
    if (xm) {
      const handle = xm[1] && xm[1].toLowerCase() !== "i" ? xm[1] : null;
      const vSuffix = xm[3] && xm[3] !== "1" ? "/video/" + xm[3] : "";
      directSwapUrl = handle
        ? `https://vidleaf.app/${handle}/status/${xm[2]}${vSuffix}`
        : `https://vidleaf.app/i/status/${xm[2]}${vSuffix}`;
    }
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
- **Read & Search Transcript**: [Open in Vidleaf ↗](<% vidleafOpenUrl %>)<% vidleafSummaryUrl ? ` · [Chapter Summary ↗](${vidleafSummaryUrl})` : "" %><% directSwapUrl ? ` · Direct URL swap: <${directSwapUrl}>` : "" %>

## Summary & Synthesis (My Own Words)

- <% tp.file.cursor() %>

---

## Timestamped Quotes (Paste Vidleaf Markdown Export Below)

<!-- In Vidleaf, select exact caption rows -> Export -> Markdown, then paste below -->
