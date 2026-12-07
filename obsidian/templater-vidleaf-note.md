<%*
/**
 * Vidleaf × Obsidian Templater Video Citation Note (v1.4.0)
 * Requires the Obsidian "Templater" community plugin.
 * Prompts for a YouTube, Bilibili, TikTok, Vimeo, Facebook, X (Twitter), Douyin, or Xiaohongshu URL
 * (or mobile share copy, bilibili://video/... deep link, schemeless link, or BV/av ID) and automatically
 * builds both the canonical source URL and the one-click Vidleaf transcript link.
 */
function cleanPastedInput(raw) {
  const text = String(raw || "").trim();
  if (!text) return "";
  const trailRe = /[.,;:!?]+$/;
  const hostRe = /(^|\.)(youtube\.com|youtu\.be|youtube-nocookie\.com|bilibili\.com|bilibili\.tv|biliintl\.com|b23\.tv|bili\.im|bili2233\.cn|tiktok\.com|vm\.tiktok\.com|vt\.tiktok\.com|vimeo\.com|facebook\.com|fb\.watch|fb\.com|douyin\.com|iesdouyin\.com|xiaohongshu\.com|rednote\.com|xhslink\.com|xhslink\.cn|x\.com|twitter\.com|t\.co)$/i;
  const parsePart = (p) => {
    if (!p || !/^[1-9]\d{0,3}$/.test(p)) return "";
    const n = Number(p);
    return n >= 2 && n <= 1000 ? String(n) : "";
  };
  const dm = text.match(/bilibili:\/\/video\/(BV[0-9A-Za-z]{10}|av[1-9]\d{0,19}|[1-9]\d{0,19})(?:[/?#]([A-Za-z0-9\-._~:/?#@!$&*+,;=%]*))?/i);
  if (dm) {
    const low = dm[1].toLowerCase();
    const vid = low.startsWith("bv") ? "BV" + dm[1].slice(2) : (low.startsWith("av") ? "av" + dm[1].slice(2) : "av" + dm[1]);
    const qs = dm[2] ? dm[2].replace(trailRe, "").split("#")[0].replace(/^[/?]+/, "") : "";
    const q = new URLSearchParams(qs);
    let ep = parsePart(q.get("p"));
    if (!ep && q.get("h5awaken") && typeof atob === "function") {
      try {
        let aw = q.get("h5awaken");
        if (aw.includes("%")) aw = decodeURIComponent(aw);
        const b64 = aw.trim().replace(/ /g, "+").replace(/-/g, "+").replace(/_/g, "/");
        const dec = atob(b64 + "===".slice((b64.length + 3) % 4));
        let ou = dec.startsWith("{") ? (JSON.parse(dec).open_app_url || "") : (new URLSearchParams(dec.replace(/^\?/, "")).get("open_app_url") || "");
        if (/^https?%3a/i.test(ou)) ou = decodeURIComponent(ou);
        if (ou) ep = parsePart(new URL(ou).searchParams.get("p"));
      } catch (_) {}
    }
    return "https://www.bilibili.com/video/" + vid + (ep ? "?p=" + ep : "");
  }
  const httpMatches = text.match(/https?:\/\/[A-Za-z0-9\-._~:/?#@!$&*+,;=%]+/gi);
  if (httpMatches) {
    let first = "";
    for (const m of httpMatches) {
      const cleaned = m.replace(trailRe, "");
      if (!first) first = cleaned;
      try {
        if (hostRe.test(new URL(cleaned).hostname.toLowerCase())) return cleaned;
      } catch (_) {}
    }
    return first;
  }
  const bm = text.match(/(?:^|[^A-Za-z0-9@:/\\.-])(?:\/\/)?((?:(?:www|m|mobile|music|player|vm|vt|web|v)\.)?(?:youtube\.com|youtu\.be|youtube-nocookie\.com|bilibili\.com|bilibili\.tv|biliintl\.com|b23\.tv|bili\.im|bili2233\.cn|tiktok\.com|vimeo\.com|facebook\.com|fb\.watch|fb\.com|douyin\.com|iesdouyin\.com|xiaohongshu\.com|rednote\.com|xhslink\.com|xhslink\.cn|x\.com|twitter\.com|t\.co)\/[A-Za-z0-9\-._~:/?#@!$&*+,;=%]+)/i);
  if (bm) return "https://" + bm[1].replace(trailRe, "");
  const bv = text.match(/(?:^|[^A-Za-z0-9])(BV[0-9A-Za-z]{10})(?:(?:\/p=|[?&]p=)([1-9]\d{0,3}))?(?![A-Za-z0-9])/);
  if (bv) {
    const ep = parsePart(bv[2]);
    return "https://www.bilibili.com/video/" + bv[1] + (ep ? "?p=" + ep : "");
  }
  const av = text.match(/(?:^|[^A-Za-z0-9])av([1-9]\d{0,19})(?:(?:\/p=|[?&]p=)([1-9]\d{0,3}))?(?![A-Za-z0-9])/i);
  if (av) {
    const ep = parsePart(av[2]);
    return "https://www.bilibili.com/video/av" + av[1] + (ep ? "?p=" + ep : "");
  }
  return text;
}

const rawInput = (await tp.system.prompt("Paste YouTube, Bilibili, TikTok, Vimeo, Facebook, X (Twitter), Douyin, or Xiaohongshu video URL or share text:")) || "";
const videoUrl = cleanPastedInput(rawInput);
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
