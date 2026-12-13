<%*
/**
 * Vidleaf × Obsidian Templater Video & Podcast Citation Note (v1.5.0)
 * Requires the Obsidian "Templater" community plugin.
 * Prompts for a URL, mobile share copy, bilibili:// / biliintl:// deep link, schemeless link, or BV/av ID across
 * YouTube, Bilibili, TikTok, Vimeo, Facebook, X (Twitter), Douyin, Xiaohongshu, Xiaoyuzhou, Ximalaya,
 * Apple Podcasts, public Podcast RSS feeds, Toutiao / Xigua Video, and CCTV / CNTV.
 */
function cleanPastedInput(raw) {
  const text = String(raw || "").trim();
  if (!text) return "";
  const hostRe = /(^|\.)(youtube\.com|youtu\.be|youtube-nocookie\.com|bilibili\.com|bilibili\.tv|biliintl\.com|b23\.tv|bili\.im|bili2233\.cn|tiktok\.com|vm\.tiktok\.com|vt\.tiktok\.com|vimeo\.com|facebook\.com|fb\.watch|fb\.com|douyin\.com|iesdouyin\.com|xiaohongshu\.com|rednote\.com|xhslink\.com|xhslink\.cn|x\.com|twitter\.com|t\.co|xiaoyuzhoufm\.com|ximalaya\.com|xima\.tv|podcasts\.apple\.com|itunes\.apple\.com|toutiao\.com|ixigua\.com|cctv\.com|cntv\.cn)$/i;
  const shortHostRe = /^(?:b23\.tv|bili\.im|bili2233\.cn|vm\.tiktok\.com|vt\.tiktok\.com|fb\.watch|v\.douyin\.com|t\.co|v\.ixigua\.com|(?:www\.)?(?:xhslink\.(?:com|cn)|xima\.tv))$/i;
  const xSkipRe = /^(i|home|explore|search|notifications|messages|settings|compose|hashtag|tos|privacy|intent|share|safety|login|logout|signup|account|admin|api|static)$/i;
  const xmReservedRe = /^(sound|album|albums|zhubo|selfshare|channel|revision|m-revision|jt|mobile|mobile-playpage|v1|v2|v3|tracks|download|search|live|ting|my|discovery|explore)$/;
  const tailRe = /[\u2018-\u201d\uff0c\uff01\uff1f\uff1b\uff1a\uff08\uff09\uff3b\uff3d\uff5b\uff5d\uff5e\u3001-\u303f\u2600-\u27bf\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af\uf900-\ufaff\ud800-\udfff]/;
  const gluedNextHttpRe = /[\u2018-\u201d\uff0c\uff01\uff1f\uff1b\uff1a\uff08\uff09\uff3b\uff3d\uff5b\uff5d\uff5e\u3001-\u303f\u2600-\u27bf\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af\uf900-\ufaff\ud800-\udfff][^:/\\?=%&]*?(?=https?:\/\/)/i;
  const applePrefixRe = /^https?:\/\/(?:podcasts|itunes)\.apple\.com(?:\/[A-Za-z]{2})?\/podcast\/(?:[^/\s<>"'`\[\](){}?#]+\/)?id[1-9]\d{4,14}\/?/i;
  const httpScanRe = /https?:\/\/(?:(?:podcasts|itunes)\.apple\.com(?:\/[A-Za-z]{2})?\/podcast\/(?:[^/\s<>"'`\[\](){}?#]+\/)?id[1-9]\d{4,14}\/?(?![0-9A-Za-z_/%-])(?:[?#][^\s<>"'`\[\](){}]*)?|(?:(?:www|m)\.)?douyin\.com\/(?!(?:share\/)?(?:video|note)(?:\/|[?#]|$))[^\s<>"'`\[\](){}?#]*\?(?:[^#\s<>"'`\[\](){}]*&)?modal_id=\d{10,25}(?!\d)[^#\s<>"'`\[\](){}]*(?:#[^\s<>"'`\[\](){}]*)?|[^\s<>"'`\[\](){}?#\u2018-\u201d\uff0c\uff01\uff1f\uff1b\uff1a\uff08\uff09\uff3b\uff3d\uff5b\uff5d\uff5e\u3001-\u303f\u2600-\u27bf\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af\uf900-\ufaff\ud800-\udfff]*(?:[?#][^\s<>"'`\[\](){}]*)?)/gi;
  const trailPunctRe = /[.,;:!?]+$/;
  const parsePart = (p) => {
    if (!p || !/^[1-9]\d{0,3}$/.test(p)) return "";
    const n = Number(p);
    return n >= 2 && n <= 1000 ? String(n) : "";
  };
  const resolveXmTrack = (path, params, depth = 0) => {
    const sm = path.match(/^\/(?:selfshare\/|[1-9]\d{0,19}\/)?sound\/([1-9]\d{0,19})\/?$/);
    if (sm) return "https://www.ximalaya.com/sound/" + sm[1];
    const cm = path.match(/^\/([a-z][a-z0-9_-]{1,31})\/([1-9]\d{0,19})\/([1-9]\d{0,19})\/?$/);
    if (cm && !xmReservedRe.test(cm[1])) return "https://www.ximalaya.com/sound/" + cm[3];
    if (!depth && /^\/jt\/[A-Za-z0-9_-]{1,32}\/?$/.test(path) && params) {
      const jts = params.getAll("jt").map((v) => v.trim()).filter(Boolean);
      if (jts.length === 1 && jts[0].length <= 2048 && !/[\s\x00-\x1f\x7f]/.test(jts[0])) {
        try {
          const iu = new URL(jts[0]);
          if ((iu.protocol === "http:" || iu.protocol === "https:") && !iu.username && !iu.password && !iu.port && /^(?:(?:www|m|mobile)\.)?ximalaya\.com$/i.test(iu.hostname)) {
            return resolveXmTrack(iu.pathname || "/", iu.searchParams, 1);
          }
        } catch (_) {}
      }
    }
    return "";
  };
  const parseRss = (cand) => {
    if (!cand || cand.length > 2048 || /[\s\x00-\x1f\x7f]/.test(cand)) return "";
    let u;
    try { u = new URL(cand); } catch (_) { return ""; }
    if ((u.protocol !== "http:" && u.protocol !== "https:") || u.username || u.password || u.port) return "";
    const h = (u.hostname || "").toLowerCase();
    if (!h || h === "localhost" || /\.(?:localhost|local|internal|arpa)$/.test(h) || !/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/.test(h) || /^\d+$/.test(h.split(".").pop())) return "";
    const path = u.pathname || "/";
    const isXmRss = (h === "ximalaya.com" || h === "www.ximalaya.com") && /^\/album\/\d+\.xml$/i.test(path);
    if (!isXmRss && (hostRe.test(h) || /(^|\.)(vidleaf\.app|downsub\.com|savesubs\.com|pan\.quark\.cn|pan\.baidu\.com|alipan\.com|aliyundrive\.com|drive\.google\.com|idriveshare\.com|1drv\.ms|onedrive\.live\.com|dropbox\.com|mega\.nz|123pan\.com|weiyun\.com|115\.com|lanzou[a-z0-9]*\.com)$/i.test(h))) return "";
    if (!path || path === "/" || path.includes("://") || (u.search || "").includes("://") || /(?:^|\/)sitemap[^/]*\.xml$|\/(?:robots\.txt|opensearch\.xml|manifest\.xml|browserconfig\.xml|crossdomain\.xml)$/i.test(path)) return "";
    const ok = isXmRss || (/^(?:feeds|rss|feed)\./.test(h) && path.length > 1) ||
      (/^(?:www\.)?anchor\.fm$/.test(h) && /^\/s\/[^/]+\/podcast\/rss\/?$/i.test(path)) ||
      (/^(?:www\.)?omnycontent\.com$/.test(h) && /^\/d\/playlist\/.+/i.test(path)) ||
      (/^(?:www\.)?audioboom\.com$/.test(h) && /^\/channels\/.+/i.test(path)) ||
      (h === "api.substack.com" && /^\/feed\/podcast(?:\/.*)?$/i.test(path)) ||
      (/^(?:www\.)?pinecast\.com$/.test(h) && /^\/feed\/.+/i.test(path)) ||
      (/^(?:www\.)?spreaker\.com$/.test(h) && /^\/show\/[^/]+\/episodes\/feed\/?$/i.test(path)) ||
      (h === "podcasts.files.bbci.co.uk" && path.length > 1) ||
      /\.(?:rss|xml)$/i.test(path) ||
      /^\/(?:.*\/)?(?:feed\/podcast|podcast\/feed|podcast\/rss|episodes\/feed|rss|feed)\/?$/i.test(path);
    if (!ok) return "";
    const base = u.protocol + "//" + h + path + (u.search || "");
    if (base.length + 28 > 2048) return "";
    const frag = (u.hash || "").replace(/^#/, "");
    if (frag) {
      const em = frag.match(/^vidleaf_ep=([0-9a-fA-F]{16})$/);
      if (em) return base + "#vidleaf_ep=" + em[1].toLowerCase();
      if (/^vidleaf_ep=/i.test(frag)) return "";
    }
    return base;
  };
  const isDirectVideo = (u) => {
    const h = (u.hostname || "").toLowerCase(), p = u.pathname || "/", q = u.searchParams;
    if (shortHostRe.test(h)) return Boolean(p.replace(/^\/+|\/+$/g, ""));
    if (/(^|\.)(youtube\.com|youtube-nocookie\.com)$/i.test(h)) return ((p === "/watch" || p === "/watch/") && /^[A-Za-z0-9_-]{11}$/.test(q.get("v") || "") && !/^BV1[0-9A-Za-z]{8}$/.test(q.get("v") || "")) || /^\/(shorts|live|embed|v|e)\/[A-Za-z0-9_-]{11}\/?$/.test(p);
    if (h === "youtu.be") { const y = p.replace(/^\/+|\/+$/g, ""); return /^[A-Za-z0-9_-]{11}$/.test(y) && !/^BV1[0-9A-Za-z]{8}$/.test(y); }
    if (/(^|\.)bilibili\.com$/i.test(h)) return /^\/(?:[A-Za-z]{2,3}(?:-[A-Za-z0-9]{2,8}){0,2}\/)?(?:(?:bangumi\/play\/(?:ep|ss)|cheese\/play\/ep)[1-9]\d{0,19}|(?:video\/)?(?:BV[0-9A-Za-z]{10}|av[1-9]\d{0,19})(?:\/p=[1-9]\d{0,3})?)\/?$/i.test(p) || (/^\/(?:[A-Za-z]{2,3}(?:-[A-Za-z0-9]{2,8}){0,2}\/)?(?:list\/watchlater|(?:festival|list|medialist|blackboard)\/)/i.test(p) && /^BV[0-9A-Za-z]{10}$/.test(q.get("bvid") || ""));
    if (/(^|\.)(bilibili\.tv|biliintl\.com)$/i.test(h)) return /^(?:\/[A-Za-z]{2,3}(?:-[A-Za-z0-9]{2,8}){0,2})?\/video\/[1-9]\d{0,19}\/?$/.test(p);
    if (/(^|\.)tiktok\.com$/i.test(h)) return !/^\/(?:@(?:[A-Za-z0-9._-]{1,64})?\/)?photo\/[1-9]\d{0,24}\/?$/.test(p) && !/^\/(?:@[A-Za-z0-9._-]{1,64}\/live|share\/live\/[1-9]\d{0,24}|live|music)(\/|$)/.test(p) && (/^\/(?:@(?:[A-Za-z0-9._-]{1,64})?\/video\/[1-9]\d{0,24}|share\/video\/[1-9]\d{0,24}|(?:embed(?:\/v2)?|player\/v1)\/[1-9]\d{0,24}|t\/[A-Za-z0-9_-]{1,64})\/?$/.test(p) || (h === "m.tiktok.com" && /^\/v\/[1-9]\d{0,24}(?:\.html)?\/?$/.test(p)));
    if (/^(?:(?:www|m|player)\.)?vimeo\.com$/i.test(h)) return !q.has("h") && !/^\/(?:(?:video|videos|manage\/videos)\/)?[1-9]\d{0,19}\/[0-9a-fA-F]{6,64}\/?$/.test(p) && !/^\/(review|ondemand|event)(\/|$)/.test(p) && (h === "player.vimeo.com" ? /^\/video\/[1-9]\d{0,19}\/?$/.test(p) : /^\/(?:(?:video|videos|manage\/videos)\/|channels\/[A-Za-z0-9._-]{1,120}\/|groups\/[A-Za-z0-9._-]{1,120}\/videos\/|(?:album|showcase)\/[1-9]\d{0,19}\/video\/)?[1-9]\d{0,19}\/?$/.test(p));
    if (/^(?:(?:www|m|web|mbasic)\.)?(?:facebook|fb)\.com$/i.test(h)) return ((p === "/watch" || p === "/watch/" || p === "/video.php") && q.getAll("v").length === 1 && /^[1-9]\d{0,19}$/.test(q.get("v") || "")) || (p === "/story.php" && q.getAll("story_fbid").length === 1 && q.getAll("id").length === 1 && /^[1-9]\d{0,19}$/.test(q.get("story_fbid") || "") && /^[1-9]\d{0,19}$/.test(q.get("id") || "")) || /^\/(?:reels?|videos|(?:[A-Za-z0-9._~-]|%[0-9A-Fa-f]{2}){1,160}\/videos(?:\/(?:[A-Za-z0-9._~-]|%[0-9A-Fa-f]{2}){1,160})?)\/[1-9]\d{0,19}\/?$/.test(p) || /^\/share\/[vr]\/[A-Za-z0-9_-]{1,64}\/?$/.test(p);
    if (/^(?:(?:www|m)\.)?(?:douyin|iesdouyin)\.com$/i.test(h)) return /^\/(?:share\/)?video\/\d{10,25}\/?$/.test(p) || (/^(?:(?:www|m)\.)?douyin\.com$/i.test(h) && !/^\/(?:share\/)?(?:video|note)(\/|$)/i.test(p) && q.getAll("modal_id").length === 1 && /^\d{10,25}$/.test(q.get("modal_id") || ""));
    if (/^(?:(?:www|m)\.)?(?:xiaohongshu|rednote)\.com$/i.test(h)) return /^\/(?:explore|discovery\/item|user\/profile\/[0-9a-fA-F]{24})\/[0-9a-fA-F]{24}\/?$/.test(p);
    if (/^(?:(?:www|m|mobile)\.)?(?:x|twitter)\.com$/i.test(h)) { const xm = p.match(/^\/(?:i(?:\/web)?\/status|statuses|([A-Za-z0-9_]{1,15})\/status(?:es)?)\/([1-9]\d{0,19})(?:\/(video|photo)\/([^/]*))?\/?$/i); return Boolean(xm && (!xm[1] || !xSkipRe.test(xm[1])) && xm[3] !== "photo" && !(xm[3] === "video" && !/^[1-4]$/.test(xm[4] || ""))); }
    if (/^(?:(?:www|m)\.)?xiaoyuzhoufm\.com$/i.test(h)) return /^\/episode\/[0-9a-fA-F]{24}\/?$/.test(p);
    if (/^(?:(?:www|m|mobile)\.)?ximalaya\.com$/i.test(h)) return Boolean(resolveXmTrack(p, q, 0));
    if (h === "podcasts.apple.com" || h === "itunes.apple.com") return /^(?:\/[A-Za-z]{2})?\/podcast\/(?:[^/?#\s<>"'`\[\](){}]+\/)?id[1-9]\d{4,14}\/?$/.test(p) && q.getAll("i").length === 1 && /^[1-9]\d{5,19}$/.test(q.get("i") || "");
    if (/^(?:(?:www|m)\.)?(?:toutiao|ixigua)\.com$/i.test(h)) return /toutiao\.com$/i.test(h) ? /^\/(?:video\/\d{10,25}|is\/[A-Za-z0-9_-]{1,64})\/?$/.test(p) : /^\/(?:video\/)?\d{10,25}\/?$/.test(p);
    if (/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)*(?:cctv\.com|cntv\.cn)$/i.test(h)) return !/^\/(?:live|epg)(\/|$)/i.test(p) && (/^\/(?:\d{4}\/\d{2}\/\d{2}\/VIDE[A-Za-z0-9]{10,40}\.s?html|(?:v\/v1\/)?VIDE[A-Za-z0-9]{10,40}\.s?html|video\/[A-Za-z0-9_-]{1,32}\/[0-9a-fA-F]{32}\/?)$/.test(p) || (q.getAll("guid").map((v) => v.trim()).filter(Boolean).length === 1 && /^[0-9a-fA-F]{32}$/.test((q.get("guid") || "").trim())) || (q.getAll("pid").map((v) => v.trim()).filter(Boolean).length === 1 && /^[0-9a-fA-F]{32}$/.test((q.get("pid") || "").trim())) || (/^\/\d{4}\/\d{2}\/\d{2}\/ARTI[A-Za-z0-9]{10,40}\.s?html$/.test(p) && /^[a-z0-9]{1,24}\.(?:cctv\.com|cntv\.cn)$/.test(h)));
    return false;
  };
  const trimQuery = (query) => {
    if (!query || !tailRe.test(query)) return query;
    const parts = query.split("&");
    let idx = parts.length - 1;
    while (idx > 0 && !parts[idx].includes("=")) idx--;
    const seg = parts[idx], m = tailRe.exec(seg);
    if (m && !(m.index > 0 && seg.charAt(m.index - 1) === "=")) return parts.slice(0, idx).concat([seg.slice(0, m.index)]).join("&");
    for (let j = idx + 1; j < parts.length; j++) {
      const mj = tailRe.exec(parts[j]);
      if (mj) return parts.slice(0, j).concat(mj.index > 0 ? [parts[j].slice(0, mj.index)] : []).join("&");
    }
    return query;
  };
  const trimUrlTail = (rawUrl) => {
    if (!rawUrl || !tailRe.test(rawUrl)) return rawUrl.replace(trailPunctRe, "");
    const ap = rawUrl.match(applePrefixRe), safeStart = ap ? ap[0].length : 0, hIdx = rawUrl.indexOf("#");
    if (hIdx >= 0) {
      const bh = rawUrl.slice(0, hIdx), frag = rawUrl.slice(hIdx + 1), qi = bh.indexOf("?");
      let bt = bh, trimmed = false;
      if (qi >= 0) {
        const rq = bh.slice(qi + 1);
        let tq = trimQuery(rq);
        if (tq !== rq) trimmed = true;
        tq = tq.replace(trailPunctRe, "");
        bt = tq ? bh.slice(0, qi) + "?" + tq : bh.slice(0, qi);
      } else {
        const mb = tailRe.exec(bh.slice(safeStart));
        if (mb) { trimmed = true; bt = bh.slice(0, safeStart + mb.index); }
      }
      if (trimmed && !/^(?:\/v\/|t=\d|vidleaf_ep=[0-9a-f]{16})/i.test(frag)) return bt.replace(trailPunctRe, "");
      const mf = tailRe.exec(frag), tf = (mf ? frag.slice(0, mf.index) : frag).replace(trailPunctRe, "");
      return tf ? bt + "#" + tf : bt.replace(trailPunctRe, "");
    }
    const qIdx = rawUrl.indexOf("?");
    if (qIdx < 0) {
      const mp = tailRe.exec(rawUrl.slice(safeStart));
      return (mp ? rawUrl.slice(0, safeStart + mp.index) : rawUrl).replace(trailPunctRe, "");
    }
    const cq = trimQuery(rawUrl.slice(qIdx + 1)).replace(trailPunctRe, "");
    return cq ? rawUrl.slice(0, qIdx) + "?" + cq : rawUrl.slice(0, qIdx).replace(trailPunctRe, "");
  };
  const unwrapRedir = (rawUrl) => {
    try {
      const u = new URL(rawUrl);
      if ((u.protocol !== "http:" && u.protocol !== "https:") || u.username || u.password || u.port) return "";
      const h = (u.hostname || "").toLowerCase(), p = u.pathname || "/";
      let keys = null;
      if (/^link\.(?:wtturl\.cn|zhihu\.com|juejin\.cn)$/.test(h) || h === "c.pc.qq.com" || h === "weixin110.qq.com") keys = ["target", "url", "pfurl", "u"];
      else if (h === "link.csdn.net") keys = ["target", "url"];
      else if (h === "link.jianshu.com") keys = ["t", "target", "url"];
      else if (/^(?:(?:www|m)\.)?weibo\.cn$/.test(h) && /^\/sinaurl\/?$/.test(p)) keys = ["u", "url", "target", "pfurl"];
      else if (/^(?:www\.)?google\.com$/.test(h) && /^\/url\/?$/.test(p)) keys = ["q", "url"];
      else if (/^(?:www\.)?youtube\.com$/.test(h) && /^\/redirect\/?$/.test(p)) keys = ["q"];
      else if (h === "l.facebook.com" || h === "lm.facebook.com") keys = ["u"];
      else if (h === "out.reddit.com" || h === "ref.gamer.com.tw") keys = ["url"];
      else if (h === "t.umblr.com") keys = ["z"];
      if (!keys) return "";
      const vals = [];
      for (const k of keys) for (const g of u.searchParams.getAll(k)) if (g) vals.push(g.trim());
      if (vals.length !== 1 || !/^https?:\/\//i.test(vals[0])) return "";
      const inner = trimUrlTail(vals[0]), rss = parseRss(inner);
      if (rss) return rss;
      return isDirectVideo(new URL(inner)) ? inner : "";
    } catch (_) { return ""; }
  };
  const scanHttp = (str) => {
    const out = [];
    httpScanRe.lastIndex = 0;
    let m;
    while ((m = httpScanRe.exec(str)) !== null) {
      let tok = m[0];
      while (tok) {
        const qh = tok.search(/[?#]/), gm = qh >= 0 ? gluedNextHttpRe.exec(tok.slice(qh)) : null;
        if (gm) {
          const cut = qh + gm.index + gm[0].length;
          out.push(trimUrlTail(tok.slice(0, cut)));
          const rest = tok.slice(cut);
          httpScanRe.lastIndex = 0;
          const rm = httpScanRe.exec(rest);
          tok = rm ? rm[0] : "";
          httpScanRe.lastIndex = m.index + m[0].length;
        } else {
          out.push(trimUrlTail(tok));
          tok = "";
        }
      }
    }
    return out;
  };
  const classify = (rawCand) => {
    const cand = unwrapRedir(rawCand) || rawCand, rss = parseRss(cand);
    if (rss) return { url: rss, rank: 2 };
    try {
      const u = new URL(cand), h = (u.hostname || "").toLowerCase();
      if (/^(?:(?:www|m|mobile)\.)?ximalaya\.com$/i.test(h)) {
        const xmt = resolveXmTrack(u.pathname || "/", u.searchParams, 0);
        if (xmt) return { url: xmt, rank: 2 };
      }
      if (isDirectVideo(u)) return { url: cand, rank: 2 };
      if (hostRe.test(h)) return { url: cand, rank: 1 };
    } catch (_) {}
    return { url: cand, rank: 0 };
  };
  const bgm = text.match(/(?:bilibili|biliintl):\/\/bangumi\/season\/(ep[1-9]\d{0,19})\/?/i);
  if (bgm) return "https://www.bilibili.com/bangumi/play/ep" + bgm[1].slice(2);
  const dm = text.match(/(?:bilibili|biliintl):\/\/video\/(BV[0-9A-Za-z]{10}|av[1-9]\d{0,19}|[1-9]\d{0,19})(?:[/?#]([A-Za-z0-9\-._~:/?#@!$&*+,;=%]*))?/i);
  if (dm) {
    const low = dm[1].toLowerCase();
    const vid = low.startsWith("bv") ? "BV" + dm[1].slice(2) : (low.startsWith("av") ? "av" + dm[1].slice(2) : "av" + dm[1]);
    const qs = dm[2] ? dm[2].replace(trailPunctRe, "").split("#")[0].replace(/^[/?]+/, "") : "";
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
  const cands = scanHttp(text);
  if (cands.length) {
    let best1 = "", first = "";
    for (const c of cands) {
      const info = classify(c);
      if (!first) first = info.url;
      if (info.rank === 2) return info.url;
      if (info.rank === 1 && !best1) best1 = info.url;
    }
    return best1 || first;
  }
  const bm = text.match(/(?:^|[^A-Za-z0-9@:/\\.-])(?:\/\/)?((?:(?:(?:www|m|mobile|music|player|vm|vt|web|mbasic|v)\.)?(?:youtube\.com|youtu\.be|youtube-nocookie\.com|bilibili\.com|bilibili\.tv|biliintl\.com|b23\.tv|bili\.im|bili2233\.cn|tiktok\.com|vimeo\.com|facebook\.com|fb\.watch|fb\.com|douyin\.com|iesdouyin\.com|xiaohongshu\.com|rednote\.com|xhslink\.com|xhslink\.cn|x\.com|twitter\.com|t\.co|xiaoyuzhoufm\.com|ximalaya\.com|xima\.tv|toutiao\.com|ixigua\.com)|(?:podcasts|itunes)\.apple\.com|(?:[a-z0-9](?:[a-z0-9-]{0,22}[a-z0-9])?\.)*(?:cctv\.com|cntv\.cn)|(?:feeds|rss|feed)\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+)\/[^\s]*)/i);
  if (bm) {
    const bc = scanHttp("https://" + bm[1]);
    if (bc.length) {
      const bInfo = classify(bc[0]);
      if (bInfo.rank > 0) return bInfo.url;
    }
  }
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

const rawInput = (await tp.system.prompt("Paste YouTube, Bilibili, TikTok, Vimeo, Facebook, X, Douyin, Xiaohongshu, Xiaoyuzhou, Ximalaya, Apple Podcasts, Podcast RSS, Toutiao/Xigua, or CCTV URL or share text:")) || "";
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
  const xSkip = /^(i|home|explore|search|notifications|messages|settings|compose|hashtag|tos|privacy|intent|share|safety|login|logout|signup|account|admin|api|static)$/i;
  if (/(^|\.)(youtube\.com|youtube-nocookie\.com)$/i.test(host)) {
    const v = parsed.searchParams.get("v");
    if ((parsed.pathname === "/watch" || parsed.pathname === "/watch/") && v && /^[A-Za-z0-9_-]{11}$/.test(v) && !/^BV1[0-9A-Za-z]{8}$/.test(v)) {
      directSwapUrl = "https://www.vidleaf.app/watch?v=" + v + (tSafe ? "&t=" + encodeURIComponent(tSafe) : "");
    } else if (/^\/(shorts|live|embed|v|e)\/[A-Za-z0-9_-]{11}\/?$/.test(parsed.pathname)) {
      directSwapUrl = "https://www.vidleaf.app" + parsed.pathname.replace(/\/$/, "");
    }
  } else if (/(^|\.)bilibili\.com$/i.test(host)) {
    const bg = parsed.pathname.match(/^\/(?:[A-Za-z]{2,3}(?:-[A-Za-z0-9]{2,8}){0,2}\/)?((?:bangumi\/play\/(?:ep|ss)|cheese\/play\/ep)[1-9]\d{0,19})\/?$/i);
    if (bg) {
      directSwapUrl = "https://www.vidleaf.app/" + bg[1].toLowerCase();
    } else {
      const bvm = parsed.pathname.match(/^\/(?:[A-Za-z]{2,3}(?:-[A-Za-z0-9]{2,8}){0,2}\/)?(?:video\/)?(BV[A-Za-z0-9]{10}|av[1-9]\d{0,19})(?:\/p=([1-9]\d{0,3}))?\/?$/i);
      if (bvm) {
        const bv = bvm[1].slice(0, 2).toLowerCase() === "bv" ? "BV" + bvm[1].slice(2) : "av" + bvm[1].slice(2);
        const p = bvm[2] || parsed.searchParams.get("p");
        const pNum = p && /^[1-9]\d{0,3}$/.test(p) ? Number(p) : 1;
        const qp = [];
        if (pNum >= 2 && pNum <= 1000) qp.push("p=" + String(pNum));
        if (tSafe) qp.push("t=" + encodeURIComponent(tSafe));
        directSwapUrl = "https://www.vidleaf.app/video/" + bv + (qp.length ? "?" + qp.join("&") : "");
      }
    }
  } else if (/(^|\.)(x|twitter)\.com$/i.test(host)) {
    const xm = parsed.pathname.match(/^\/(?:i(?:\/web)?\/status|statuses|([A-Za-z0-9_]{1,15})\/status(?:es)?)\/([1-9]\d{0,19})(?:\/(video|photo)\/([^/]*))?\/?$/i);
    if (xm && (!xm[1] || !xSkip.test(xm[1])) && xm[3] !== "photo" && !(xm[3] === "video" && !/^[1-4]$/.test(xm[4] || ""))) {
      const handle = xm[1] && xm[1].toLowerCase() !== "i" ? xm[1] : null;
      const vSuffix = xm[3] === "video" && xm[4] !== "1" ? "/video/" + xm[4] : "";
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

- **Original Video / Episode**: <% videoUrl ? `<${videoUrl}>` : "*(paste video or podcast URL)*" %>
- **Read & Search Transcript**: [Open in Vidleaf ↗](<% vidleafOpenUrl %>)<% vidleafSummaryUrl ? ` · [Chapter Summary ↗](${vidleafSummaryUrl})` : "" %><% directSwapUrl ? ` · Direct URL swap: <${directSwapUrl}>` : "" %>

## Summary & Synthesis (My Own Words)

- <% tp.file.cursor() %>

---

## Timestamped Quotes (Paste Vidleaf Markdown Export Below)

<!-- In Vidleaf, select exact caption rows -> Export -> Markdown, then paste below -->
