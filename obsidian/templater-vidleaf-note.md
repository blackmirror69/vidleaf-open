<%*
/**
 * Vidleaf × Obsidian Templater Video & Podcast Citation Note (v1.8.0)
 * Requires the Obsidian "Templater" community plugin.
 * Prompts for a URL, mobile share copy, bilibili:// / biliintl:// deep link, schemeless link, or BV1.../av... ID across
 * YouTube (including bare /<id>, Filmot wrappers, & ?start=/#t= timestamps), Bilibili (including wrapper domains & dynamic exclusion),
 * TikTok, Vimeo, Facebook, X (Twitter, including fullscreen /mediaViewer), Douyin (including jingxuan.douyin.com/m/video & iesdouyin.com/xg/video),
 * Xiaohongshu (including locale-prefixed paths & r.rednote.com/o/<id>), Xiaoyuzhou, Ximalaya (including mobile & gatekeeper track shares),
 * Apple Podcasts, public Podcast RSS feeds, Toutiao / Xigua Video, and CCTV / CNTV (cctv.com, cctv.cn, cntv.cn),
 * plus pasted vidleaf.app / getvidleaf.com self-links and Feishu safety redirectors.
 */
function cleanPastedInput(raw, depth = 0) {
  const orig = String(raw || "").trim();
  if (!orig) return "";
  const hostRe = /(^|\.)(youtube\.com|youtu\.be|youtube-nocookie\.com|bilibili\.com|bilibili\.tv|biliintl\.com|b23\.tv|bili\.im|bili2233\.cn|tiktok\.com|vm\.tiktok\.com|vt\.tiktok\.com|vimeo\.com|facebook\.com|fb\.watch|fb\.com|douyin\.com|iesdouyin\.com|xiaohongshu\.com|rednote\.com|xhslink\.com|xhslink\.cn|x\.com|twitter\.com|t\.co|xiaoyuzhoufm\.com|ximalaya\.com|xima\.tv|podcasts\.apple\.com|itunes\.apple\.com|toutiao\.com|ixigua\.com|cctv\.(?:com|cn)|cntv\.cn)$/i;
  const shortHostRe = /^(?:b23\.tv|bili\.im|bili2233\.cn|vm\.tiktok\.com|vt\.tiktok\.com|fb\.watch|v\.douyin\.com|t\.co|v\.ixigua\.com|r\.rednote\.com|(?:www\.)?(?:xhslink\.(?:com|cn)|xima\.tv))$/i;
  const selfHostRe = /^(?:(?:www|m)\.)?(?:vidleaf\.app|getvidleaf\.com)$/i;
  const xSkipRe = /^(i|home|explore|search|notifications|messages|settings|compose|hashtag|tos|privacy|intent|share|safety|login|logout|signup|account|admin|api|static)$/i;
  const xmReservedRe = /^(sound|album|albums|zhubo|selfshare|gatekeeper|channel|revision|m-revision|page|common|jt|mobile|mobile-playpage|v1|v2|v3|tracks|download|search|live|ting|my|discovery|explore)$/i;
  const biliDynPathRe = /^\/(?:[A-Za-z]{2,3}(?:-[A-Za-z0-9]{2,8}){0,2}\/)?(?:opus|dynamic|v\/opus|h5\/dynamic(?:\/detail)?)(?:\/\d+)?(?:\/|$)/i;
  const shortWsTailRe = /^((?:https?:\/\/|\/\/)?(?:(?:(?:vt|vm)\.tiktok\.com|v\.douyin\.com|fb\.watch|(?:www\.)?xima\.tv|v\.ixigua\.com)\/[A-Za-z0-9_-]{1,64}|(?:b23\.tv|bili2233\.cn|bili\.im)\/[A-Za-z0-9]{1,64}|t\.co\/[A-Za-z0-9]{1,32}|(?:www\.)?xhslink\.(?:com|cn)\/(?:[A-Za-z]\/)?[A-Za-z0-9]{1,64}|(?:(?:www\.)?r\.rednote\.com|www\.rednote\.com)\/o\/[A-Za-z0-9]{1,64}))\/?(?:%20|%c2%a0|%e3%80%80|%09|%0a|%0d|\u00a0|\u3000)([\s\S]*)$/i;
  const tailRe = /[\u2018-\u201d\uff0c\uff01\uff1f\uff1b\uff1a\uff08\uff09\uff3b\uff3d\uff5b\uff5d\uff5e\u3001-\u303f\u2600-\u27bf\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af\uf900-\ufaff\ud800-\udfff]/;
  const gluedNextHttpRe = /[\u2018-\u201d\uff0c\uff01\uff1f\uff1b\uff1a\uff08\uff09\uff3b\uff3d\uff5b\uff5d\uff5e\u3001-\u303f\u2600-\u27bf\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af\uf900-\ufaff\ud800-\udfff][^:/\\?=%&]*?(?=https?:\/\/)/i;
  const applePrefixRe = /^https?:\/\/(?:podcasts|itunes)\.apple\.com(?:\/[A-Za-z]{2})?\/podcast\/(?:[^/\s<>"'`\[\](){}?#]+\/)?id[1-9]\d{4,14}\/?/i;
  const httpScanRe = /https?:\/\/(?:(?:podcasts|itunes)\.apple\.com(?:\/[A-Za-z]{2})?\/podcast\/(?:[^/\s<>"'`\[\](){}?#]+\/)?id[1-9]\d{4,14}\/?(?![0-9A-Za-z_/%-])(?:[?#][^\s<>"'`\[\](){}]*)?|(?:(?:www|m)\.)?(?:douyin\.com|vidleaf\.app|getvidleaf\.com)\/(?!(?:[a-z]{2}(?:-[A-Za-z]{2,4})?\/)?(?:share\/)?(?:video|note)(?:\/|[?#]|$))[^\s<>"'`\[\](){}?#]*\?(?:[^#\s<>"'`\[\](){}]*&)?modal_id=\d{10,25}(?!\d)[^#\s<>"'`\[\](){}]*(?:#[^\s<>"'`\[\](){}]*)?|[^\s<>"'`\[\](){}?#\u2018-\u201d\uff0c\uff01\uff1f\uff1b\uff1a\uff08\uff09\uff3b\uff3d\uff5b\uff5d\uff5e\u3001-\u303f\u2600-\u27bf\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af\uf900-\ufaff\ud800-\udfff]*(?:[?#][^\s<>"'`\[\](){}]*)?)/gi;
  const trailPunctRe = /[.,;:!?]+$/;
  const wwwM = "(?:(?:bilibili|youtube|douyin|xiaohongshu|rednote|facebook|fb|vimeo|tiktok|xiaoyuzhoufm|ximalaya|toutiao|ixigua|x|twitter)\\.com|vidleaf\\.app|getvidleaf\\.com)";
  const wwwCap = "(?:(?:bilibili|youtube|filmot|downsub|savesubs|bilibilivideosdownloader|douyin|xiaohongshu|rednote|facebook|fb|vimeo|tiktok|xiaoyuzhoufm|ximalaya|toutiao|ixigua|x|twitter)\\.com|vidleaf\\.app|getvidleaf\\.com|youtube-nocookie\\.com|bilibili\\.tv|biliintl\\.com|iesdouyin\\.com|xhslink\\.(?:com|cn)|r\\.rednote\\.com|xima\\.tv)";
  const redirHosts = "(?:security\\.feishu\\.cn|link\\.(?:wtturl\\.cn|zhihu\\.com|csdn\\.net|juejin\\.cn|jianshu\\.com)|c\\.pc\\.qq\\.com|weixin110\\.qq\\.com|(?:(?:www|m)\\.)?weibo\\.cn|(?:www\\.)?google\\.com|lm?\\.facebook\\.com|out\\.reddit\\.com|t\\.umblr\\.com|ref\\.gamer\\.com\\.tw)";
  const bareHosts = "(?:(?:(?:www|m)\\.)?(?:bilibili|youtube|xiaoyuzhoufm|toutiao|ixigua)\\.com|(?:(?:www|m)\\.)?(?:vidleaf\\.app|getvidleaf\\.com)|music\\.youtube\\.com|(?:(?:www|m|mobile)\\.)?ximalaya\\.com|(?:www\\.)?xima\\.tv|(?:www\\.)?(?:youtube-nocookie|filmot|downsub|savesubs|bilibilivideosdownloader)\\.com|(?:podcasts|itunes)\\.apple\\.com|v\\.ixigua\\.com|youtu\\.be|b23\\.tv|bili\\.im|bili2233\\.cn|(?:www\\.)?(?:bilibili\\.tv|biliintl\\.com)|(?:(?:v|www|m|jingxuan)\\.)?douyin\\.com|(?:(?:www|m)\\.)?iesdouyin\\.com|(?:(?:www|m)\\.)?(?:xiaohongshu|rednote)\\.com|(?:www\\.)?(?:xhslink\\.(?:com|cn)|r\\.rednote\\.com)|(?:(?:www|m|web|mbasic)\\.)?(?:facebook|fb)\\.com|fb\\.watch|(?:(?:www|m|player)\\.)?vimeo\\.com|(?:(?:www|m|vm|vt)\\.)?tiktok\\.com|(?:(?:www|m|mobile)\\.)?(?:x|twitter)\\.com|t\\.co|(?:[a-z0-9](?:[a-z0-9-]{0,22}[a-z0-9])?\\.)*(?:cctv\\.(?:com|cn)|cntv\\.cn))";
  const spWww = "w(?:[ \\t]*w){0,3}", sp3W = "w(?:[ \\t]*w){2}";
  const repPre = `(?:(?:${spWww}[ \\t]*\\.(?:[ \\t]+|/|\\.)?|${sp3W}(?:[ \\t]+|/)?|\\.)${wwwCap}|m[ \\t]*\\.(?:[ \\t]+|/)?${wwwM}|mobile[ \\t]*\\.[ \\t]*(?:x|twitter|ximalaya)\\.com|player[ \\t]*\\.[ \\t]*vimeo\\.com|(?:vm|vt)[ \\t]*\\.[ \\t]*tiktok\\.com|(?:podcasts|itunes)[ \\t]*\\.[ \\t]*apple\\.com|v[ \\t]*\\.[ \\t]*(?:douyin|ixigua)\\.com|music[ \\t]*\\.[ \\t]*youtube\\.com|jingxuan[ \\t]*\\.[ \\t]*douyin\\.com|(?:web|mbasic)[ \\t]*\\.[ \\t]*(?:facebook|fb)\\.com|${bareHosts})`;
  const exactHostRe = new RegExp(`^(?:(?:w{1,4}\\.)?${wwwCap}|m\\.${wwwM}|(?:web|mbasic)\\.(?:facebook|fb)\\.com|mobile\\.(?:x|twitter|ximalaya)\\.com|player\\.vimeo\\.com|(?:vm|vt)\\.tiktok\\.com|(?:podcasts|itunes)\\.apple\\.com|v\\.(?:douyin|ixigua)\\.com|jingxuan\\.douyin\\.com|music\\.youtube\\.com|youtu\\.be|b23\\.tv|bili\\.im|bili2233\\.cn|fb\\.watch|t\\.co|(?:(?:www|tv|app|v|m|news|sports|english)\\.)?(?:cctv\\.(?:com|cn)|cntv\\.cn)|${redirHosts})$`, "i");
  const repSchemeRe = new RegExp(`(^|[^A-Za-z0-9@:/\\\\?=#%.-])(?:(https|ttps|tps|htps|htts|hhttps|hhtps|htpps|httpps|httpss|httsp|http|ttp|htp|hhttp|hhtp|htpp|httpp)(?:[ \\t]*[:\\uff1a][ \\t]*[/\\uff0f]{1,3}(?:[ \\t]+[/\\uff0f]{2})?[ \\t]*|[ \\t]*[/\\uff0f]{2,3}[ \\t]*|[:\\uff1a][ \\t]*)|(ps|s|tp|p)(?:[:\\uff1a][ \\t]*[/\\uff0f]{1,3}[ \\t]*|[/\\uff0f]{2}[ \\t]*)|[:\\uff1a][ \\t]*[/\\uff0f]{1,3}[ \\t]*)(?=(?:${repPre}|${redirHosts})(?:[/?#]|$))`, "gi");
  const repSlashRe = new RegExp(`(^|[^A-Za-z0-9@:/\\\\?=#%.\\uff1a\\uff0f-])[/\\uff0f]{1,2}(?=${repPre}(?:[/?#]|$))`, "gi");
  const repGluedWwwRe = new RegExp(`(^|[^A-Za-z0-9@:/\\\\?=#%.-])(https?)(?=${sp3W}[ \\t]*\\.${wwwCap}(?:[/?#]|$))`, "gi");
  const spExpHostRe = /(^|[^A-Za-z0-9@:/\\?=#%.-])(https?:\/\/|\/\/)([A-Za-z0-9.-]+(?:[ \t]+[A-Za-z0-9.-]+){1,4})(?=[/?#])/gi;
  const repWwwRe = new RegExp(`(^|[^A-Za-z0-9@:/\\\\?=#%.-])(https?:\\/\\/|\\/\\/)?(?:${spWww}[ \\t]*\\.(?:[ \\t]+|/|\\.)?|${sp3W}(?:[ \\t]+|/)?|\\.)(?=${wwwCap}(?:[/?#]|$))`, "gi");
  const repSubRe = new RegExp(`(^|[^A-Za-z0-9@:/\\\\?=#%.-])((?:https?:\\/\\/|\\/\\/)?(?:m(?=[ \\t]*\\.(?:[ \\t]+|/)?${wwwM}(?:[/?#]|$))|mobile(?=[ \\t]*\\.[ \\t]*(?:x|twitter|ximalaya)\\.com(?:[/?#]|$))|player(?=[ \\t]*\\.[ \\t]*vimeo\\.com(?:[/?#]|$))|(?:vm|vt)(?=[ \\t]*\\.[ \\t]*tiktok\\.com(?:[/?#]|$))|(?:podcasts|itunes)(?=[ \\t]*\\.[ \\t]*apple\\.com(?:[/?#]|$))|v(?=[ \\t]*\\.[ \\t]*(?:douyin|ixigua)\\.com(?:[/?#]|$))|music(?=[ \\t]*\\.[ \\t]*youtube\\.com(?:[/?#]|$))|jingxuan(?=[ \\t]*\\.[ \\t]*douyin\\.com(?:[/?#]|$))|(?:web|mbasic)(?=[ \\t]*\\.[ \\t]*(?:facebook|fb)\\.com(?:[/?#]|$))))[ \\t]*\\.(?:[ \\t]+|/)?`, "gi");
  const bareScanRe = new RegExp(`(?:^|[^A-Za-z0-9@:/\\\\?=#%.-])(?:\\/\\/)?((?:${bareHosts}|${redirHosts}|(?:feeds|rss|feed)\\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+)[/?#][^\\s]*)`, "i");
  const httpOnlyRe = /^(?:http|ttp|tp|p|htp|hhttp|hhtp|htpp|httpp)$/i;
  const clippedRe = /^(:\/\/|ttps:\/\/|tps:\/\/|ttp:\/\/)(?=[A-Za-z0-9])/i;
  const parsePart = (p) => {
    if (!p || !/^[1-9]\d{0,3}$/.test(p)) return "";
    const n = Number(p);
    return n >= 2 && n <= 1000 ? String(n) : "";
  };
  const parseValidTime = (raw, secondsOnly = false) => {
    const s = String(raw || "").trim();
    if (!s) return "";
    if (/^\d{1,7}(?:\.\d+)?$/.test(s)) return Number(s) <= 604800 ? s : "";
    if (secondsOnly) return "";
    const m = s.match(/^(?:(\d{1,4})h)?(?:(\d{1,6})m)?(?:(\d{1,7})(?:\.\d+)?s)?$/i);
    if (!m || (!m[1] && !m[2] && !m[3])) return "";
    return Number(m[1] || 0) * 3600 + Number(m[2] || 0) * 60 + Number(m[3] || 0) <= 604800 ? s : "";
  };
  const extractTimeParam = (params, hash) => {
    if (params.has("t")) {
      const ts = params.getAll("t");
      return ts.length === 1 ? parseValidTime(ts[0], false) : "";
    }
    const ss = params.getAll("start");
    const st = ss.length === 1 ? parseValidTime(ss[0], true) : "";
    if (st) return st;
    const hm = String(hash || "").match(/^#?t=([^&#]+)$/i);
    return hm ? parseValidTime(hm[1], false) : "";
  };
  const hasValidBvid = (q) => {
    const bs = q ? q.getAll("bvid") : [];
    return bs.length === 1 && /^BV1[0-9A-Za-z]{9}$/.test(bs[0]);
  };
  const isBiliDynamic = (h, p, q) => {
    if (h === "t.bilibili.com") return !hasValidBvid(q);
    return /(^|\.)bilibili\.com$/i.test(h) && biliDynPathRe.test(p) && !hasValidBvid(q);
  };
  const isTikTokPromo = (rawUrl) => {
    try {
      const am = String(rawUrl || "").match(/^https?:\/\/([^/?#]+)/i);
      if (!am || /[:@\\]/.test(am[1])) return false;
      const u = new URL(rawUrl);
      return /^(?:(?:www|m)\.)?tiktok\.com$/i.test(u.hostname) && /^\/(?:tiktoklite|download)\/?$/i.test(u.pathname || "/");
    } catch (_) {
      return false;
    }
  };
  const resolveXmTrack = (path, params, depth = 0) => {
    const sm = path.match(/^\/(?:(?:selfshare\/|gatekeeper\/podcast-share\/|[1-9]\d{0,19}\/)?sound|m-revision\/(?:common|page)\/track(?:\/v[123])?)\/([1-9]\d{0,19})\/?$/);
    if (sm) return "https://www.ximalaya.com/sound/" + sm[1];
    const mp = path.match(/^\/mobile-playpage\/track\/([1-9]\d{0,19})(?:\/[^?#\\]*)?$/);
    if (mp && !/(?:^|\/)\.\.(?:\/|$)/.test(path) && !/[\s\x00-\x1f\x7f]/.test(path)) {
      return "https://www.ximalaya.com/sound/" + mp[1];
    }
    if (/^\/(?:mobile\/v1\/track\/share\/content|m-revision\/(?:common|page)\/track(?:\/v[123])?|revision\/track)\/?$/.test(path)) {
      const tids = params ? params.getAll("trackId").map((v) => v.trim()) : [];
      return tids.length === 1 && /^[1-9]\d{0,19}$/.test(tids[0]) ? "https://www.ximalaya.com/sound/" + tids[0] : "";
    }
    const cm = path.match(/^\/((?=[A-Za-z0-9_-]*[A-Za-z])[A-Za-z0-9_-]{2,32})\/([1-9]\d{0,19})\/([1-9]\d{0,19})\/?$/);
    if (cm && !xmReservedRe.test(cm[1])) return "https://www.ximalaya.com/sound/" + cm[3];
    if (!depth && /^\/jt\/[A-Za-z0-9_-]{1,32}\/?$/.test(path) && params) {
      const jts = params.getAll("jt").map((v) => v.trim()).filter(Boolean);
      if (jts.length === 1 && jts[0].length <= 2048 && !/[\s\x00-\x1f\x7f]/.test(jts[0])) {
        try {
          const am = jts[0].match(/^https?:\/\/([^/?#]+)([^?#]*)/i);
          const iu = am && !/[:@\\]/.test(am[1]) ? new URL(jts[0]) : null;
          if (iu && (iu.protocol === "http:" || iu.protocol === "https:") && !iu.username && !iu.password && /^(?:(?:www|m|mobile)\.)?ximalaya\.com$/i.test(iu.hostname)) {
            return resolveXmTrack(am[2] || iu.pathname || "/", iu.searchParams, 1);
          }
        } catch (_) {}
      }
    }
    return "";
  };
  const resolveBiliDirect = (h, p, q, tp) => {
    if (!/(^|\.)bilibili\.com$/i.test(h) || q.getAll("p").length > 1) return "";
    const isDyn = h === "t.bilibili.com" || biliDynPathRe.test(p);
    if (isDyn && !hasValidBvid(q)) return "";
    if (!isDyn) {
      const bg = p.match(/^\/(?:[A-Za-z]{2,3}(?:-[A-Za-z0-9]{2,8}){0,2}\/)?((?:bangumi\/play\/(?:ep|ss)|cheese\/play\/ep)[1-9]\d{0,19})\/?$/i);
      if (bg) return "https://www.bilibili.com/" + bg[1].toLowerCase();
    }
    let bm = !isDyn ? p.match(/^\/(?:[A-Za-z]{2,3}(?:-[A-Za-z0-9]{2,8}){0,2}\/)?(?:video\/)?(BV1[0-9A-Za-z]{9}|av[1-9]\d{0,19})(?:\/p=([1-9]\d{0,3}))?\/?$/i) : null;
    if (bm && /^bv/i.test(bm[1]) && bm[1].slice(0, 3) !== "BV1") bm = null;
    const rawBid = bm ? bm[1] : ((isDyn || /^\/(?:[A-Za-z]{2,3}(?:-[A-Za-z0-9]{2,8}){0,2}\/)?(?:list\/watchlater|(?:festival|list|medialist|blackboard)\/)/i.test(p)) && hasValidBvid(q) ? q.get("bvid") : "");
    if (!rawBid) return "";
    const bvid = rawBid.slice(0, 2).toLowerCase() === "bv" ? "BV" + rawBid.slice(2) : "av" + rawBid.slice(2);
    const pathP = bm && bm[2] ? bm[2] : "", qp = q.get("p") || "";
    if (pathP && qp && pathP !== qp) return "";
    const pr = pathP || qp, ep = parsePart(pr);
    if (pr && pr !== "1" && !ep) return "";
    const qParts = [];
    if (ep) qParts.push("p=" + ep);
    if (tp) qParts.push("t=" + encodeURIComponent(tp));
    return "https://www.bilibili.com/video/" + bvid + (qParts.length ? "?" + qParts.join("&") : "");
  };
  const unwrapBiliWrapper = (h, p, q) => {
    if (!/^(?:www\.)?(?:downsub|savesubs|bilibilivideosdownloader)\.com$/i.test(h)) return "";
    if (!q.has("url")) {
      const wm = p.match(/^\/(?:video\/)?(BV1[0-9A-Za-z]{9})\/?$/);
      if (!wm || q.getAll("p").length > 1) return "";
      const rp = (q.get("p") || "1").trim();
      if (!/^[+-]?\d+$/.test(rp)) return "";
      const pn = Number(rp);
      return pn >= 1 && pn <= 1000 ? "https://www.bilibili.com/video/" + wm[1] + (pn >= 2 ? "?p=" + pn : "") : "";
    }
    const uvs = q.getAll("url");
    if (uvs.length !== 1) return "";
    let val = (uvs[0] || "").trim();
    if (/^(?:https?|javascript|data|vbscript)%3a/i.test(val)) {
      try { val = decodeURIComponent(val).trim(); } catch (_) { return ""; }
    }
    if (!val || val.length > 2048 || /[\s\x00-\x1f\x7f]/.test(val) || /^(?:javascript|data|vbscript):/i.test(val)) return "";
    if (/^BV1[0-9A-Za-z]{9}$/.test(val)) {
      if (q.getAll("p").length > 1) return "";
      const rp2 = (q.get("p") || "1").trim();
      if (!/^[+-]?\d+$/.test(rp2)) return "";
      const pn2 = Number(rp2);
      return pn2 >= 1 && pn2 <= 1000 ? "https://www.bilibili.com/video/" + val + (pn2 >= 2 ? "?p=" + pn2 : "") : "";
    }
    if (/^https?:\/\//i.test(val)) {
      try {
        const am = val.match(/^https?:\/\/([^/?#]+)/i);
        if (!am || /[:@\\]/.test(am[1])) return "";
        const iu = new URL(val);
        if (iu.username || iu.password || iu.port || !/^(?:(?:www|m)\.)?bilibili\.com$/i.test(iu.hostname)) return "";
        const res = resolveBiliDirect(iu.hostname.toLowerCase(), iu.pathname || "/", iu.searchParams, "");
        return /^https:\/\/www\.bilibili\.com\/video\/BV1[0-9A-Za-z]{9}(?:\?|$)/.test(res) ? res : "";
      } catch (_) {}
    }
    return "";
  };
  const canonicalDirect = (h, p, q, hash = "") => {
    if (/^(?:(?:www|m|mobile)\.)?ximalaya\.com$/i.test(h)) return resolveXmTrack(p, q, 0);
    const bw = unwrapBiliWrapper(h, p, q);
    if (bw) return bw;
    if (h === "jingxuan.douyin.com") {
      const jx = p.match(/^\/m\/video\/(\d{10,25})\/?$/);
      return jx ? "https://www.douyin.com/video/" + jx[1] : "";
    }
    if (/^(?:www\.)?iesdouyin\.com$/i.test(h)) {
      const xg = p.match(/^\/xg\/video\/([1-9]\d{9,24})\/?$/);
      if (xg) return "https://www.douyin.com/video/" + xg[1];
    }
    const tp = extractTimeParam(q, hash);
    if (/^(?:www\.)?filmot\.com$/i.test(h)) {
      if (/(?:^|\/)(?:\.\.|%2e%2e)(?:\/|$)/i.test(p)) return "";
      const fm = p.match(/^\/(?:video|sidebyside)\/([A-Za-z0-9_-]{11})(?:\/[^\\]*)?$/);
      return fm && !/^BV1[0-9A-Za-z]{8}$/.test(fm[1]) ? "https://www.youtube.com/watch?v=" + fm[1] + (tp ? "&t=" + encodeURIComponent(tp) : "") : "";
    }
    if (/^(?:(?:www|m)\.)?youtube\.com$/i.test(h) && !q.has("v")) {
      const ybm = p.match(/^\/([A-Za-z0-9_-]{11})\/?$/);
      if (ybm && /[A-Z0-9_-]/.test(ybm[1]) && !/^BV1[0-9A-Za-z]{8}$/.test(ybm[1])) {
        return "https://www.youtube.com/watch?v=" + ybm[1] + (tp ? "&t=" + encodeURIComponent(tp) : "");
      }
    }
    if ((h === "t.bilibili.com" || (/(^|\.)bilibili\.com$/i.test(h) && biliDynPathRe.test(p))) && hasValidBvid(q)) {
      return resolveBiliDirect(h, p, q, tp);
    }
    if ((q.has("start") || /^#?t=/i.test(hash)) && tp) {
      if (/(^|\.)(youtube\.com|youtube-nocookie\.com)$/i.test(h)) {
        const v = q.get("v") || "";
        if ((p === "/watch" || p === "/watch/") && /^[A-Za-z0-9_-]{11}$/.test(v) && !/^BV1[0-9A-Za-z]{8}$/.test(v)) return "https://www.youtube.com/watch?v=" + v + "&t=" + encodeURIComponent(tp);
        if (/^\/(shorts|live|embed|v|e)\/[A-Za-z0-9_-]{11}\/?$/.test(p)) return "https://www.youtube.com" + p.replace(/\/$/, "") + "?t=" + encodeURIComponent(tp);
      } else if (h === "youtu.be") {
        const yid = p.replace(/^\/+|\/+$/g, "");
        if (/^[A-Za-z0-9_-]{11}$/.test(yid) && !/^BV1[0-9A-Za-z]{8}$/.test(yid)) return "https://youtu.be/" + yid + "?t=" + encodeURIComponent(tp);
      } else if (/(^|\.)bilibili\.com$/i.test(h)) {
        const bd = resolveBiliDirect(h, p, q, tp);
        if (/^https:\/\/www\.bilibili\.com\/video\//.test(bd)) return bd;
      }
    }
    if (/^(?:(?:www|m|mobile)\.)?(?:x|twitter)\.com$/i.test(h)) {
      const xmv = p.match(/^\/(?:i(?:\/web)?\/status|statuses|([A-Za-z0-9_]{1,15})\/status(?:es)?)\/([1-9]\d{0,19})\/mediaViewer\/?$/i);
      if (xmv && (!xmv[1] || !xSkipRe.test(xmv[1]))) return "https://x.com/i/status/" + xmv[2];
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
    if (!isXmRss && (hostRe.test(h) || /(^|\.)(vidleaf\.app|getvidleaf\.com|downsub\.com|savesubs\.com|bilibilivideosdownloader\.com|filmot\.com|pan\.quark\.cn|pan\.baidu\.com|alipan\.com|aliyundrive\.com|drive\.google\.com|idriveshare\.com|1drv\.ms|onedrive\.live\.com|dropbox\.com|mega\.nz|123pan\.com|weiyun\.com|115\.com|lanzou[a-z0-9]*\.com)$/i.test(h))) return "";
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
  const isDirectVideo = (u, rawPath = "") => {
    const h = (u.hostname || "").toLowerCase(), p = rawPath || u.pathname || "/", q = u.searchParams;
    if (shortHostRe.test(h)) return h === "r.rednote.com" ? /^\/o\/[A-Za-z0-9]{1,64}\/?$/.test(p) : Boolean(p.replace(/^\/+|\/+$/g, ""));
    if (isBiliDynamic(h, p, q)) return false;
    if (canonicalDirect(h, p, q, u.hash || "")) return true;
    if (h === "jingxuan.douyin.com" || /^(?:www\.)?(?:filmot|downsub|savesubs|bilibilivideosdownloader)\.com$/i.test(h) || /^(?:(?:www|m|mobile)\.)?ximalaya\.com$/i.test(h)) return false;
    if (/(^|\.)(youtube\.com|youtube-nocookie\.com)$/i.test(h)) return ((p === "/watch" || p === "/watch/") && /^[A-Za-z0-9_-]{11}$/.test(q.get("v") || "") && !/^BV1[0-9A-Za-z]{8}$/.test(q.get("v") || "")) || /^\/(shorts|live|embed|v|e)\/[A-Za-z0-9_-]{11}\/?$/.test(p);
    if (h === "youtu.be") { const y = p.replace(/^\/+|\/+$/g, ""); return /^[A-Za-z0-9_-]{11}$/.test(y) && !/^BV1[0-9A-Za-z]{8}$/.test(y); }
    if (/(^|\.)bilibili\.com$/i.test(h)) return Boolean(resolveBiliDirect(h, p, q, ""));
    if (/(^|\.)(bilibili\.tv|biliintl\.com)$/i.test(h)) return /^(?:\/[A-Za-z]{2,3}(?:-[A-Za-z0-9]{2,8}){0,2})?\/video\/[1-9]\d{0,19}\/?$/.test(p);
    if (/(^|\.)tiktok\.com$/i.test(h)) return !/^\/(?:tiktoklite|download)\/?$/i.test(p) && !/^\/(?:@(?:[A-Za-z0-9._-]{1,64})?\/)?photo\/[1-9]\d{0,24}\/?$/.test(p) && !/^\/(?:@[A-Za-z0-9._-]{1,64}\/live|share\/live\/[1-9]\d{0,24}|live|music)(\/|$)/.test(p) && (/^\/(?:@(?:[A-Za-z0-9._-]{1,64})?\/video\/[1-9]\d{0,24}|share\/video\/[1-9]\d{0,24}|(?:embed(?:\/v2)?|player\/v1)\/[1-9]\d{0,24}|t\/[A-Za-z0-9_-]{1,64})\/?$/.test(p) || (h === "m.tiktok.com" && /^\/v\/[1-9]\d{0,24}(?:\.html)?\/?$/.test(p)));
    if (/^(?:(?:www|m|player)\.)?vimeo\.com$/i.test(h)) return !q.has("h") && !/^\/(?:(?:video|videos|manage\/videos)\/)?[1-9]\d{0,19}\/[0-9a-fA-F]{6,64}\/?$/.test(p) && !/^\/(review|ondemand|event)(\/|$)/.test(p) && (h === "player.vimeo.com" ? /^\/video\/[1-9]\d{0,19}\/?$/.test(p) : /^\/(?:(?:video|videos|manage\/videos)\/|channels\/[A-Za-z0-9._-]{1,120}\/|groups\/[A-Za-z0-9._-]{1,120}\/videos\/|(?:album|showcase)\/[1-9]\d{0,19}\/video\/)?[1-9]\d{0,19}\/?$/.test(p));
    if (/^(?:(?:www|m|web|mbasic)\.)?(?:facebook|fb)\.com$/i.test(h)) return ((p === "/watch" || p === "/watch/" || p === "/video.php") && q.getAll("v").length === 1 && /^[1-9]\d{0,19}$/.test(q.get("v") || "")) || (p === "/story.php" && q.getAll("story_fbid").length === 1 && q.getAll("id").length === 1 && /^[1-9]\d{0,19}$/.test(q.get("story_fbid") || "") && /^[1-9]\d{0,19}$/.test(q.get("id") || "")) || /^\/(?:reels?|videos|(?:[A-Za-z0-9._~-]|%[0-9A-Fa-f]{2}){1,160}\/videos(?:\/(?:[A-Za-z0-9._~-]|%[0-9A-Fa-f]{2}){1,160})?)\/[1-9]\d{0,19}\/?$/.test(p) || /^\/share\/[vr]\/[A-Za-z0-9_-]{1,64}\/?$/.test(p);
    if (/^(?:(?:www|m)\.)?(?:douyin|iesdouyin)\.com$/i.test(h)) return /^\/(?:share\/)?video\/\d{10,25}\/?$/.test(p) || (/^(?:(?:www|m)\.)?douyin\.com$/i.test(h) && !/^\/(?:share\/)?(?:video|note)(\/|$)/i.test(p) && q.getAll("modal_id").length === 1 && /^\d{10,25}$/.test(q.get("modal_id") || ""));
    if (/^(?:(?:www|m)\.)?(?:xiaohongshu|rednote)\.com$/i.test(h)) return /^\/(?:[A-Za-z]{2,3}(?:-[A-Za-z0-9]{2,8}){0,2}\/)?(?:explore|discovery\/item|user\/profile\/[0-9a-fA-F]{24})\/[0-9a-fA-F]{24}\/?$/.test(p);
    if (/^(?:(?:www|m|mobile)\.)?(?:x|twitter)\.com$/i.test(h)) { const xm = p.match(/^\/(?:i(?:\/web)?\/status|statuses|([A-Za-z0-9_]{1,15})\/status(?:es)?)\/([1-9]\d{0,19})(?:\/mediaViewer|\/(video|photo)\/([^/]*))?\/?$/i); const xk = xm && xm[3] ? xm[3].toLowerCase() : ""; return Boolean(xm && (!xm[1] || !xSkipRe.test(xm[1])) && xk !== "photo" && !(xk === "video" && !/^[1-4]$/.test(xm[4] || ""))); }
    if (/^(?:(?:www|m)\.)?xiaoyuzhoufm\.com$/i.test(h)) return /^\/episode\/[0-9a-fA-F]{24}\/?$/.test(p);
    if (/^(?:(?:www|m|mobile)\.)?ximalaya\.com$/i.test(h)) return Boolean(resolveXmTrack(p, q, 0));
    if (h === "podcasts.apple.com" || h === "itunes.apple.com") return /^(?:\/[A-Za-z]{2})?\/podcast\/(?:[^/?#\s<>"'`\[\](){}]+\/)?id[1-9]\d{4,14}\/?$/.test(p) && q.getAll("i").length === 1 && /^[1-9]\d{5,19}$/.test(q.get("i") || "");
    if (/^(?:(?:www|m)\.)?(?:toutiao|ixigua)\.com$/i.test(h)) return /toutiao\.com$/i.test(h) ? /^\/(?:video\/\d{10,25}|is\/[A-Za-z0-9_-]{1,64})\/?$/.test(p) : /^\/(?:video\/)?\d{10,25}\/?$/.test(p);
    if (/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)*(?:cctv\.(?:com|cn)|cntv\.cn)$/i.test(h)) return !/^\/(?:live|epg)(\/|$)/i.test(p) && (/^\/(?:\d{4}\/\d{2}\/\d{2}\/VIDE[A-Za-z0-9]{10,40}\.s?html|(?:v\/v1\/)?VIDE[A-Za-z0-9]{10,40}\.s?html|video\/[A-Za-z0-9_-]{1,32}\/[0-9a-fA-F]{32}\/?)$/.test(p) || (q.getAll("guid").map((v) => v.trim()).filter(Boolean).length === 1 && /^[0-9a-fA-F]{32}$/.test((q.get("guid") || "").trim())) || (q.getAll("pid").map((v) => v.trim()).filter(Boolean).length === 1 && /^[0-9a-fA-F]{32}$/.test((q.get("pid") || "").trim())) || (/^\/\d{4}\/\d{2}\/\d{2}\/ARTI[A-Za-z0-9]{10,40}\.s?html$/.test(p) && /^[a-z0-9]{1,24}\.(?:cctv\.(?:com|cn)|cntv\.cn)$/.test(h)));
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
  const trimShortWsTail = (rawUrl) => {
    if (!rawUrl || !/[%\u00a0\u3000]/.test(rawUrl)) return rawUrl;
    const m = shortWsTailRe.exec(rawUrl);
    return m && !/(:\/\/|https?%3a%2f%2f)/i.test(m[2]) ? m[1] : rawUrl;
  };
  const trimUrlTail = (rawIn) => {
    const rawUrl = trimShortWsTail(rawIn);
    if (!rawUrl || !tailRe.test(rawUrl)) return (rawUrl || "").replace(trailPunctRe, "");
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
  const unwrapSelf = (u) => {
    if (depth || (u.protocol !== "http:" && u.protocol !== "https:") || u.username || u.password || u.port) return "";
    const h = (u.hostname || "").toLowerCase();
    if (!selfHostRe.test(h)) return "";
    const p = u.pathname || "/", q = u.searchParams, frag = u.hash || "";
    if (/^\/(?:(?:zh|en|es|ja|pt-br|zh-hant)\/?)?$/i.test(p) && frag.startsWith("#/v/")) {
      const fk = frag.slice(4).split("?")[0];
      let m;
      if (fk.startsWith("youtube_") && /^[A-Za-z0-9_-]{11}$/.test(fk.slice(8)) && !/^BV1[0-9A-Za-z]{8}$/.test(fk.slice(8))) return "https://www.youtube.com/watch?v=" + fk.slice(8);
      if ((m = fk.match(/^bilibili_(BV1[0-9A-Za-z]{9}|av[1-9]\d{0,19})(?:_p([1-9]\d{0,3}))?$/))) {
        const bp = m[2] ? Number(m[2]) : 1;
        return bp >= 1 && bp <= 1000 ? "https://www.bilibili.com/video/" + m[1] + (bp > 1 ? "?p=" + bp : "") : "";
      }
      if (/^bilibili_ep[1-9]\d{0,19}$/.test(fk)) return "https://www.bilibili.com/bangumi/play/" + fk.slice(9);
      if (/^biliintl_[1-9]\d{0,19}$/.test(fk)) return "https://www.bilibili.tv/en/video/" + fk.slice(9);
      if (/^douyin_\d{10,25}$/.test(fk)) return "https://www.douyin.com/video/" + fk.slice(7);
      if (/^xiaohongshu_[0-9a-fA-F]{24}$/.test(fk)) return "https://www.xiaohongshu.com/explore/" + fk.slice(12).toLowerCase();
      if (/^tiktok_[1-9]\d{0,24}$/.test(fk)) return "https://www.tiktok.com/@_/video/" + fk.slice(7);
      if (/^vimeo_[1-9]\d{0,19}$/.test(fk)) return "https://vimeo.com/" + fk.slice(6);
      if (/^facebook_[1-9]\d{0,19}$/.test(fk)) return "https://www.facebook.com/watch/?v=" + fk.slice(9);
      if ((m = fk.match(/^x_([1-9]\d{0,19})(?:_p([2-4]))?$/))) return "https://x.com/i/status/" + m[1] + (m[2] ? "/video/" + m[2] : "");
      if (/^xiaoyuzhou_[0-9a-fA-F]{24}$/.test(fk)) return "https://www.xiaoyuzhoufm.com/episode/" + fk.slice(11).toLowerCase();
      if (/^ximalaya_[1-9]\d{0,19}$/.test(fk)) return "https://www.ximalaya.com/sound/" + fk.slice(9);
      if ((m = fk.match(/^applepodcasts_([1-9]\d{4,14})_([1-9]\d{5,19})$/))) return "https://podcasts.apple.com/us/podcast/id" + m[1] + "?i=" + m[2];
      if (/^toutiao_\d{10,25}$/.test(fk)) return "https://www.toutiao.com/video/" + fk.slice(8) + "/";
      if (fk.startsWith("cctv_")) {
        const ck = fk.slice(5);
        if (/^VIDE[A-Za-z0-9]{10,40}$/.test(ck)) return "https://tv.cctv.com/v/v1/" + ck + ".html";
        if (/^guid_[0-9a-f]{32}$/.test(ck)) return "https://app.cctv.com/special/m/livevod/index.html?guid=" + ck.slice(5);
        if ((m = ck.match(/^(arti|articctvcn|articntv)_([a-z0-9]{1,24})_(\d{4})(\d{2})(\d{2})_(ARTI[A-Za-z0-9]{10,40})$/))) {
          return "https://" + m[2] + "." + (m[1] === "arti" ? "cctv.com" : (m[1] === "articctvcn" ? "cctv.cn" : "cntv.cn")) + "/" + m[3] + "/" + m[4] + "/" + m[5] + "/" + m[6] + ".shtml";
        }
      }
      return "";
    }
    if (p === "/open" && q.getAll("url").length === 1) {
      const rawIn = (q.get("url") || "").trim();
      if (!rawIn || rawIn.length > 2048 || /^(?:https?:\/\/|\/\/)?(?:(?:www|m)\.)?(?:vidleaf\.app|getvidleaf\.com)(?:[/?#:]|$)/i.test(rawIn)) return "";
      const cl = cleanPastedInput(rawIn, 1);
      return /^https?:\/\//i.test(cl) && classify(cl, true).rank > 0 ? cl : "";
    }
    if (/^\/(?:[a-z]{2}(?:-[A-Za-z]{2,4})?\/)?watch\/?$/i.test(p)) {
      const vs = q.getAll("v"), v0 = vs[0] || "";
      if (/^[A-Za-z0-9_-]{11}$/.test(v0) && !/^BV1[0-9A-Za-z]{8}$/.test(v0)) return "https://www.youtube.com/watch?v=" + v0;
      if (vs.length === 1 && /^[1-9]\d{9,19}$/.test(v0)) return "https://www.facebook.com/watch/?v=" + v0;
      return "";
    }
    const ym = p.match(/^\/(?:[a-z]{2}(?:-[A-Za-z]{2,4})?\/)?(?:shorts|embed|live|v|e)\/([A-Za-z0-9_-]{11})\/?$/i);
    if (ym && !/^BV1[0-9A-Za-z]{8}$/.test(ym[1])) return "https://www.youtube.com/watch?v=" + ym[1];
    const tm = p.match(/^\/(?:en|zh|ja|pt-BR|zh-Hant|es)\/transcripts\/[a-z0-9]+(?:-[a-z0-9]+)*-([A-Za-z0-9_-]{11})\/?$/);
    if (tm && !/^BV1[0-9A-Za-z]{8}$/.test(tm[1])) return "https://www.youtube.com/watch?v=" + tm[1];
    const fbm = p.match(/^\/(?:[a-z]{2}(?:-[A-Za-z]{2,4})?\/)?(?:reel|[A-Za-z0-9._-]+\/videos)\/([1-9]\d{0,19})\/?$/);
    if (fbm) return "https://www.facebook.com/watch/?v=" + fbm[1];
    const fbs = p.match(/^\/(?:[a-z]{2}(?:-[A-Za-z]{2,4})?\/)?share\/([vr]\/[A-Za-z0-9_-]{1,64})\/?$/);
    if (fbs) return "https://www.facebook.com/share/" + fbs[1] + "/";
    const dym = p.match(/^\/(?:[a-z]{2}(?:-[A-Za-z]{2,4})?\/)?video\/(\d{18,25})\/?$/);
    if (dym) return "https://www.douyin.com/video/" + dym[1];
    const xhsm = p.match(/^\/(?:[a-z]{2}(?:-[A-Za-z]{2,4})?\/)?((?:explore|discovery\/item|user\/profile\/[0-9a-fA-F]{24})\/([0-9a-fA-F]{24}))\/?$/);
    if (xhsm) return "https://www.xiaohongshu.com/" + xhsm[1].slice(0, -24) + xhsm[2].toLowerCase();
    const ttm = p.match(/^\/(?:[a-z]{2}(?:-[A-Za-z]{2,4})?\/)?@(?:[A-Za-z0-9._-]{1,64})?\/video\/([1-9]\d{0,24})\/?$/);
    if (ttm) return "https://www.tiktok.com/@_/video/" + ttm[1];
    const xm = p.match(/^\/(?:i(?:\/web)?\/status|statuses|([A-Za-z0-9_]{1,15})\/status(?:es)?)\/([1-9]\d{0,19})(?:\/mediaViewer|\/(video|photo)\/([^/]*))?\/?$/i);
    if (xm) {
      const xk = (xm[3] || "").toLowerCase();
      if ((!xm[1] || !xSkipRe.test(xm[1])) && xk !== "photo" && !(xk === "video" && !/^[1-4]$/.test(xm[4] || ""))) {
        return "https://x.com/i/status/" + xm[2] + (xk === "video" && xm[4] !== "1" ? "/video/" + xm[4] : "");
      }
    }
    const bSub = p.replace(/^\/[a-z]{2}(?:-[A-Za-z]{2,4})?(?=\/)/, "");
    if (/^\/(?:video\/|bangumi\/play\/|cheese\/play\/|festival\/|list\/|medialist\/|blackboard\/)/.test(bSub) || /^\/(?:[A-Za-z]{2,3}(?:-[A-Za-z0-9]{2,8}){0,2}\/)?(?:video\/)?(?:BV1[0-9A-Za-z]{9}|av[1-9]\d{0,19})(?:\/p=[1-9]\d{0,3})?\/?$/.test(p)) {
      if (q.getAll("p").length > 1) return "";
      const bg = bSub.match(/^\/(?:[A-Za-z]{2,3}(?:-[A-Za-z0-9]{2,8}){0,2}\/)?((?:bangumi\/play\/(?:ep|ss)|cheese\/play\/ep)[1-9]\d{0,19})\/?$/i);
      if (bg) return "https://www.bilibili.com/" + bg[1].toLowerCase();
      let bvm = bSub.match(/^\/(?:[A-Za-z]{2,3}(?:-[A-Za-z0-9]{2,8}){0,2}\/)?(?:video\/)?(BV1[0-9A-Za-z]{9}|av[1-9]\d{0,19})(?:\/p=([1-9]\d{0,3}))?\/?$/i);
      if (bvm && /^bv/i.test(bvm[1]) && bvm[1].slice(0, 3) !== "BV1") bvm = null;
      const rawBid = bvm ? bvm[1] : (/^\/(?:[A-Za-z]{2,3}(?:-[A-Za-z0-9]{2,8}){0,2}\/)?(?:list\/watchlater|(?:festival|list|medialist|blackboard)\/)/i.test(bSub) && /^BV1[0-9A-Za-z]{9}$/.test(q.get("bvid") || "") ? q.get("bvid") : "");
      if (!rawBid) return "";
      const bvid = rawBid.slice(0, 2).toLowerCase() === "bv" ? "BV" + rawBid.slice(2) : "av" + rawBid.slice(2);
      const pathP = bvm && bvm[2] ? bvm[2] : "", queryP = q.get("p") || "";
      if (pathP && queryP && pathP !== queryP) return "";
      const pRaw = pathP || queryP, ep = parsePart(pRaw);
      if (pRaw && pRaw !== "1" && !ep) return "";
      return "https://www.bilibili.com/video/" + bvid + (ep ? "?p=" + ep : "");
    }
    if (!/^\/(?:[a-z]{2}(?:-[A-Za-z]{2,4})?\/)?(?:open(?:\/|$)|watch(?:\/|$)|(?:share\/)?(?:video|note)(?:\/|$))/i.test(p)) {
      const mds = q.getAll("modal_id");
      if (mds.length === 1 && /^\d{10,25}$/.test(mds[0])) return "https://www.douyin.com/video/" + mds[0];
    }
    return "";
  };
  const unwrapRedir = (rawUrl) => {
    try {
      const u = new URL(rawUrl);
      if ((u.protocol !== "http:" && u.protocol !== "https:") || u.username || u.password || u.port) return "";
      const h = (u.hostname || "").toLowerCase(), p = u.pathname || "/";
      let keys = null;
      if (h === "security.feishu.cn" && /^\/link\/safety\/?$/.test(p)) keys = ["target"];
      else if (/^link\.(?:wtturl\.cn|zhihu\.com|juejin\.cn)$/.test(h) || h === "c.pc.qq.com" || h === "weixin110.qq.com") keys = ["target", "url", "pfurl", "u"];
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
      const am = inner.match(/^https?:\/\/([^/?#]+)([^?#]*)/i);
      if (!am || /[:@\\]/.test(am[1])) return "";
      const iu = new URL(inner);
      if (iu.username || iu.password || iu.port) return "";
      const ih = (iu.hostname || "").toLowerCase();
      if ((ih === "www.r.rednote.com" || ih === "www.rednote.com") && /^\/o\/[A-Za-z0-9]{1,64}\/?$/.test(iu.pathname || "")) return inner;
      return isDirectVideo(iu, am[2] || "") ? inner : "";
    } catch (_) { return ""; }
  };
  const splitGluedHttp = (rawTok) => {
    const re = /https?:\/\//gi, cuts = [];
    let m;
    while ((m = re.exec(rawTok)) !== null) {
      if (m.index > 0 && /[0-9A-Za-z/_-]/.test(rawTok.charAt(m.index - 1))) cuts.push(m.index);
    }
    if (!cuts.length) return [trimUrlTail(rawTok)];
    const first = trimUrlTail(rawTok.slice(0, cuts[0]));
    if (classify(first).rank === 2 || isTikTokPromo(first)) {
      const pieces = [first];
      for (let i = 0; i < cuts.length; i++) {
        const seg = trimUrlTail(rawTok.slice(cuts[i], i + 1 < cuts.length ? cuts[i + 1] : rawTok.length));
        if (seg) pieces.push(seg);
      }
      return pieces;
    }
    return [trimUrlTail(rawTok)];
  };
  const scanHttp = (str) => {
    let out = [];
    httpScanRe.lastIndex = 0;
    let m;
    while ((m = httpScanRe.exec(str)) !== null) {
      let tok = m[0];
      while (tok) {
        const qh = tok.search(/[?#]/), gm = qh >= 0 ? gluedNextHttpRe.exec(tok.slice(qh)) : null;
        if (gm) {
          const cut = qh + gm.index + gm[0].length;
          out = out.concat(splitGluedHttp(tok.slice(0, cut)));
          const rest = tok.slice(cut);
          httpScanRe.lastIndex = 0;
          const rm = httpScanRe.exec(rest);
          tok = rm ? rm[0] : "";
          httpScanRe.lastIndex = m.index + m[0].length;
        } else {
          out = out.concat(splitGluedHttp(tok));
          tok = "";
        }
      }
    }
    return out;
  };
  const classify = (rawCand, noSelf = false) => {
    const cand = unwrapRedir(rawCand) || rawCand;
    if (isTikTokPromo(cand)) return { url: cand, rank: 0 };
    const rss = parseRss(cand);
    if (rss) return { url: rss, rank: 2 };
    try {
      const am = cand.match(/^https?:\/\/([^/?#]+)([^?#]*)/i);
      if (!am || /[:@\\]/.test(am[1])) return { url: cand, rank: 0 };
      const u = new URL(cand), h = (u.hostname || "").toLowerCase(), p = am[2] || u.pathname || "/";
      if (isBiliDynamic(h, p, u.searchParams)) return { url: cand, rank: 0 };
      const selfTarget = noSelf ? "" : unwrapSelf(u);
      if (selfTarget) return { url: selfTarget, rank: 2 };
      if (h === "www.r.rednote.com" || h === "www.rednote.com") {
        const rnm = p.match(/^\/o\/([A-Za-z0-9]{1,64})\/?$/);
        if (rnm) return { url: "https://r.rednote.com/o/" + rnm[1], rank: 2 };
      }
      const canon = canonicalDirect(h, p, u.searchParams, u.hash || "");
      if (canon) return { url: canon, rank: 2 };
      if (isDirectVideo(u, p)) {
        if (h === "r.rednote.com") return { url: "https://r.rednote.com" + p.replace(/\/$/, ""), rank: 2 };
        return { url: cand, rank: 2 };
      }
      if (hostRe.test(h) && h !== "www.r.rednote.com") return { url: cand, rank: 1 };
    } catch (_) {}
    return { url: cand, rank: 0 };
  };
  const tryRepairClipped = (tok) => {
    const m = String(tok || "").match(clippedRe);
    if (!m) return tok;
    const cand = (m[1].toLowerCase() === "ttp://" ? "http://" : "https://") + tok.slice(m[0].length);
    const cands = scanHttp(cand);
    return cands.length && classify(cands[0]).rank === 2 ? cand : tok;
  };
  const repairClippedTokens = (s) => {
    if (!s) return s;
    if (!/\s/.test(s)) return tryRepairClipped(s);
    const parts = s.split(/(\s+)/);
    let changed = false;
    for (let i = 0; i < parts.length; i += 2) {
      const rep = tryRepairClipped(parts[i]);
      if (rep !== parts[i]) { parts[i] = rep; changed = true; }
    }
    return changed ? parts.join("") : s;
  };
  const repairPastedText = (rawText) => {
    let s = repairClippedTokens(rawText)
      .replace(/(^|[^0-9A-Za-z_:/.-])(BV1[0-9A-Za-z]{9})(?=[Hh][Tt][Tt][Pp][Ss]?:\/\/)/g, "$1https://www.bilibili.com/video/$2 ");
    s = s
      .replace(repSchemeRe, (_, pre, s1, s2) => pre + (httpOnlyRe.test(s1 || s2 || "") ? "http://" : "https://"))
      .replace(repSlashRe, "$1https://")
      .replace(repGluedWwwRe, (_, pre, sc) => pre + sc.toLowerCase() + "://")
      .replace(spExpHostRe, (full, pre, sc, rh) => {
        const col = rh.replace(/[ \t]+/g, "");
        return exactHostRe.test(col) ? pre + sc + col : full;
      })
      .replace(repWwwRe, (_, pre, sc) => pre + (sc || "") + "www.")
      .replace(repSubRe, "$1$2.")
      .replace(/(^|[^0-9A-Za-z_:/.-])(BV1[0-9A-Za-z]{9})(?=[Hh][Tt][Tt][Pp][Ss]?:\/\/)/g, "$1https://www.bilibili.com/video/$2 ");
    return repairClippedTokens(s);
  };
  const bgm = orig.match(/(?:bilibili|biliintl):\/\/bangumi\/season\/(ep[1-9]\d{0,19})\/?/i);
  if (bgm) return "https://www.bilibili.com/bangumi/play/ep" + bgm[1].slice(2);
  const dm = orig.match(/(?:bilibili|biliintl):\/\/video\/(BV1[0-9A-Za-z]{9}|av[1-9]\d{0,19}|[1-9]\d{0,19})(?:[/?#]([A-Za-z0-9\-._~:/?#@!$&*+,;=%]*))?/i);
  if (dm && (!/^bv/i.test(dm[1]) || dm[1].slice(0, 3) === "BV1")) {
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
  const text = repairPastedText(orig);
  let cands = scanHttp(text);
  if (cands.length) {
    if (cands.length > 1) {
      const nonPromo = cands.filter((c) => !isTikTokPromo(c));
      if (nonPromo.length) cands = nonPromo;
    }
    let best1 = "", first = "";
    for (const c of cands) {
      const info = classify(c);
      if (!first) first = info.url;
      if (info.rank === 2) return info.url;
      if (info.rank === 1 && !best1) best1 = info.url;
    }
    return best1 || first;
  }
  const bm = text.match(bareScanRe);
  if (bm) {
    const bc = scanHttp("https://" + bm[1]);
    if (bc.length) {
      const bInfo = classify(bc[0]);
      if (bInfo.rank > 0) return bInfo.url;
    }
  }
  const bv = orig.match(/(?:^|[^A-Za-z0-9])(BV1[0-9A-Za-z]{9})(?:(?:\/p=|[?&]p=)([1-9]\d{0,3}))?(?![A-Za-z0-9])/);
  if (bv) {
    const ep = parsePart(bv[2]);
    return "https://www.bilibili.com/video/" + bv[1] + (ep ? "?p=" + ep : "");
  }
  const av = orig.match(/(?:^|[^A-Za-z0-9])av([1-9]\d{0,19})(?:(?:\/p=|[?&]p=)([1-9]\d{0,3}))?(?![A-Za-z0-9])/i);
  if (av) {
    const ep = parsePart(av[2]);
    return "https://www.bilibili.com/video/av" + av[1] + (ep ? "?p=" + ep : "");
  }
  return orig;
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
  const t = (parsed.searchParams.get("t") || "").trim();
  const tSafe = /^\d{1,7}(?:\.\d+)?$/.test(t) || /^(?:(\d{1,4})h)?(?:(\d{1,6})m)?(?:(\d{1,7})(?:\.\d+)?s)?$/i.test(t) && /[0-9]/.test(t) ? t : "";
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
      let bvm = parsed.pathname.match(/^\/(?:[A-Za-z]{2,3}(?:-[A-Za-z0-9]{2,8}){0,2}\/)?(?:video\/)?(BV1[0-9A-Za-z]{9}|av[1-9]\d{0,19})(?:\/p=([1-9]\d{0,3}))?\/?$/i);
      if (bvm && /^bv/i.test(bvm[1]) && bvm[1].slice(0, 3) !== "BV1") bvm = null;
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
    const xm = parsed.pathname.match(/^\/(?:i(?:\/web)?\/status|statuses|([A-Za-z0-9_]{1,15})\/status(?:es)?)\/([1-9]\d{0,19})(?:\/mediaViewer|\/(video|photo)\/([^/]*))?\/?$/i);
    const xk = xm && xm[3] ? xm[3].toLowerCase() : "";
    if (xm && (!xm[1] || !xSkip.test(xm[1])) && xk !== "photo" && !(xk === "video" && !/^[1-4]$/.test(xm[4] || ""))) {
      const handle = xm[1] && xm[1].toLowerCase() !== "i" ? xm[1] : null;
      const vSuffix = xk === "video" && xm[4] !== "1" ? "/video/" + xm[4] : "";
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
