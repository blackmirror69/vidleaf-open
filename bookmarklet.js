/**
 * Vidleaf Quick-Open Bookmarklet v1.6.0 (Readable Source + Minified Bookmark URL)
 * Homepage: https://vidleaf.app/
 * YouTube Transcript Tool (EN): https://vidleaf.app/en/youtube-transcript
 * Podcast Transcript Hub (EN): https://vidleaf.app/en/podcast-transcript
 * YouTube Transcript Tool (ES): https://vidleaf.app/es/youtube-transcript
 * YouTube Transcript Tool (ZH): https://vidleaf.app/zh/youtube-transcript
 * Repository: https://github.com/blackmirror69/vidleaf-open
 * License: MIT
 *
 * Supported platforms (14 total + Filmot wrapper):
 * - YouTube (youtube.com /watch, /shorts/, /live/, /embed/, /v/, /e/, bare /<11-char ID>, music.youtube.com, youtube-nocookie.com, youtu.be, filmot.com /video/<id> & /sidebyside/<id>; preserves ?t=)
 * - Bilibili (bilibili.com /video/BV|av + ?p= & ?t=, /bangumi/play/ep|ss, /cheese/play/ep, ?bvid= lists, bilibili:// & biliintl:// deep links + h5awaken, bilibili.tv, biliintl.com, b23.tv, bili.im, bili2233.cn)
 * - TikTok (tiktok.com /@user/video/<id>, /share/video/<id>, /embed/<id>, /t/<token>, m.tiktok.com/v/<id>, vm.tiktok.com, vt.tiktok.com; excludes /photo/, /live, /music)
 * - Vimeo (public single videos on vimeo.com/<id>, /channels/.../<id>, /groups/.../videos/<id>, /album|showcase/.../video/<id>, player.vimeo.com/video/<id>)
 * - Facebook (facebook.com & fb.com /watch/?v=, /video.php?v=, /story.php, /reel|reels/<id>, /videos/<id>, /<page>/videos/<id>, /share/v|r/<token>, fb.watch)
 * - X / Twitter (x.com & twitter.com /<user>/status/<id>, /i/status/<id>, /video/1..4, t.co)
 * - Douyin (douyin.com & iesdouyin.com /video/<id>, /share/video/<id>, jingxuan.douyin.com/m/video/<id>, iesdouyin.com/xg/video/<id>, non-ASCII search/feed ?modal_id=<10-25 digits>, v.douyin.com)
 * - Xiaohongshu / RedNote (xiaohongshu.com & rednote.com /explore/<24hex>, /discovery/item/<24hex>, /user/profile/<24hex>/<24hex>, xhslink.com, xhslink.cn)
 * - Xiaoyuzhou (xiaoyuzhoufm.com/episode/<24hex>; skips /podcast/<24hex> show pages)
 * - Ximalaya (ximalaya.com single tracks /sound/<id>, /selfshare/sound/<id>, /gatekeeper/podcast-share/sound/<id> & /<category>/<album>/<id> canonicalized to /sound/<id>, xima.tv short links, and /album/<id>.xml RSS in pasted input)
 * - Apple Podcasts (podcasts.apple.com & itunes.apple.com /podcast/<slug>/id<show>?i=<episode>, preserving CJK slugs in pasted input; skips show pages without ?i=)
 * - Public Podcast RSS (pasted/selected https?:// feeds.*, rss.*, feed.*, .rss/.xml, /feed/podcast, /podcast/rss, and #vidleaf_ep=<16hex> links)
 * - Toutiao / Xigua Video (toutiao.com/video/<10-25 digits>/, m.toutiao.com/is/<token>, ixigua.com/(video/)?<10-25 digits>, v.ixigua.com/<token>; excludes /article/, /w/, /trending/)
 * - CCTV / CNTV (cctv.com & cntv.cn dated VIDE/ARTI pages, /v/v1/VIDE*.html, /video/<ch>/<32hex>, ?guid=<32hex> / ?pid=<32hex>; excludes /live and /epg)
 */
var VIDLEAF_HOST_RE = /(^|\.)(youtube\.com|youtu\.be|youtube-nocookie\.com|bilibili\.com|bilibili\.tv|biliintl\.com|b23\.tv|bili\.im|bili2233\.cn|tiktok\.com|vm\.tiktok\.com|vt\.tiktok\.com|vimeo\.com|facebook\.com|fb\.watch|fb\.com|douyin\.com|iesdouyin\.com|xiaohongshu\.com|rednote\.com|xhslink\.com|xhslink\.cn|x\.com|twitter\.com|t\.co|xiaoyuzhoufm\.com|ximalaya\.com|xima\.tv|podcasts\.apple\.com|itunes\.apple\.com|toutiao\.com|ixigua\.com|cctv\.com|cntv\.cn)$/i;
var VIDLEAF_SHORT_HOST_RE = /^(?:b23\.tv|bili\.im|bili2233\.cn|vm\.tiktok\.com|vt\.tiktok\.com|fb\.watch|v\.douyin\.com|t\.co|v\.ixigua\.com|(?:www\.)?(?:xhslink\.(?:com|cn)|xima\.tv))$/i;
var VIDLEAF_X_SKIP_RE = /^(i|home|explore|search|notifications|messages|settings|compose|hashtag|tos|privacy|intent|share|safety|login|logout|signup|account|admin|api|static)$/i;
var VIDLEAF_XM_RESERVED_RE = /^(sound|album|albums|zhubo|selfshare|channel|revision|m-revision|jt|mobile|mobile-playpage|v1|v2|v3|tracks|download|search|live|ting|my|discovery|explore)$/;
var VIDLEAF_TAIL_RE = /[\u2018-\u201d\uff0c\uff01\uff1f\uff1b\uff1a\uff08\uff09\uff3b\uff3d\uff5b\uff5d\uff5e\u3001-\u303f\u2600-\u27bf\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af\uf900-\ufaff\ud800-\udfff]/;
var VIDLEAF_GLUED_NEXT_HTTP_RE = /[\u2018-\u201d\uff0c\uff01\uff1f\uff1b\uff1a\uff08\uff09\uff3b\uff3d\uff5b\uff5d\uff5e\u3001-\u303f\u2600-\u27bf\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af\uf900-\ufaff\ud800-\udfff][^:/\\?=%&]*?(?=https?:\/\/)/i;
var VIDLEAF_APPLE_PREFIX_RE = /^https?:\/\/(?:podcasts|itunes)\.apple\.com(?:\/[A-Za-z]{2})?\/podcast\/(?:[^/\s<>\x22\x27\x60\[\](){}?#]+\/)?id[1-9]\d{4,14}\/?/i;
var VIDLEAF_HTTP_SCAN_RE = /https?:\/\/(?:(?:podcasts|itunes)\.apple\.com(?:\/[A-Za-z]{2})?\/podcast\/(?:[^/\s<>\x22\x27\x60\[\](){}?#]+\/)?id[1-9]\d{4,14}\/?(?![0-9A-Za-z_/%-])(?:[?#][^\s<>\x22\x27\x60\[\](){}]*)?|(?:(?:www|m)\.)?douyin\.com\/(?!(?:share\/)?(?:video|note)(?:\/|[?#]|$))[^\s<>\x22\x27\x60\[\](){}?#]*\?(?:[^#\s<>\x22\x27\x60\[\](){}]*&)?modal_id=\d{10,25}(?!\d)[^#\s<>\x22\x27\x60\[\](){}]*(?:#[^\s<>\x22\x27\x60\[\](){}]*)?|[^\s<>\x22\x27\x60\[\](){}?#\u2018-\u201d\uff0c\uff01\uff1f\uff1b\uff1a\uff08\uff09\uff3b\uff3d\uff5b\uff5d\uff5e\u3001-\u303f\u2600-\u27bf\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af\uf900-\ufaff\ud800-\udfff]*(?:[?#][^\s<>\x22\x27\x60\[\](){}]*)?)/gi;
var VIDLEAF_WWW_M = '(?:(?:bilibili|youtube|douyin|xiaohongshu|rednote|facebook|fb|vimeo|tiktok|xiaoyuzhoufm|ximalaya|toutiao|ixigua|x|twitter)\\.com)';
var VIDLEAF_WWW_CAP = '(?:(?:bilibili|youtube|filmot|douyin|xiaohongshu|rednote|facebook|fb|vimeo|tiktok|xiaoyuzhoufm|ximalaya|toutiao|ixigua|x|twitter)\\.com|youtube-nocookie\\.com|bilibili\\.tv|biliintl\\.com|iesdouyin\\.com|xhslink\\.(?:com|cn)|xima\\.tv)';
var VIDLEAF_REDIR_HOSTS = '(?:link\\.(?:wtturl\\.cn|zhihu\\.com|csdn\\.net|juejin\\.cn|jianshu\\.com)|c\\.pc\\.qq\\.com|weixin110\\.qq\\.com|(?:(?:www|m)\\.)?weibo\\.cn|(?:www\\.)?google\\.com|lm?\\.facebook\\.com|out\\.reddit\\.com|t\\.umblr\\.com|ref\\.gamer\\.com\\.tw)';
var VIDLEAF_BARE_HOSTS = '(?:(?:(?:www|m)\\.)?(?:bilibili|youtube|xiaoyuzhoufm|toutiao|ixigua)\\.com|music\\.youtube\\.com|(?:(?:www|m|mobile)\\.)?ximalaya\\.com|(?:www\\.)?xima\\.tv|(?:www\\.)?(?:youtube-nocookie|filmot)\\.com|(?:podcasts|itunes)\\.apple\\.com|v\\.ixigua\\.com|youtu\\.be|b23\\.tv|bili\\.im|bili2233\\.cn|(?:www\\.)?(?:bilibili\\.tv|biliintl\\.com)|(?:(?:v|www|m|jingxuan)\\.)?douyin\\.com|(?:(?:www|m)\\.)?iesdouyin\\.com|(?:(?:www|m)\\.)?(?:xiaohongshu|rednote)\\.com|(?:www\\.)?xhslink\\.(?:com|cn)|(?:(?:www|m|web|mbasic)\\.)?(?:facebook|fb)\\.com|fb\\.watch|(?:(?:www|m|player)\\.)?vimeo\\.com|(?:(?:www|m|vm|vt)\\.)?tiktok\\.com|(?:(?:www|m|mobile)\\.)?(?:x|twitter)\\.com|t\\.co|(?:[a-z0-9](?:[a-z0-9-]{0,22}[a-z0-9])?\\.)*(?:cctv\\.com|cntv\\.cn))';
var VIDLEAF_SPACED_WWW = 'w(?:[ \\t]*w){0,3}';
var VIDLEAF_SPACED_3W = 'w(?:[ \\t]*w){2}';
var VIDLEAF_REPAIR_PRE = '(?:(?:' + VIDLEAF_SPACED_WWW + '[ \\t]*\\.(?:[ \\t]+|/|\\.)?|' + VIDLEAF_SPACED_3W + '(?:[ \\t]+|/)?|\\.)' + VIDLEAF_WWW_CAP + '|m[ \\t]*\\.(?:[ \\t]+|/)?' + VIDLEAF_WWW_M + '|mobile[ \\t]*\\.[ \\t]*(?:x|twitter|ximalaya)\\.com|player[ \\t]*\\.[ \\t]*vimeo\\.com|(?:vm|vt)[ \\t]*\\.[ \\t]*tiktok\\.com|(?:podcasts|itunes)[ \\t]*\\.[ \\t]*apple\\.com|v[ \\t]*\\.[ \\t]*(?:douyin|ixigua)\\.com|music[ \\t]*\\.[ \\t]*youtube\\.com|jingxuan[ \\t]*\\.[ \\t]*douyin\\.com|(?:web|mbasic)[ \\t]*\\.[ \\t]*(?:facebook|fb)\\.com|' + VIDLEAF_BARE_HOSTS + ')';
var VIDLEAF_EXACT_HOST_RE = new RegExp('^(?:(?:w{1,4}\\.)?' + VIDLEAF_WWW_CAP + '|m\\.' + VIDLEAF_WWW_M + '|(?:web|mbasic)\\.(?:facebook|fb)\\.com|mobile\\.(?:x|twitter|ximalaya)\\.com|player\\.vimeo\\.com|(?:vm|vt)\\.tiktok\\.com|(?:podcasts|itunes)\\.apple\\.com|v\\.(?:douyin|ixigua)\\.com|jingxuan\\.douyin\\.com|music\\.youtube\\.com|youtu\\.be|b23\\.tv|bili\\.im|bili2233\\.cn|fb\\.watch|t\\.co|(?:(?:www|tv|app|v|m|news|sports|english)\\.)?(?:cctv\\.com|cntv\\.cn)|' + VIDLEAF_REDIR_HOSTS + ')$', 'i');
var VIDLEAF_REPAIR_SCHEME_RE = new RegExp('(^|[^A-Za-z0-9@:/\\\\?=#%.-])(?:(https|ttps|tps|htps|htts|hhttps|hhtps|htpps|httpps|httpss|httsp|http|ttp|htp|hhttp|hhtp|htpp|httpp)(?:[ \\t]*[:\\uff1a][ \\t]*[/\\uff0f]{1,3}(?:[ \\t]+[/\\uff0f]{2})?[ \\t]*|[ \\t]*[/\\uff0f]{2,3}[ \\t]*|[:\\uff1a][ \\t]*)|(ps|s|tp|p)(?:[:\\uff1a][ \\t]*[/\\uff0f]{1,3}[ \\t]*|[/\\uff0f]{2}[ \\t]*)|[:\\uff1a][ \\t]*[/\\uff0f]{1,3}[ \\t]*)(?=(?:' + VIDLEAF_REPAIR_PRE + '|' + VIDLEAF_REDIR_HOSTS + ')(?:[/?#]|$))', 'gi');
var VIDLEAF_REPAIR_SLASH_RE = new RegExp('(^|[^A-Za-z0-9@:/\\\\?=#%.\\uff1a\\uff0f-])[/\\uff0f]{1,2}(?=' + VIDLEAF_REPAIR_PRE + '(?:[/?#]|$))', 'gi');
var VIDLEAF_REPAIR_GLUED_WWW_RE = new RegExp('(^|[^A-Za-z0-9@:/\\\\?=#%.-])(https?)(?=' + VIDLEAF_SPACED_3W + '[ \\t]*\\.' + VIDLEAF_WWW_CAP + '(?:[/?#]|$))', 'gi');
var VIDLEAF_SPACED_EXP_HOST_RE = /(^|[^A-Za-z0-9@:/\\?=#%.-])(https?:\/\/|\/\/)([A-Za-z0-9.-]+(?:[ \t]+[A-Za-z0-9.-]+){1,4})(?=[/?#])/gi;
var VIDLEAF_REPAIR_WWW_RE = new RegExp('(^|[^A-Za-z0-9@:/\\\\?=#%.-])(https?:\\/\\/|\\/\\/)?(?:' + VIDLEAF_SPACED_WWW + '[ \\t]*\\.(?:[ \\t]+|/|\\.)?|' + VIDLEAF_SPACED_3W + '(?:[ \\t]+|/)?|\\.)(?=' + VIDLEAF_WWW_CAP + '(?:[/?#]|$))', 'gi');
var VIDLEAF_REPAIR_SUB_RE = new RegExp('(^|[^A-Za-z0-9@:/\\\\?=#%.-])((?:https?:\\/\\/|\\/\\/)?(?:m(?=[ \\t]*\\.(?:[ \\t]+|/)?' + VIDLEAF_WWW_M + '(?:[/?#]|$))|mobile(?=[ \\t]*\\.[ \\t]*(?:x|twitter|ximalaya)\\.com(?:[/?#]|$))|player(?=[ \\t]*\\.[ \\t]*vimeo\\.com(?:[/?#]|$))|(?:vm|vt)(?=[ \\t]*\\.[ \\t]*tiktok\\.com(?:[/?#]|$))|(?:podcasts|itunes)(?=[ \\t]*\\.[ \\t]*apple\\.com(?:[/?#]|$))|v(?=[ \\t]*\\.[ \\t]*(?:douyin|ixigua)\\.com(?:[/?#]|$))|music(?=[ \\t]*\\.[ \\t]*youtube\\.com(?:[/?#]|$))|jingxuan(?=[ \\t]*\\.[ \\t]*douyin\\.com(?:[/?#]|$))|(?:web|mbasic)(?=[ \\t]*\\.[ \\t]*(?:facebook|fb)\\.com(?:[/?#]|$))))[ \\t]*\\.(?:[ \\t]+|/)?', 'gi');
var VIDLEAF_BARE_SCAN_RE = new RegExp('(?:^|[^A-Za-z0-9@:/\\\\?=#%.-])(?:\\/\\/)?((?:' + VIDLEAF_BARE_HOSTS + '|(?:feeds|rss|feed)\\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+)\\/[^\\s]*)', 'i');
var VIDLEAF_HTTP_ONLY_RE = /^(?:http|ttp|tp|p|htp|hhttp|hhtp|htpp|httpp)$/i;
var VIDLEAF_CLIPPED_RE = /^(:\/\/|ttps:\/\/|tps:\/\/|ttp:\/\/)(?=[A-Za-z0-9])/i;
var VIDLEAF_PROMPT_MSG = 'Open in Vidleaf \u2014 paste a YouTube, Bilibili, TikTok, Vimeo, Facebook, X, Douyin, Xiaohongshu, Xiaoyuzhou, Ximalaya, Apple Podcasts, Podcast RSS, Toutiao/Xigua, or CCTV URL or share text:';

function parseBiliEp(p) {
  if (!p || !/^[1-9]\d{0,3}$/.test(p)) return '';
  var n = Number(p);
  return n >= 2 && n <= 1000 ? String(n) : '';
}

function resolveXimalayaTrack(path, params, depth) {
  var sm = path.match(/^\/(?:selfshare\/|gatekeeper\/podcast-share\/|[1-9]\d{0,19}\/)?sound\/([1-9]\d{0,19})\/?$/);
  if (sm) return 'https://www.ximalaya.com/sound/' + sm[1];
  var cm = path.match(/^\/([a-z][a-z0-9_-]{1,31})\/([1-9]\d{0,19})\/([1-9]\d{0,19})\/?$/);
  if (cm && !VIDLEAF_XM_RESERVED_RE.test(cm[1])) return 'https://www.ximalaya.com/sound/' + cm[3];
  if (!depth && /^\/jt\/[A-Za-z0-9_-]{1,32}\/?$/.test(path) && params) {
    var jts = params.getAll('jt').map(function (v) { return v.trim(); }).filter(Boolean);
    if (jts.length === 1 && jts[0].length <= 2048 && !/[\s\x00-\x1f\x7f]/.test(jts[0])) {
      try {
        var am = jts[0].match(/^https?:\/\/([^/?#]+)/i);
        var iu = am && !/[:@\\]/.test(am[1]) ? new URL(jts[0]) : null;
        if (iu && (iu.protocol === 'http:' || iu.protocol === 'https:') && !iu.username && !iu.password && /^(?:(?:www|m|mobile)\.)?ximalaya\.com$/i.test(iu.hostname)) {
          return resolveXimalayaTrack(iu.pathname || '/', iu.searchParams, 1);
        }
      } catch (_) {}
    }
  }
  return '';
}

function parsePodcastRssUrl(raw) {
  if (!raw || raw.length > 2048 || /[\s\x00-\x1f\x7f]/.test(raw)) return '';
  var u;
  try { u = new URL(raw); } catch (_) { return ''; }
  if ((u.protocol !== 'http:' && u.protocol !== 'https:') || u.username || u.password || u.port) return '';
  var h = (u.hostname || '').toLowerCase();
  if (!h || h === 'localhost' || /\.(?:localhost|local|internal|arpa)$/.test(h) || !/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/.test(h) || /^\d+$/.test(h.split('.').pop())) return '';
  var path = u.pathname || '/';
  var isXmRss = (h === 'ximalaya.com' || h === 'www.ximalaya.com') && /^\/album\/\d+\.xml$/i.test(path);
  if (!isXmRss && (VIDLEAF_HOST_RE.test(h) || /(^|\.)(vidleaf\.app|downsub\.com|savesubs\.com|filmot\.com|pan\.quark\.cn|pan\.baidu\.com|alipan\.com|aliyundrive\.com|drive\.google\.com|idriveshare\.com|1drv\.ms|onedrive\.live\.com|dropbox\.com|mega\.nz|123pan\.com|weiyun\.com|115\.com|lanzou[a-z0-9]*\.com)$/i.test(h))) return '';
  if (!path || path === '/' || path.indexOf('://') >= 0 || (u.search || '').indexOf('://') >= 0 || /(?:^|\/)sitemap[^/]*\.xml$|\/(?:robots\.txt|opensearch\.xml|manifest\.xml|browserconfig\.xml|crossdomain\.xml)$/i.test(path)) return '';
  var ok = isXmRss || (/^(?:feeds|rss|feed)\./.test(h) && path.length > 1) ||
    (/^(?:www\.)?anchor\.fm$/.test(h) && /^\/s\/[^/]+\/podcast\/rss\/?$/i.test(path)) ||
    (/^(?:www\.)?omnycontent\.com$/.test(h) && /^\/d\/playlist\/.+/i.test(path)) ||
    (/^(?:www\.)?audioboom\.com$/.test(h) && /^\/channels\/.+/i.test(path)) ||
    (h === 'api.substack.com' && /^\/feed\/podcast(?:\/.*)?$/i.test(path)) ||
    (/^(?:www\.)?pinecast\.com$/.test(h) && /^\/feed\/.+/i.test(path)) ||
    (/^(?:www\.)?spreaker\.com$/.test(h) && /^\/show\/[^/]+\/episodes\/feed\/?$/i.test(path)) ||
    (h === 'podcasts.files.bbci.co.uk' && path.length > 1) ||
    /\.(?:rss|xml)$/i.test(path) ||
    /^\/(?:.*\/)?(?:feed\/podcast|podcast\/feed|podcast\/rss|episodes\/feed|rss|feed)\/?$/i.test(path);
  if (!ok) return '';
  var base = u.protocol + '//' + h + path + (u.search || '');
  if (base.length + 28 > 2048) return '';
  var frag = (u.hash || '').replace(/^#/, '');
  if (frag) {
    var em = frag.match(/^vidleaf_ep=([0-9a-fA-F]{16})$/);
    if (em) return base + '#vidleaf_ep=' + em[1].toLowerCase();
    if (/^vidleaf_ep=/i.test(frag)) return '';
  }
  return base;
}


function canonicalDirectUrl(host, path, params) {
  if (/^(?:(?:www|m|mobile)\.)?ximalaya\.com$/i.test(host)) return resolveXimalayaTrack(path, params, 0);
  if (host === 'jingxuan.douyin.com') {
    var jx = path.match(/^\/m\/video\/(\d{10,25})\/?$/);
    return jx ? 'https://www.douyin.com/video/' + jx[1] : '';
  }
  if (/^(?:www\.)?iesdouyin\.com$/i.test(host)) {
    var xg = path.match(/^\/xg\/video\/([1-9]\d{9,24})\/?$/);
    if (xg) return 'https://www.douyin.com/video/' + xg[1];
  }
  if (/^(?:www\.)?filmot\.com$/i.test(host)) {
    if (/(?:^|\/)(?:\.\.|%2e%2e)(?:\/|$)/i.test(path)) return '';
    var fm = path.match(/^\/(?:video|sidebyside)\/([A-Za-z0-9_-]{11})(?:\/[^\\]*)?$/);
    return fm && !/^BV1[0-9A-Za-z]{8}$/.test(fm[1]) ? 'https://www.youtube.com/watch?v=' + fm[1] : '';
  }
  if (/^(?:(?:www|m)\.)?youtube\.com$/i.test(host) && !params.has('v')) {
    var ybm = path.match(/^\/([A-Za-z0-9_-]{11})\/?$/);
    if (ybm && /[A-Z0-9_-]/.test(ybm[1]) && !/^BV1[0-9A-Za-z]{8}$/.test(ybm[1])) {
      return 'https://www.youtube.com/watch?v=' + ybm[1];
    }
  }
  return '';
}

function resolvePageVideoUrl(loc) {
  var host = ((loc && loc.hostname) || '').toLowerCase();
  if (!VIDLEAF_HOST_RE.test(host) && !/^(?:www\.)?filmot\.com$/i.test(host)) return '';
  var path = (loc && loc.pathname) || '/';
  var search = (loc && loc.search) || '';
  var fullHref = (loc && loc.href) || ('https://' + host + path + search);
  if (VIDLEAF_SHORT_HOST_RE.test(host)) return path.replace(/^\/+|\/+$/g, '') ? fullHref : '';
  var params = new URLSearchParams(search);
  var canon = canonicalDirectUrl(host, path, params);
  if (canon) return canon;
  if (host === 'jingxuan.douyin.com' || /^(?:www\.)?filmot\.com$/i.test(host) || /^(?:(?:www|m|mobile)\.)?ximalaya\.com$/i.test(host)) return '';
  var t = params.get('t');
  var tParam = t && /^[0-9hms.]+$/i.test(t) ? t : '';

  if (/(^|\.)(youtube\.com|youtube-nocookie\.com)$/i.test(host)) {
    var v = params.get('v');
    if ((path === '/watch' || path === '/watch/') && v && /^[A-Za-z0-9_-]{11}$/.test(v) && !/^BV1[0-9A-Za-z]{8}$/.test(v)) {
      return 'https://www.youtube.com/watch?v=' + v + (tParam ? '&t=' + encodeURIComponent(tParam) : '');
    }
    return /^\/(shorts|live|embed|v|e)\/[A-Za-z0-9_-]{11}\/?$/.test(path) ? 'https://www.youtube.com' + path.replace(/\/$/, '') : '';
  }
  if (host === 'youtu.be') {
    var yid = path.replace(/^\/+|\/+$/g, '');
    return /^[A-Za-z0-9_-]{11}$/.test(yid) && !/^BV1[0-9A-Za-z]{8}$/.test(yid) ? 'https://youtu.be/' + yid + (tParam ? '?t=' + encodeURIComponent(tParam) : '') : '';
  }
  if (/(^|\.)bilibili\.com$/i.test(host)) {
    var bg = path.match(/^\/(?:[A-Za-z]{2,3}(?:-[A-Za-z0-9]{2,8}){0,2}\/)?((?:bangumi\/play\/(?:ep|ss)|cheese\/play\/ep)[1-9]\d{0,19})\/?$/i);
    if (bg) return 'https://www.bilibili.com/' + bg[1].toLowerCase();
    var bvm = path.match(/^\/(?:[A-Za-z]{2,3}(?:-[A-Za-z0-9]{2,8}){0,2}\/)?(?:video\/)?(BV[0-9A-Za-z]{10}|av[1-9]\d{0,19})(?:\/p=([1-9]\d{0,3}))?\/?$/i);
    var rawBid = bvm ? bvm[1] : (/^\/(?:[A-Za-z]{2,3}(?:-[A-Za-z0-9]{2,8}){0,2}\/)?(?:list\/watchlater|(?:festival|list|medialist|blackboard)\/)/i.test(path) && /^BV[0-9A-Za-z]{10}$/.test(params.get('bvid') || '') ? params.get('bvid') : '');
    if (!rawBid) return '';
    var bvid = rawBid.slice(0, 2).toLowerCase() === 'bv' ? 'BV' + rawBid.slice(2) : 'av' + rawBid.slice(2);
    var pathP = bvm && bvm[2] ? bvm[2] : '', queryP = params.get('p') || '';
    if (pathP && queryP && pathP !== queryP) return '';
    var pRaw = pathP || queryP, ep = parseBiliEp(pRaw);
    if (pRaw && pRaw !== '1' && !ep) return '';
    var qParts = [];
    if (ep) qParts.push('p=' + ep);
    if (tParam) qParts.push('t=' + encodeURIComponent(tParam));
    return 'https://www.bilibili.com/video/' + bvid + (qParts.length ? '?' + qParts.join('&') : '');
  }
  if (/(^|\.)(bilibili\.tv|biliintl\.com)$/i.test(host)) {
    var intl = path.match(/^(?:\/[A-Za-z]{2,3}(?:-[A-Za-z0-9]{2,8}){0,2})?\/video\/([1-9]\d{0,19})\/?$/);
    return intl ? 'https://www.bilibili.tv/en/video/' + intl[1] : '';
  }
  if (/(^|\.)tiktok\.com$/i.test(host)) {
    if (/^\/(?:@(?:[A-Za-z0-9._-]{1,64})?\/)?photo\/[1-9]\d{0,24}\/?$/.test(path) || /^\/(?:@[A-Za-z0-9._-]{1,64}\/live|share\/live\/[1-9]\d{0,24}|live|music)(\/|$)/.test(path)) return '';
    if (/^\/(?:@(?:[A-Za-z0-9._-]{1,64})?\/video\/[1-9]\d{0,24}|share\/video\/[1-9]\d{0,24}|(?:embed(?:\/v2)?|player\/v1)\/[1-9]\d{0,24}|t\/[A-Za-z0-9_-]{1,64})\/?$/.test(path)) return 'https://www.tiktok.com' + path.replace(/\/$/, '');
    return host === 'm.tiktok.com' && /^\/v\/[1-9]\d{0,24}(?:\.html)?\/?$/.test(path) ? 'https://m.tiktok.com' + path.replace(/\/$/, '') : '';
  }
  if (/^(?:(?:www|m|player)\.)?vimeo\.com$/i.test(host)) {
    if (params.has('h') || /^\/(?:(?:video|videos|manage\/videos)\/)?[1-9]\d{0,19}\/[0-9a-fA-F]{6,64}\/?$/.test(path) || /^\/(review|ondemand|event)(\/|$)/.test(path)) return '';
    var vm = host === 'player.vimeo.com' ? path.match(/^\/video\/([1-9]\d{0,19})\/?$/) : path.match(/^\/(?:(?:video|videos|manage\/videos)\/|channels\/[A-Za-z0-9._-]{1,120}\/|groups\/[A-Za-z0-9._-]{1,120}\/videos\/|(?:album|showcase)\/[1-9]\d{0,19}\/video\/)?([1-9]\d{0,19})\/?$/);
    return vm ? 'https://vimeo.com/' + vm[1] : '';
  }
  if (/^(?:(?:www|m|web|mbasic)\.)?(?:facebook|fb)\.com$/i.test(host)) {
    if (path === '/watch' || path === '/watch/' || path === '/video.php') {
      var fvs = params.getAll('v');
      return fvs.length === 1 && /^[1-9]\d{0,19}$/.test(fvs[0]) ? 'https://www.facebook.com/watch/?v=' + fvs[0] : '';
    }
    if (path === '/story.php') {
      var sf = params.getAll('story_fbid'), fid = params.getAll('id');
      return sf.length === 1 && fid.length === 1 && /^[1-9]\d{0,19}$/.test(sf[0]) && /^[1-9]\d{0,19}$/.test(fid[0]) ? 'https://www.facebook.com/story.php?story_fbid=' + sf[0] + '&id=' + fid[0] : '';
    }
    var fbm = path.match(/^\/(?:reels?|videos|(?:[A-Za-z0-9._~-]|%[0-9A-Fa-f]{2}){1,160}\/videos(?:\/(?:[A-Za-z0-9._~-]|%[0-9A-Fa-f]{2}){1,160})?)\/([1-9]\d{0,19})\/?$/);
    if (fbm) return 'https://www.facebook.com/watch/?v=' + fbm[1];
    return /^\/share\/[vr]\/[A-Za-z0-9_-]{1,64}\/?$/.test(path) ? 'https://www.facebook.com' + path : '';
  }
  if (/^(?:(?:www|m)\.)?(?:douyin|iesdouyin)\.com$/i.test(host)) {
    var dy = path.match(/^\/(?:share\/)?video\/(\d{10,25})\/?$/);
    if (dy) return 'https://www.douyin.com/video/' + dy[1];
    if (/^(?:(?:www|m)\.)?douyin\.com$/i.test(host) && !/^\/(?:share\/)?(?:video|note)(\/|$)/i.test(path)) {
      var mds = params.getAll('modal_id');
      if (mds.length === 1 && /^\d{10,25}$/.test(mds[0])) return 'https://www.douyin.com/video/' + mds[0];
    }
    return '';
  }
  if (/^(?:(?:www|m)\.)?(?:xiaohongshu|rednote)\.com$/i.test(host)) {
    return /^\/(?:explore|discovery\/item|user\/profile\/[0-9a-fA-F]{24})\/[0-9a-fA-F]{24}\/?$/.test(path) ? fullHref : '';
  }
  if (/^(?:(?:www|m|mobile)\.)?(?:x|twitter)\.com$/i.test(host)) {
    var xm = path.match(/^\/(?:i(?:\/web)?\/status|statuses|([A-Za-z0-9_]{1,15})\/status(?:es)?)\/([1-9]\d{0,19})(?:\/(video|photo)\/([^/]*))?\/?$/i);
    if (!xm || (xm[1] && VIDLEAF_X_SKIP_RE.test(xm[1])) || xm[3] === 'photo' || (xm[3] === 'video' && !/^[1-4]$/.test(xm[4] || ''))) return '';
    return 'https://x.com/i/status/' + xm[2] + (xm[3] === 'video' && xm[4] !== '1' ? '/video/' + xm[4] : '');
  }
  if (/^(?:(?:www|m)\.)?xiaoyuzhoufm\.com$/i.test(host)) {
    var xym = path.match(/^\/episode\/([0-9a-fA-F]{24})\/?$/);
    return xym ? 'https://www.xiaoyuzhoufm.com/episode/' + xym[1].toLowerCase() : '';
  }
  if (/^(?:(?:www|m|mobile)\.)?ximalaya\.com$/i.test(host)) {
    return resolveXimalayaTrack(path, params, 0);
  }
  if (host === 'podcasts.apple.com' || host === 'itunes.apple.com') {
    var apm = path.match(/^(?:\/([A-Za-z]{2}))?\/podcast\/(?:[^/?#\s<>\x22\x27\x60\[\](){}]+\/)?id([1-9]\d{4,14})\/?$/);
    var iv = params.getAll('i');
    return apm && iv.length === 1 && /^[1-9]\d{5,19}$/.test(iv[0]) ? 'https://podcasts.apple.com/' + (apm[1] || 'us').toLowerCase() + '/podcast/id' + apm[2] + '?i=' + iv[0] : '';
  }
  if (/^(?:(?:www|m)\.)?(?:toutiao|ixigua)\.com$/i.test(host)) {
    if (/toutiao\.com$/i.test(host)) {
      var ttv = path.match(/^\/video\/(\d{10,25})\/?$/);
      if (ttv) return 'https://www.toutiao.com/video/' + ttv[1] + '/';
      return /^\/is\/[A-Za-z0-9_-]{1,64}\/?$/.test(path) ? 'https://' + host + path : '';
    }
    var xgv = path.match(/^\/(?:video\/)?(\d{10,25})\/?$/);
    return xgv ? 'https://www.ixigua.com/' + xgv[1] : '';
  }
  if (/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)*(?:cctv\.com|cntv\.cn)$/i.test(host)) {
    if (/^\/(?:live|epg)(\/|$)/i.test(path)) return '';
    var cd = path.match(/^\/(\d{4}\/\d{2}\/\d{2}\/VIDE[A-Za-z0-9]{10,40}\.s?html)$/);
    if (cd) return 'https://' + host + '/' + cd[1];
    var cv1 = path.match(/^\/(?:v\/v1\/)?(VIDE[A-Za-z0-9]{10,40})\.s?html$/);
    if (cv1) return 'https://tv.cctv.com/v/v1/' + cv1[1] + '.html';
    var cgv = path.match(/^\/video\/[A-Za-z0-9_-]{1,32}\/([0-9a-fA-F]{32})\/?$/);
    if (cgv) return 'https://app.cctv.com/special/m/livevod/index.html?guid=' + cgv[1].toLowerCase();
    var gs = params.getAll('guid').map(function (v) { return v.trim(); }).filter(Boolean);
    var ps = params.getAll('pid').map(function (v) { return v.trim(); }).filter(Boolean);
    var gId = gs.length === 1 && /^[0-9a-fA-F]{32}$/.test(gs[0]) ? gs[0] : (ps.length === 1 && /^[0-9a-fA-F]{32}$/.test(ps[0]) ? ps[0] : '');
    if (gId) return 'https://app.cctv.com/special/m/livevod/index.html?guid=' + gId.toLowerCase();
    var ca = path.match(/^\/(\d{4}\/\d{2}\/\d{2}\/ARTI[A-Za-z0-9]{10,40}\.s?html)$/);
    return ca && /^[a-z0-9]{1,24}\.(?:cctv\.com|cntv\.cn)$/.test(host) ? 'https://' + host + '/' + ca[1] : '';
  }
  return '';
}


function trimGluedQueryTail(query) {
  if (!query || !VIDLEAF_TAIL_RE.test(query)) return query;
  var parts = query.split('&'), idx = parts.length - 1;
  while (idx > 0 && parts[idx].indexOf('=') < 0) idx--;
  var seg = parts[idx], m = VIDLEAF_TAIL_RE.exec(seg);
  if (m && !(m.index > 0 && seg.charAt(m.index - 1) === '=')) {
    return parts.slice(0, idx).concat([seg.slice(0, m.index)]).join('&');
  }
  for (var j = idx + 1; j < parts.length; j++) {
    var mj = VIDLEAF_TAIL_RE.exec(parts[j]);
    if (mj) return parts.slice(0, j).concat(mj.index > 0 ? [parts[j].slice(0, mj.index)] : []).join('&');
  }
  return query;
}

function trimGluedUrlTail(rawUrl) {
  var trailRe = /[.,;:!?]+$/;
  if (!rawUrl || !VIDLEAF_TAIL_RE.test(rawUrl)) return rawUrl.replace(trailRe, '');
  var ap = rawUrl.match(VIDLEAF_APPLE_PREFIX_RE);
  var safeStart = ap ? ap[0].length : 0;
  var hIdx = rawUrl.indexOf('#');
  if (hIdx >= 0) {
    var bh = rawUrl.slice(0, hIdx), frag = rawUrl.slice(hIdx + 1), bt = bh, trimmed = false;
    var qi = bh.indexOf('?');
    if (qi >= 0) {
      var rq = bh.slice(qi + 1), tq = trimGluedQueryTail(rq);
      if (tq !== rq) trimmed = true;
      tq = tq.replace(trailRe, '');
      bt = tq ? bh.slice(0, qi) + '?' + tq : bh.slice(0, qi);
    } else {
      var mb = VIDLEAF_TAIL_RE.exec(bh.slice(safeStart));
      if (mb) { trimmed = true; bt = bh.slice(0, safeStart + mb.index); }
    }
    if (trimmed && !/^(?:\/v\/|t=\d|vidleaf_ep=[0-9a-f]{16})/i.test(frag)) return bt.replace(trailRe, '');
    var mf = VIDLEAF_TAIL_RE.exec(frag);
    var tf = (mf ? frag.slice(0, mf.index) : frag).replace(trailRe, '');
    return tf ? bt + '#' + tf : bt.replace(trailRe, '');
  }
  var qIdx = rawUrl.indexOf('?');
  if (qIdx < 0) {
    var mp = VIDLEAF_TAIL_RE.exec(rawUrl.slice(safeStart));
    return (mp ? rawUrl.slice(0, safeStart + mp.index) : rawUrl).replace(trailRe, '');
  }
  var cleanQ = trimGluedQueryTail(rawUrl.slice(qIdx + 1)).replace(trailRe, '');
  return cleanQ ? rawUrl.slice(0, qIdx) + '?' + cleanQ : rawUrl.slice(0, qIdx).replace(trailRe, '');
}

function unwrapRedirectUrl(rawUrl) {
  try {
    var u = new URL(rawUrl);
    if ((u.protocol !== 'http:' && u.protocol !== 'https:') || u.username || u.password || u.port) return '';
    var h = (u.hostname || '').toLowerCase(), p = u.pathname || '/', keys = null;
    if (/^link\.(?:wtturl\.cn|zhihu\.com|juejin\.cn)$/.test(h) || h === 'c.pc.qq.com' || h === 'weixin110.qq.com') keys = ['target', 'url', 'pfurl', 'u'];
    else if (h === 'link.csdn.net') keys = ['target', 'url'];
    else if (h === 'link.jianshu.com') keys = ['t', 'target', 'url'];
    else if (/^(?:(?:www|m)\.)?weibo\.cn$/.test(h) && /^\/sinaurl\/?$/.test(p)) keys = ['u', 'url', 'target', 'pfurl'];
    else if (/^(?:www\.)?google\.com$/.test(h) && /^\/url\/?$/.test(p)) keys = ['q', 'url'];
    else if (/^(?:www\.)?youtube\.com$/.test(h) && /^\/redirect\/?$/.test(p)) keys = ['q'];
    else if (h === 'l.facebook.com' || h === 'lm.facebook.com') keys = ['u'];
    else if (h === 'out.reddit.com' || h === 'ref.gamer.com.tw') keys = ['url'];
    else if (h === 't.umblr.com') keys = ['z'];
    if (!keys) return '';
    var vals = [];
    for (var i = 0; i < keys.length; i++) {
      var got = u.searchParams.getAll(keys[i]);
      for (var j = 0; j < got.length; j++) if (got[j]) vals.push(got[j].trim());
    }
    if (vals.length !== 1 || !/^https?:\/\//i.test(vals[0])) return '';
    var inner = trimGluedUrlTail(vals[0]);
    if (parsePodcastRssUrl(inner)) return parsePodcastRssUrl(inner);
    var iu = new URL(inner);
    return resolvePageVideoUrl(iu) ? inner : '';
  } catch (_) {
    return '';
  }
}

function splitGluedHttpToken(rawTok) {
  var re = /https?:\/\//gi, cuts = [], m;
  while ((m = re.exec(rawTok)) !== null) {
    if (m.index > 0 && /[0-9A-Za-z/_-]/.test(rawTok.charAt(m.index - 1))) cuts.push(m.index);
  }
  if (!cuts.length) return [trimGluedUrlTail(rawTok)];
  var first = trimGluedUrlTail(rawTok.slice(0, cuts[0]));
  if (classifyHttpCandidate(first).rank === 2) {
    var pieces = [first];
    for (var i = 0; i < cuts.length; i++) {
      var seg = trimGluedUrlTail(rawTok.slice(cuts[i], i + 1 < cuts.length ? cuts[i + 1] : rawTok.length));
      if (seg) pieces.push(seg);
    }
    return pieces;
  }
  return [trimGluedUrlTail(rawTok)];
}

function scanHttpCandidates(str) {
  var out = [], m;
  VIDLEAF_HTTP_SCAN_RE.lastIndex = 0;
  while ((m = VIDLEAF_HTTP_SCAN_RE.exec(str)) !== null) {
    var tok = m[0];
    while (tok) {
      var qh = tok.search(/[?#]/);
      var gm = qh >= 0 ? VIDLEAF_GLUED_NEXT_HTTP_RE.exec(tok.slice(qh)) : null;
      if (gm) {
        var cut = qh + gm.index + gm[0].length;
        out = out.concat(splitGluedHttpToken(tok.slice(0, cut)));
        var rest = tok.slice(cut);
        VIDLEAF_HTTP_SCAN_RE.lastIndex = 0;
        var rm = VIDLEAF_HTTP_SCAN_RE.exec(rest);
        tok = rm ? rm[0] : '';
        VIDLEAF_HTTP_SCAN_RE.lastIndex = m.index + m[0].length;
      } else {
        out = out.concat(splitGluedHttpToken(tok));
        tok = '';
      }
    }
  }
  return out;
}

function classifyHttpCandidate(rawCand) {
  var cand = unwrapRedirectUrl(rawCand) || rawCand;
  var rss = parsePodcastRssUrl(cand);
  if (rss) return { url: rss, rank: 2 };
  try {
    var am = cand.match(/^https?:\/\/([^/?#]+)/i);
    if (!am || /[:@\\]/.test(am[1])) return { url: cand, rank: 0 };
    var u = new URL(cand);
    var h = (u.hostname || '').toLowerCase();
    var canon = canonicalDirectUrl(h, u.pathname || '/', u.searchParams);
    if (canon) return { url: canon, rank: 2 };
    if (resolvePageVideoUrl(u)) return { url: cand, rank: 2 };
    if (VIDLEAF_HOST_RE.test(h)) return { url: cand, rank: 1 };
  } catch (_) {}
  return { url: cand, rank: 0 };
}

function tryRepairClippedToken(tok) {
  var m = String(tok || '').match(VIDLEAF_CLIPPED_RE);
  if (!m) return tok;
  var cand = (m[1].toLowerCase() === 'ttp://' ? 'http://' : 'https://') + tok.slice(m[0].length);
  var cands = scanHttpCandidates(cand);
  return cands.length && classifyHttpCandidate(cands[0]).rank === 2 ? cand : tok;
}

function repairClippedTokens(text) {
  if (!text) return text;
  if (!/\s/.test(text)) return tryRepairClippedToken(text);
  var parts = text.split(/(\s+)/), changed = false;
  for (var i = 0; i < parts.length; i += 2) {
    var rep = tryRepairClippedToken(parts[i]);
    if (rep !== parts[i]) { parts[i] = rep; changed = true; }
  }
  return changed ? parts.join('') : text;
}

function repairPastedText(rawText) {
  var text = repairClippedTokens(rawText);
  text = text
    .replace(VIDLEAF_REPAIR_SCHEME_RE, function (_, pre, s1, s2) {
      return pre + (VIDLEAF_HTTP_ONLY_RE.test(s1 || s2 || '') ? 'http://' : 'https://');
    })
    .replace(VIDLEAF_REPAIR_SLASH_RE, '$1https://')
    .replace(VIDLEAF_REPAIR_GLUED_WWW_RE, function (_, pre, s) { return pre + s.toLowerCase() + '://'; })
    .replace(VIDLEAF_SPACED_EXP_HOST_RE, function (full, pre, sc, rh) {
      var col = rh.replace(/[ \t]+/g, '');
      return VIDLEAF_EXACT_HOST_RE.test(col) ? pre + sc + col : full;
    })
    .replace(VIDLEAF_REPAIR_WWW_RE, function (_, pre, sc) { return pre + (sc || '') + 'www.'; })
    .replace(VIDLEAF_REPAIR_SUB_RE, '$1$2.');
  return repairClippedTokens(text);
}

function cleanPastedInput(raw) {
  var orig = String(raw || '').trim();
  if (!orig) return '';
  var bgm = orig.match(/(?:bilibili|biliintl):\/\/bangumi\/season\/(ep[1-9]\d{0,19})\/?/i);
  if (bgm) return 'https://www.bilibili.com/bangumi/play/ep' + bgm[1].slice(2);
  var dm = orig.match(/(?:bilibili|biliintl):\/\/video\/(BV[0-9A-Za-z]{10}|av[1-9]\d{0,19}|[1-9]\d{0,19})(?:[/?#]([A-Za-z0-9\-._~:/?#@!$&*+,;=%]*))?/i);
  if (dm) {
    var low = dm[1].toLowerCase();
    var vid = low.indexOf('bv') === 0 ? 'BV' + dm[1].slice(2) : (low.indexOf('av') === 0 ? 'av' + dm[1].slice(2) : 'av' + dm[1]);
    var qs = dm[2] ? dm[2].replace(/[.,;:!?]+$/, '').split('#')[0].replace(/^[/?]+/, '') : '';
    var dq = new URLSearchParams(qs);
    var ep = parseBiliEp(dq.get('p'));
    if (!ep && dq.get('h5awaken') && typeof atob === 'function') {
      try {
        var aw = dq.get('h5awaken');
        if (aw.indexOf('%') >= 0) aw = decodeURIComponent(aw);
        var b64 = aw.trim().replace(/ /g, '+').replace(/-/g, '+').replace(/_/g, '/');
        var dec = atob(b64 + '==='.slice((b64.length + 3) % 4));
        var ou = dec.charAt(0) === '{' ? (JSON.parse(dec).open_app_url || '') : (new URLSearchParams(dec.replace(/^\?/, '')).get('open_app_url') || '');
        if (/^https?%3a/i.test(ou)) ou = decodeURIComponent(ou);
        if (ou) ep = parseBiliEp(new URL(ou).searchParams.get('p'));
      } catch (_) {}
    }
    return 'https://www.bilibili.com/video/' + vid + (ep ? '?p=' + ep : '');
  }
  var text = repairPastedText(orig);
  var cands = scanHttpCandidates(text);
  if (cands.length) {
    var best1 = '', first = '';
    for (var i = 0; i < cands.length; i++) {
      var info = classifyHttpCandidate(cands[i]);
      if (!first) first = info.url;
      if (info.rank === 2) return info.url;
      if (info.rank === 1 && !best1) best1 = info.url;
    }
    return best1 || first;
  }
  var bm = text.match(VIDLEAF_BARE_SCAN_RE);
  if (bm) {
    var bc = scanHttpCandidates('https://' + bm[1]);
    if (bc.length) {
      var bInfo = classifyHttpCandidate(bc[0]);
      if (bInfo.rank > 0) return bInfo.url;
    }
  }
  var bv = orig.match(/(?:^|[^A-Za-z0-9])(BV[0-9A-Za-z]{10})(?:(?:\/p=|[?&]p=)([1-9]\d{0,3}))?(?![A-Za-z0-9])/);
  if (bv) {
    var bvp = parseBiliEp(bv[2]);
    return 'https://www.bilibili.com/video/' + bv[1] + (bvp ? '?p=' + bvp : '');
  }
  var av = orig.match(/(?:^|[^A-Za-z0-9])av([1-9]\d{0,19})(?:(?:\/p=|[?&]p=)([1-9]\d{0,3}))?(?![A-Za-z0-9])/i);
  if (av) {
    var avp = parseBiliEp(av[2]);
    return 'https://www.bilibili.com/video/av' + av[1] + (avp ? '?p=' + avp : '');
  }
  return orig;
}


function openInVidleaf(win) {
  var ENDPOINT = 'https://vidleaf.app/open?url=';
  var selected = '';
  try {
    var sel = win && win.getSelection ? String(win.getSelection()).trim() : '';
    if (sel && /(?:bilibili|biliintl):\/\/(?:video|bangumi\/season)\/|(?:h?ttps?|tps):\/\/|(?:^|\s):\/\/\S/i.test(sel)) {
      var candSel = cleanPastedInput(sel);
      if (/^https?:\/\//i.test(candSel)) selected = candSel;
    }
  } catch (_) {}
  var targetUrl = selected || resolvePageVideoUrl(win.location);
  if (!targetUrl) {
    var input = win.prompt(VIDLEAF_PROMPT_MSG);
    targetUrl = cleanPastedInput(input);
    if (!targetUrl) return null;
  }
  var destination = ENDPOINT + encodeURIComponent(targetUrl);
  var popup = win.open(destination, '_blank', 'noopener,noreferrer');
  if (!popup) win.location.href = destination;
  return destination;
}

/**
 * Minified one-line Bookmarklet URL (ready to drag or paste as a browser bookmark URL):
 */
var BOOKMARKLET_URL = "javascript:(function(){var _H = /(^|\\.)(youtube\\.com|youtu\\.be|youtube-nocookie\\.com|bilibili\\.com|bilibili\\.tv|biliintl\\.com|b23\\.tv|bili\\.im|bili2233\\.cn|tiktok\\.com|vm\\.tiktok\\.com|vt\\.tiktok\\.com|vimeo\\.com|facebook\\.com|fb\\.watch|fb\\.com|douyin\\.com|iesdouyin\\.com|xiaohongshu\\.com|rednote\\.com|xhslink\\.com|xhslink\\.cn|x\\.com|twitter\\.com|t\\.co|xiaoyuzhoufm\\.com|ximalaya\\.com|xima\\.tv|podcasts\\.apple\\.com|itunes\\.apple\\.com|toutiao\\.com|ixigua\\.com|cctv\\.com|cntv\\.cn)$/i;var _S = /^(?:b23\\.tv|bili\\.im|bili2233\\.cn|vm\\.tiktok\\.com|vt\\.tiktok\\.com|fb\\.watch|v\\.douyin\\.com|t\\.co|v\\.ixigua\\.com|(?:www\\.)?(?:xhslink\\.(?:com|cn)|xima\\.tv))$/i;var _X = /^(i|home|explore|search|notifications|messages|settings|compose|hashtag|tos|privacy|intent|share|safety|login|logout|signup|account|admin|api|static)$/i;var _R = /^(sound|album|albums|zhubo|selfshare|channel|revision|m-revision|jt|mobile|mobile-playpage|v1|v2|v3|tracks|download|search|live|ting|my|discovery|explore)$/;var _T = /[\\u2018-\\u201d\\uff0c\\uff01\\uff1f\\uff1b\\uff1a\\uff08\\uff09\\uff3b\\uff3d\\uff5b\\uff5d\\uff5e\\u3001-\\u303f\\u2600-\\u27bf\\u3040-\\u30ff\\u3400-\\u9fff\\uac00-\\ud7af\\uf900-\\ufaff\\ud800-\\udfff]/;var _G = /[\\u2018-\\u201d\\uff0c\\uff01\\uff1f\\uff1b\\uff1a\\uff08\\uff09\\uff3b\\uff3d\\uff5b\\uff5d\\uff5e\\u3001-\\u303f\\u2600-\\u27bf\\u3040-\\u30ff\\u3400-\\u9fff\\uac00-\\ud7af\\uf900-\\ufaff\\ud800-\\udfff][^:/\\\\?=%&]*?(?=https?:\\/\\/)/i;var _A = /^https?:\\/\\/(?:podcasts|itunes)\\.apple\\.com(?:\\/[A-Za-z]{2})?\\/podcast\\/(?:[^/\\s<>\\x22\\x27\\x60\\[\\](){}?#]+\\/)?id[1-9]\\d{4,14}\\/?/i;var _C = /https?:\\/\\/(?:(?:podcasts|itunes)\\.apple\\.com(?:\\/[A-Za-z]{2})?\\/podcast\\/(?:[^/\\s<>\\x22\\x27\\x60\\[\\](){}?#]+\\/)?id[1-9]\\d{4,14}\\/?(?![0-9A-Za-z_/%-])(?:[?#][^\\s<>\\x22\\x27\\x60\\[\\](){}]*)?|(?:(?:www|m)\\.)?douyin\\.com\\/(?!(?:share\\/)?(?:video|note)(?:\\/|[?#]|$))[^\\s<>\\x22\\x27\\x60\\[\\](){}?#]*\\?(?:[^#\\s<>\\x22\\x27\\x60\\[\\](){}]*&)?modal_id=\\d{10,25}(?!\\d)[^#\\s<>\\x22\\x27\\x60\\[\\](){}]*(?:#[^\\s<>\\x22\\x27\\x60\\[\\](){}]*)?|[^\\s<>\\x22\\x27\\x60\\[\\](){}?#\\u2018-\\u201d\\uff0c\\uff01\\uff1f\\uff1b\\uff1a\\uff08\\uff09\\uff3b\\uff3d\\uff5b\\uff5d\\uff5e\\u3001-\\u303f\\u2600-\\u27bf\\u3040-\\u30ff\\u3400-\\u9fff\\uac00-\\ud7af\\uf900-\\ufaff\\ud800-\\udfff]*(?:[?#][^\\s<>\\x22\\x27\\x60\\[\\](){}]*)?)/gi;var _WM = '(?:(?:bilibili|youtube|douyin|xiaohongshu|rednote|facebook|fb|vimeo|tiktok|xiaoyuzhoufm|ximalaya|toutiao|ixigua|x|twitter)\\\\.com)';var _WC = '(?:(?:bilibili|youtube|filmot|douyin|xiaohongshu|rednote|facebook|fb|vimeo|tiktok|xiaoyuzhoufm|ximalaya|toutiao|ixigua|x|twitter)\\\\.com|youtube-nocookie\\\\.com|bilibili\\\\.tv|biliintl\\\\.com|iesdouyin\\\\.com|xhslink\\\\.(?:com|cn)|xima\\\\.tv)';var _RH = '(?:link\\\\.(?:wtturl\\\\.cn|zhihu\\\\.com|csdn\\\\.net|juejin\\\\.cn|jianshu\\\\.com)|c\\\\.pc\\\\.qq\\\\.com|weixin110\\\\.qq\\\\.com|(?:(?:www|m)\\\\.)?weibo\\\\.cn|(?:www\\\\.)?google\\\\.com|lm?\\\\.facebook\\\\.com|out\\\\.reddit\\\\.com|t\\\\.umblr\\\\.com|ref\\\\.gamer\\\\.com\\\\.tw)';var _BH = '(?:(?:(?:www|m)\\\\.)?(?:bilibili|youtube|xiaoyuzhoufm|toutiao|ixigua)\\\\.com|music\\\\.youtube\\\\.com|(?:(?:www|m|mobile)\\\\.)?ximalaya\\\\.com|(?:www\\\\.)?xima\\\\.tv|(?:www\\\\.)?(?:youtube-nocookie|filmot)\\\\.com|(?:podcasts|itunes)\\\\.apple\\\\.com|v\\\\.ixigua\\\\.com|youtu\\\\.be|b23\\\\.tv|bili\\\\.im|bili2233\\\\.cn|(?:www\\\\.)?(?:bilibili\\\\.tv|biliintl\\\\.com)|(?:(?:v|www|m|jingxuan)\\\\.)?douyin\\\\.com|(?:(?:www|m)\\\\.)?iesdouyin\\\\.com|(?:(?:www|m)\\\\.)?(?:xiaohongshu|rednote)\\\\.com|(?:www\\\\.)?xhslink\\\\.(?:com|cn)|(?:(?:www|m|web|mbasic)\\\\.)?(?:facebook|fb)\\\\.com|fb\\\\.watch|(?:(?:www|m|player)\\\\.)?vimeo\\\\.com|(?:(?:www|m|vm|vt)\\\\.)?tiktok\\\\.com|(?:(?:www|m|mobile)\\\\.)?(?:x|twitter)\\\\.com|t\\\\.co|(?:[a-z0-9](?:[a-z0-9-]{0,22}[a-z0-9])?\\\\.)*(?:cctv\\\\.com|cntv\\\\.cn))';var _SW = 'w(?:[ \\\\t]*w){0,3}';var _S3 = 'w(?:[ \\\\t]*w){2}';var _RP = '(?:(?:' + _SW + '[ \\\\t]*\\\\.(?:[ \\\\t]+|/|\\\\.)?|' + _S3 + '(?:[ \\\\t]+|/)?|\\\\.)' + _WC + '|m[ \\\\t]*\\\\.(?:[ \\\\t]+|/)?' + _WM + '|mobile[ \\\\t]*\\\\.[ \\\\t]*(?:x|twitter|ximalaya)\\\\.com|player[ \\\\t]*\\\\.[ \\\\t]*vimeo\\\\.com|(?:vm|vt)[ \\\\t]*\\\\.[ \\\\t]*tiktok\\\\.com|(?:podcasts|itunes)[ \\\\t]*\\\\.[ \\\\t]*apple\\\\.com|v[ \\\\t]*\\\\.[ \\\\t]*(?:douyin|ixigua)\\\\.com|music[ \\\\t]*\\\\.[ \\\\t]*youtube\\\\.com|jingxuan[ \\\\t]*\\\\.[ \\\\t]*douyin\\\\.com|(?:web|mbasic)[ \\\\t]*\\\\.[ \\\\t]*(?:facebook|fb)\\\\.com|' + _BH + ')';var _EH = new RegExp('^(?:(?:w{1,4}\\\\.)?' + _WC + '|m\\\\.' + _WM + '|(?:web|mbasic)\\\\.(?:facebook|fb)\\\\.com|mobile\\\\.(?:x|twitter|ximalaya)\\\\.com|player\\\\.vimeo\\\\.com|(?:vm|vt)\\\\.tiktok\\\\.com|(?:podcasts|itunes)\\\\.apple\\\\.com|v\\\\.(?:douyin|ixigua)\\\\.com|jingxuan\\\\.douyin\\\\.com|music\\\\.youtube\\\\.com|youtu\\\\.be|b23\\\\.tv|bili\\\\.im|bili2233\\\\.cn|fb\\\\.watch|t\\\\.co|(?:(?:www|tv|app|v|m|news|sports|english)\\\\.)?(?:cctv\\\\.com|cntv\\\\.cn)|' + _RH + ')$', 'i');var _RS = new RegExp('(^|[^A-Za-z0-9@:/\\\\\\\\?=#%.-])(?:(https|ttps|tps|htps|htts|hhttps|hhtps|htpps|httpps|httpss|httsp|http|ttp|htp|hhttp|hhtp|htpp|httpp)(?:[ \\\\t]*[:\\\\uff1a][ \\\\t]*[/\\\\uff0f]{1,3}(?:[ \\\\t]+[/\\\\uff0f]{2})?[ \\\\t]*|[ \\\\t]*[/\\\\uff0f]{2,3}[ \\\\t]*|[:\\\\uff1a][ \\\\t]*)|(ps|s|tp|p)(?:[:\\\\uff1a][ \\\\t]*[/\\\\uff0f]{1,3}[ \\\\t]*|[/\\\\uff0f]{2}[ \\\\t]*)|[:\\\\uff1a][ \\\\t]*[/\\\\uff0f]{1,3}[ \\\\t]*)(?=(?:' + _RP + '|' + _RH + ')(?:[/?#]|$))', 'gi');var _RL = new RegExp('(^|[^A-Za-z0-9@:/\\\\\\\\?=#%.\\\\uff1a\\\\uff0f-])[/\\\\uff0f]{1,2}(?=' + _RP + '(?:[/?#]|$))', 'gi');var _RG = new RegExp('(^|[^A-Za-z0-9@:/\\\\\\\\?=#%.-])(https?)(?=' + _S3 + '[ \\\\t]*\\\\.' + _WC + '(?:[/?#]|$))', 'gi');var _SE = /(^|[^A-Za-z0-9@:/\\\\?=#%.-])(https?:\\/\\/|\\/\\/)([A-Za-z0-9.-]+(?:[ \\t]+[A-Za-z0-9.-]+){1,4})(?=[/?#])/gi;var _RW = new RegExp('(^|[^A-Za-z0-9@:/\\\\\\\\?=#%.-])(https?:\\\\/\\\\/|\\\\/\\\\/)?(?:' + _SW + '[ \\\\t]*\\\\.(?:[ \\\\t]+|/|\\\\.)?|' + _S3 + '(?:[ \\\\t]+|/)?|\\\\.)(?=' + _WC + '(?:[/?#]|$))', 'gi');var _RB = new RegExp('(^|[^A-Za-z0-9@:/\\\\\\\\?=#%.-])((?:https?:\\\\/\\\\/|\\\\/\\\\/)?(?:m(?=[ \\\\t]*\\\\.(?:[ \\\\t]+|/)?' + _WM + '(?:[/?#]|$))|mobile(?=[ \\\\t]*\\\\.[ \\\\t]*(?:x|twitter|ximalaya)\\\\.com(?:[/?#]|$))|player(?=[ \\\\t]*\\\\.[ \\\\t]*vimeo\\\\.com(?:[/?#]|$))|(?:vm|vt)(?=[ \\\\t]*\\\\.[ \\\\t]*tiktok\\\\.com(?:[/?#]|$))|(?:podcasts|itunes)(?=[ \\\\t]*\\\\.[ \\\\t]*apple\\\\.com(?:[/?#]|$))|v(?=[ \\\\t]*\\\\.[ \\\\t]*(?:douyin|ixigua)\\\\.com(?:[/?#]|$))|music(?=[ \\\\t]*\\\\.[ \\\\t]*youtube\\\\.com(?:[/?#]|$))|jingxuan(?=[ \\\\t]*\\\\.[ \\\\t]*douyin\\\\.com(?:[/?#]|$))|(?:web|mbasic)(?=[ \\\\t]*\\\\.[ \\\\t]*(?:facebook|fb)\\\\.com(?:[/?#]|$))))[ \\\\t]*\\\\.(?:[ \\\\t]+|/)?', 'gi');var _BS = new RegExp('(?:^|[^A-Za-z0-9@:/\\\\\\\\?=#%.-])(?:\\\\/\\\\/)?((?:' + _BH + '|(?:feeds|rss|feed)\\\\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\\\\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+)\\\\/[^\\\\s]*)', 'i');var _HO = /^(?:http|ttp|tp|p|htp|hhttp|hhtp|htpp|httpp)$/i;var _CL = /^(:\\/\\/|ttps:\\/\\/|tps:\\/\\/|ttp:\\/\\/)(?=[A-Za-z0-9])/i;var _P = 'Open in Vidleaf \\u2014 paste a YouTube, Bilibili, TikTok, Vimeo, Facebook, X, Douyin, Xiaohongshu, Xiaoyuzhou, Ximalaya, Apple Podcasts, Podcast RSS, Toutiao/Xigua, or CCTV URL or share text:';function _pe(p) {if (!p || !/^[1-9]\\d{0,3}$/.test(p)) return '';var n = Number(p);return n >= 2 && n <= 1000 ? String(n) : '';}function _rx(path, params, depth) {var sm = path.match(/^\\/(?:selfshare\\/|gatekeeper\\/podcast-share\\/|[1-9]\\d{0,19}\\/)?sound\\/([1-9]\\d{0,19})\\/?$/);if (sm) return 'https://www.ximalaya.com/sound/' + sm[1];var cm = path.match(/^\\/([a-z][a-z0-9_-]{1,31})\\/([1-9]\\d{0,19})\\/([1-9]\\d{0,19})\\/?$/);if (cm && !_R.test(cm[1])) return 'https://www.ximalaya.com/sound/' + cm[3];if (!depth && /^\\/jt\\/[A-Za-z0-9_-]{1,32}\\/?$/.test(path) && params) {var jts = params.getAll('jt').map(function (v) { return v.trim(); }).filter(Boolean);if (jts.length === 1 && jts[0].length <= 2048 && !/[\\s\\x00-\\x1f\\x7f]/.test(jts[0])) {try {var am = jts[0].match(/^https?:\\/\\/([^/?#]+)/i);var iu = am && !/[:@\\\\]/.test(am[1]) ? new URL(jts[0]) : null;if (iu && (iu.protocol === 'http:' || iu.protocol === 'https:') && !iu.username && !iu.password && /^(?:(?:www|m|mobile)\\.)?ximalaya\\.com$/i.test(iu.hostname)) {return _rx(iu.pathname || '/', iu.searchParams, 1);}} catch (_) {}}}return '';}function _pr(raw) {if (!raw || raw.length > 2048 || /[\\s\\x00-\\x1f\\x7f]/.test(raw)) return '';var u;try { u = new URL(raw); } catch (_) { return ''; }if ((u.protocol !== 'http:' && u.protocol !== 'https:') || u.username || u.password || u.port) return '';var h = (u.hostname || '').toLowerCase();if (!h || h === 'localhost' || /\\.(?:localhost|local|internal|arpa)$/.test(h) || !/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/.test(h) || /^\\d+$/.test(h.split('.').pop())) return '';var path = u.pathname || '/';var isXmRss = (h === 'ximalaya.com' || h === 'www.ximalaya.com') && /^\\/album\\/\\d+\\.xml$/i.test(path);if (!isXmRss && (_H.test(h) || /(^|\\.)(vidleaf\\.app|downsub\\.com|savesubs\\.com|filmot\\.com|pan\\.quark\\.cn|pan\\.baidu\\.com|alipan\\.com|aliyundrive\\.com|drive\\.google\\.com|idriveshare\\.com|1drv\\.ms|onedrive\\.live\\.com|dropbox\\.com|mega\\.nz|123pan\\.com|weiyun\\.com|115\\.com|lanzou[a-z0-9]*\\.com)$/i.test(h))) return '';if (!path || path === '/' || path.indexOf('://') >= 0 || (u.search || '').indexOf('://') >= 0 || /(?:^|\\/)sitemap[^/]*\\.xml$|\\/(?:robots\\.txt|opensearch\\.xml|manifest\\.xml|browserconfig\\.xml|crossdomain\\.xml)$/i.test(path)) return '';var ok = isXmRss || (/^(?:feeds|rss|feed)\\./.test(h) && path.length > 1) || (/^(?:www\\.)?anchor\\.fm$/.test(h) && /^\\/s\\/[^/]+\\/podcast\\/rss\\/?$/i.test(path)) || (/^(?:www\\.)?omnycontent\\.com$/.test(h) && /^\\/d\\/playlist\\/.+/i.test(path)) || (/^(?:www\\.)?audioboom\\.com$/.test(h) && /^\\/channels\\/.+/i.test(path)) || (h === 'api.substack.com' && /^\\/feed\\/podcast(?:\\/.*)?$/i.test(path)) || (/^(?:www\\.)?pinecast\\.com$/.test(h) && /^\\/feed\\/.+/i.test(path)) || (/^(?:www\\.)?spreaker\\.com$/.test(h) && /^\\/show\\/[^/]+\\/episodes\\/feed\\/?$/i.test(path)) || (h === 'podcasts.files.bbci.co.uk' && path.length > 1) || /\\.(?:rss|xml)$/i.test(path) || /^\\/(?:.*\\/)?(?:feed\\/podcast|podcast\\/feed|podcast\\/rss|episodes\\/feed|rss|feed)\\/?$/i.test(path);if (!ok) return '';var base = u.protocol + '//' + h + path + (u.search || '');if (base.length + 28 > 2048) return '';var frag = (u.hash || '').replace(/^#/, '');if (frag) {var em = frag.match(/^vidleaf_ep=([0-9a-fA-F]{16})$/);if (em) return base + '#vidleaf_ep=' + em[1].toLowerCase();if (/^vidleaf_ep=/i.test(frag)) return '';}return base;}function _cd(host, path, params) {if (/^(?:(?:www|m|mobile)\\.)?ximalaya\\.com$/i.test(host)) return _rx(path, params, 0);if (host === 'jingxuan.douyin.com') {var jx = path.match(/^\\/m\\/video\\/(\\d{10,25})\\/?$/);return jx ? 'https://www.douyin.com/video/' + jx[1] : '';}if (/^(?:www\\.)?iesdouyin\\.com$/i.test(host)) {var xg = path.match(/^\\/xg\\/video\\/([1-9]\\d{9,24})\\/?$/);if (xg) return 'https://www.douyin.com/video/' + xg[1];}if (/^(?:www\\.)?filmot\\.com$/i.test(host)) {if (/(?:^|\\/)(?:\\.\\.|%2e%2e)(?:\\/|$)/i.test(path)) return '';var fm = path.match(/^\\/(?:video|sidebyside)\\/([A-Za-z0-9_-]{11})(?:\\/[^\\\\]*)?$/);return fm && !/^BV1[0-9A-Za-z]{8}$/.test(fm[1]) ? 'https://www.youtube.com/watch?v=' + fm[1] : '';}if (/^(?:(?:www|m)\\.)?youtube\\.com$/i.test(host) && !params.has('v')) {var ybm = path.match(/^\\/([A-Za-z0-9_-]{11})\\/?$/);if (ybm && /[A-Z0-9_-]/.test(ybm[1]) && !/^BV1[0-9A-Za-z]{8}$/.test(ybm[1])) {return 'https://www.youtube.com/watch?v=' + ybm[1];}}return '';}function _rv(loc) {var host = ((loc && loc.hostname) || '').toLowerCase();if (!_H.test(host) && !/^(?:www\\.)?filmot\\.com$/i.test(host)) return '';var path = (loc && loc.pathname) || '/';var search = (loc && loc.search) || '';var fullHref = (loc && loc.href) || ('https://' + host + path + search);if (_S.test(host)) return path.replace(/^\\/+|\\/+$/g, '') ? fullHref : '';var params = new URLSearchParams(search);var canon = _cd(host, path, params);if (canon) return canon;if (host === 'jingxuan.douyin.com' || /^(?:www\\.)?filmot\\.com$/i.test(host) || /^(?:(?:www|m|mobile)\\.)?ximalaya\\.com$/i.test(host)) return '';var t = params.get('t');var tParam = t && /^[0-9hms.]+$/i.test(t) ? t : '';if (/(^|\\.)(youtube\\.com|youtube-nocookie\\.com)$/i.test(host)) {var v = params.get('v');if ((path === '/watch' || path === '/watch/') && v && /^[A-Za-z0-9_-]{11}$/.test(v) && !/^BV1[0-9A-Za-z]{8}$/.test(v)) {return 'https://www.youtube.com/watch?v=' + v + (tParam ? '&t=' + encodeURIComponent(tParam) : '');}return /^\\/(shorts|live|embed|v|e)\\/[A-Za-z0-9_-]{11}\\/?$/.test(path) ? 'https://www.youtube.com' + path.replace(/\\/$/, '') : '';}if (host === 'youtu.be') {var yid = path.replace(/^\\/+|\\/+$/g, '');return /^[A-Za-z0-9_-]{11}$/.test(yid) && !/^BV1[0-9A-Za-z]{8}$/.test(yid) ? 'https://youtu.be/' + yid + (tParam ? '?t=' + encodeURIComponent(tParam) : '') : '';}if (/(^|\\.)bilibili\\.com$/i.test(host)) {var bg = path.match(/^\\/(?:[A-Za-z]{2,3}(?:-[A-Za-z0-9]{2,8}){0,2}\\/)?((?:bangumi\\/play\\/(?:ep|ss)|cheese\\/play\\/ep)[1-9]\\d{0,19})\\/?$/i);if (bg) return 'https://www.bilibili.com/' + bg[1].toLowerCase();var bvm = path.match(/^\\/(?:[A-Za-z]{2,3}(?:-[A-Za-z0-9]{2,8}){0,2}\\/)?(?:video\\/)?(BV[0-9A-Za-z]{10}|av[1-9]\\d{0,19})(?:\\/p=([1-9]\\d{0,3}))?\\/?$/i);var rawBid = bvm ? bvm[1] : (/^\\/(?:[A-Za-z]{2,3}(?:-[A-Za-z0-9]{2,8}){0,2}\\/)?(?:list\\/watchlater|(?:festival|list|medialist|blackboard)\\/)/i.test(path) && /^BV[0-9A-Za-z]{10}$/.test(params.get('bvid') || '') ? params.get('bvid') : '');if (!rawBid) return '';var bvid = rawBid.slice(0, 2).toLowerCase() === 'bv' ? 'BV' + rawBid.slice(2) : 'av' + rawBid.slice(2);var pathP = bvm && bvm[2] ? bvm[2] : '', queryP = params.get('p') || '';if (pathP && queryP && pathP !== queryP) return '';var pRaw = pathP || queryP, ep = _pe(pRaw);if (pRaw && pRaw !== '1' && !ep) return '';var qParts = [];if (ep) qParts.push('p=' + ep);if (tParam) qParts.push('t=' + encodeURIComponent(tParam));return 'https://www.bilibili.com/video/' + bvid + (qParts.length ? '?' + qParts.join('&') : '');}if (/(^|\\.)(bilibili\\.tv|biliintl\\.com)$/i.test(host)) {var intl = path.match(/^(?:\\/[A-Za-z]{2,3}(?:-[A-Za-z0-9]{2,8}){0,2})?\\/video\\/([1-9]\\d{0,19})\\/?$/);return intl ? 'https://www.bilibili.tv/en/video/' + intl[1] : '';}if (/(^|\\.)tiktok\\.com$/i.test(host)) {if (/^\\/(?:@(?:[A-Za-z0-9._-]{1,64})?\\/)?photo\\/[1-9]\\d{0,24}\\/?$/.test(path) || /^\\/(?:@[A-Za-z0-9._-]{1,64}\\/live|share\\/live\\/[1-9]\\d{0,24}|live|music)(\\/|$)/.test(path)) return '';if (/^\\/(?:@(?:[A-Za-z0-9._-]{1,64})?\\/video\\/[1-9]\\d{0,24}|share\\/video\\/[1-9]\\d{0,24}|(?:embed(?:\\/v2)?|player\\/v1)\\/[1-9]\\d{0,24}|t\\/[A-Za-z0-9_-]{1,64})\\/?$/.test(path)) return 'https://www.tiktok.com' + path.replace(/\\/$/, '');return host === 'm.tiktok.com' && /^\\/v\\/[1-9]\\d{0,24}(?:\\.html)?\\/?$/.test(path) ? 'https://m.tiktok.com' + path.replace(/\\/$/, '') : '';}if (/^(?:(?:www|m|player)\\.)?vimeo\\.com$/i.test(host)) {if (params.has('h') || /^\\/(?:(?:video|videos|manage\\/videos)\\/)?[1-9]\\d{0,19}\\/[0-9a-fA-F]{6,64}\\/?$/.test(path) || /^\\/(review|ondemand|event)(\\/|$)/.test(path)) return '';var vm = host === 'player.vimeo.com' ? path.match(/^\\/video\\/([1-9]\\d{0,19})\\/?$/) : path.match(/^\\/(?:(?:video|videos|manage\\/videos)\\/|channels\\/[A-Za-z0-9._-]{1,120}\\/|groups\\/[A-Za-z0-9._-]{1,120}\\/videos\\/|(?:album|showcase)\\/[1-9]\\d{0,19}\\/video\\/)?([1-9]\\d{0,19})\\/?$/);return vm ? 'https://vimeo.com/' + vm[1] : '';}if (/^(?:(?:www|m|web|mbasic)\\.)?(?:facebook|fb)\\.com$/i.test(host)) {if (path === '/watch' || path === '/watch/' || path === '/video.php') {var fvs = params.getAll('v');return fvs.length === 1 && /^[1-9]\\d{0,19}$/.test(fvs[0]) ? 'https://www.facebook.com/watch/?v=' + fvs[0] : '';}if (path === '/story.php') {var sf = params.getAll('story_fbid'), fid = params.getAll('id');return sf.length === 1 && fid.length === 1 && /^[1-9]\\d{0,19}$/.test(sf[0]) && /^[1-9]\\d{0,19}$/.test(fid[0]) ? 'https://www.facebook.com/story.php?story_fbid=' + sf[0] + '&id=' + fid[0] : '';}var fbm = path.match(/^\\/(?:reels?|videos|(?:[A-Za-z0-9._~-]|%[0-9A-Fa-f]{2}){1,160}\\/videos(?:\\/(?:[A-Za-z0-9._~-]|%[0-9A-Fa-f]{2}){1,160})?)\\/([1-9]\\d{0,19})\\/?$/);if (fbm) return 'https://www.facebook.com/watch/?v=' + fbm[1];return /^\\/share\\/[vr]\\/[A-Za-z0-9_-]{1,64}\\/?$/.test(path) ? 'https://www.facebook.com' + path : '';}if (/^(?:(?:www|m)\\.)?(?:douyin|iesdouyin)\\.com$/i.test(host)) {var dy = path.match(/^\\/(?:share\\/)?video\\/(\\d{10,25})\\/?$/);if (dy) return 'https://www.douyin.com/video/' + dy[1];if (/^(?:(?:www|m)\\.)?douyin\\.com$/i.test(host) && !/^\\/(?:share\\/)?(?:video|note)(\\/|$)/i.test(path)) {var mds = params.getAll('modal_id');if (mds.length === 1 && /^\\d{10,25}$/.test(mds[0])) return 'https://www.douyin.com/video/' + mds[0];}return '';}if (/^(?:(?:www|m)\\.)?(?:xiaohongshu|rednote)\\.com$/i.test(host)) {return /^\\/(?:explore|discovery\\/item|user\\/profile\\/[0-9a-fA-F]{24})\\/[0-9a-fA-F]{24}\\/?$/.test(path) ? fullHref : '';}if (/^(?:(?:www|m|mobile)\\.)?(?:x|twitter)\\.com$/i.test(host)) {var xm = path.match(/^\\/(?:i(?:\\/web)?\\/status|statuses|([A-Za-z0-9_]{1,15})\\/status(?:es)?)\\/([1-9]\\d{0,19})(?:\\/(video|photo)\\/([^/]*))?\\/?$/i);if (!xm || (xm[1] && _X.test(xm[1])) || xm[3] === 'photo' || (xm[3] === 'video' && !/^[1-4]$/.test(xm[4] || ''))) return '';return 'https://x.com/i/status/' + xm[2] + (xm[3] === 'video' && xm[4] !== '1' ? '/video/' + xm[4] : '');}if (/^(?:(?:www|m)\\.)?xiaoyuzhoufm\\.com$/i.test(host)) {var xym = path.match(/^\\/episode\\/([0-9a-fA-F]{24})\\/?$/);return xym ? 'https://www.xiaoyuzhoufm.com/episode/' + xym[1].toLowerCase() : '';}if (/^(?:(?:www|m|mobile)\\.)?ximalaya\\.com$/i.test(host)) {return _rx(path, params, 0);}if (host === 'podcasts.apple.com' || host === 'itunes.apple.com') {var apm = path.match(/^(?:\\/([A-Za-z]{2}))?\\/podcast\\/(?:[^/?#\\s<>\\x22\\x27\\x60\\[\\](){}]+\\/)?id([1-9]\\d{4,14})\\/?$/);var iv = params.getAll('i');return apm && iv.length === 1 && /^[1-9]\\d{5,19}$/.test(iv[0]) ? 'https://podcasts.apple.com/' + (apm[1] || 'us').toLowerCase() + '/podcast/id' + apm[2] + '?i=' + iv[0] : '';}if (/^(?:(?:www|m)\\.)?(?:toutiao|ixigua)\\.com$/i.test(host)) {if (/toutiao\\.com$/i.test(host)) {var ttv = path.match(/^\\/video\\/(\\d{10,25})\\/?$/);if (ttv) return 'https://www.toutiao.com/video/' + ttv[1] + '/';return /^\\/is\\/[A-Za-z0-9_-]{1,64}\\/?$/.test(path) ? 'https://' + host + path : '';}var xgv = path.match(/^\\/(?:video\\/)?(\\d{10,25})\\/?$/);return xgv ? 'https://www.ixigua.com/' + xgv[1] : '';}if (/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\\.)*(?:cctv\\.com|cntv\\.cn)$/i.test(host)) {if (/^\\/(?:live|epg)(\\/|$)/i.test(path)) return '';var cd = path.match(/^\\/(\\d{4}\\/\\d{2}\\/\\d{2}\\/VIDE[A-Za-z0-9]{10,40}\\.s?html)$/);if (cd) return 'https://' + host + '/' + cd[1];var cv1 = path.match(/^\\/(?:v\\/v1\\/)?(VIDE[A-Za-z0-9]{10,40})\\.s?html$/);if (cv1) return 'https://tv.cctv.com/v/v1/' + cv1[1] + '.html';var cgv = path.match(/^\\/video\\/[A-Za-z0-9_-]{1,32}\\/([0-9a-fA-F]{32})\\/?$/);if (cgv) return 'https://app.cctv.com/special/m/livevod/index.html?guid=' + cgv[1].toLowerCase();var gs = params.getAll('guid').map(function (v) { return v.trim(); }).filter(Boolean);var ps = params.getAll('pid').map(function (v) { return v.trim(); }).filter(Boolean);var gId = gs.length === 1 && /^[0-9a-fA-F]{32}$/.test(gs[0]) ? gs[0] : (ps.length === 1 && /^[0-9a-fA-F]{32}$/.test(ps[0]) ? ps[0] : '');if (gId) return 'https://app.cctv.com/special/m/livevod/index.html?guid=' + gId.toLowerCase();var ca = path.match(/^\\/(\\d{4}\\/\\d{2}\\/\\d{2}\\/ARTI[A-Za-z0-9]{10,40}\\.s?html)$/);return ca && /^[a-z0-9]{1,24}\\.(?:cctv\\.com|cntv\\.cn)$/.test(host) ? 'https://' + host + '/' + ca[1] : '';}return '';}function _tq(query) {if (!query || !_T.test(query)) return query;var parts = query.split('&'), idx = parts.length - 1;while (idx > 0 && parts[idx].indexOf('=') < 0) idx--;var seg = parts[idx], m = _T.exec(seg);if (m && !(m.index > 0 && seg.charAt(m.index - 1) === '=')) {return parts.slice(0, idx).concat([seg.slice(0, m.index)]).join('&');}for (var j = idx + 1; j < parts.length; j++) {var mj = _T.exec(parts[j]);if (mj) return parts.slice(0, j).concat(mj.index > 0 ? [parts[j].slice(0, mj.index)] : []).join('&');}return query;}function _tu(rawUrl) {var trailRe = /[.,;:!?]+$/;if (!rawUrl || !_T.test(rawUrl)) return rawUrl.replace(trailRe, '');var ap = rawUrl.match(_A);var safeStart = ap ? ap[0].length : 0;var hIdx = rawUrl.indexOf('#');if (hIdx >= 0) {var bh = rawUrl.slice(0, hIdx), frag = rawUrl.slice(hIdx + 1), bt = bh, trimmed = false;var qi = bh.indexOf('?');if (qi >= 0) {var rq = bh.slice(qi + 1), tq = _tq(rq);if (tq !== rq) trimmed = true;tq = tq.replace(trailRe, '');bt = tq ? bh.slice(0, qi) + '?' + tq : bh.slice(0, qi);} else {var mb = _T.exec(bh.slice(safeStart));if (mb) { trimmed = true; bt = bh.slice(0, safeStart + mb.index); }}if (trimmed && !/^(?:\\/v\\/|t=\\d|vidleaf_ep=[0-9a-f]{16})/i.test(frag)) return bt.replace(trailRe, '');var mf = _T.exec(frag);var tf = (mf ? frag.slice(0, mf.index) : frag).replace(trailRe, '');return tf ? bt + '#' + tf : bt.replace(trailRe, '');}var qIdx = rawUrl.indexOf('?');if (qIdx < 0) {var mp = _T.exec(rawUrl.slice(safeStart));return (mp ? rawUrl.slice(0, safeStart + mp.index) : rawUrl).replace(trailRe, '');}var cleanQ = _tq(rawUrl.slice(qIdx + 1)).replace(trailRe, '');return cleanQ ? rawUrl.slice(0, qIdx) + '?' + cleanQ : rawUrl.slice(0, qIdx).replace(trailRe, '');}function _ur(rawUrl) {try {var u = new URL(rawUrl);if ((u.protocol !== 'http:' && u.protocol !== 'https:') || u.username || u.password || u.port) return '';var h = (u.hostname || '').toLowerCase(), p = u.pathname || '/', keys = null;if (/^link\\.(?:wtturl\\.cn|zhihu\\.com|juejin\\.cn)$/.test(h) || h === 'c.pc.qq.com' || h === 'weixin110.qq.com') keys = ['target', 'url', 'pfurl', 'u'];else if (h === 'link.csdn.net') keys = ['target', 'url'];else if (h === 'link.jianshu.com') keys = ['t', 'target', 'url'];else if (/^(?:(?:www|m)\\.)?weibo\\.cn$/.test(h) && /^\\/sinaurl\\/?$/.test(p)) keys = ['u', 'url', 'target', 'pfurl'];else if (/^(?:www\\.)?google\\.com$/.test(h) && /^\\/url\\/?$/.test(p)) keys = ['q', 'url'];else if (/^(?:www\\.)?youtube\\.com$/.test(h) && /^\\/redirect\\/?$/.test(p)) keys = ['q'];else if (h === 'l.facebook.com' || h === 'lm.facebook.com') keys = ['u'];else if (h === 'out.reddit.com' || h === 'ref.gamer.com.tw') keys = ['url'];else if (h === 't.umblr.com') keys = ['z'];if (!keys) return '';var vals = [];for (var i = 0; i < keys.length; i++) {var got = u.searchParams.getAll(keys[i]);for (var j = 0; j < got.length; j++) if (got[j]) vals.push(got[j].trim());}if (vals.length !== 1 || !/^https?:\\/\\//i.test(vals[0])) return '';var inner = _tu(vals[0]);if (_pr(inner)) return _pr(inner);var iu = new URL(inner);return _rv(iu) ? inner : '';} catch (_) {return '';}}function _sg(rawTok) {var re = /https?:\\/\\//gi, cuts = [], m;while ((m = re.exec(rawTok)) !== null) {if (m.index > 0 && /[0-9A-Za-z/_-]/.test(rawTok.charAt(m.index - 1))) cuts.push(m.index);}if (!cuts.length) return [_tu(rawTok)];var first = _tu(rawTok.slice(0, cuts[0]));if (_ch(first).rank === 2) {var pieces = [first];for (var i = 0; i < cuts.length; i++) {var seg = _tu(rawTok.slice(cuts[i], i + 1 < cuts.length ? cuts[i + 1] : rawTok.length));if (seg) pieces.push(seg);}return pieces;}return [_tu(rawTok)];}function _sc(str) {var out = [], m;_C.lastIndex = 0;while ((m = _C.exec(str)) !== null) {var tok = m[0];while (tok) {var qh = tok.search(/[?#]/);var gm = qh >= 0 ? _G.exec(tok.slice(qh)) : null;if (gm) {var cut = qh + gm.index + gm[0].length;out = out.concat(_sg(tok.slice(0, cut)));var rest = tok.slice(cut);_C.lastIndex = 0;var rm = _C.exec(rest);tok = rm ? rm[0] : '';_C.lastIndex = m.index + m[0].length;} else {out = out.concat(_sg(tok));tok = '';}}}return out;}function _ch(rawCand) {var cand = _ur(rawCand) || rawCand;var rss = _pr(cand);if (rss) return { url: rss, rank: 2 };try {var am = cand.match(/^https?:\\/\\/([^/?#]+)/i);if (!am || /[:@\\\\]/.test(am[1])) return { url: cand, rank: 0 };var u = new URL(cand);var h = (u.hostname || '').toLowerCase();var canon = _cd(h, u.pathname || '/', u.searchParams);if (canon) return { url: canon, rank: 2 };if (_rv(u)) return { url: cand, rank: 2 };if (_H.test(h)) return { url: cand, rank: 1 };} catch (_) {}return { url: cand, rank: 0 };}function _tc(tok) {var m = String(tok || '').match(_CL);if (!m) return tok;var cand = (m[1].toLowerCase() === 'ttp://' ? 'http://' : 'https://') + tok.slice(m[0].length);var cands = _sc(cand);return cands.length && _ch(cands[0]).rank === 2 ? cand : tok;}function _rc(text) {if (!text) return text;if (!/\\s/.test(text)) return _tc(text);var parts = text.split(/(\\s+)/), changed = false;for (var i = 0; i < parts.length; i += 2) {var rep = _tc(parts[i]);if (rep !== parts[i]) { parts[i] = rep; changed = true; }}return changed ? parts.join('') : text;}function _rt(rawText) {var text = _rc(rawText);text = text.replace(_RS, function (_, pre, s1, s2) {return pre + (_HO.test(s1 || s2 || '') ? 'http://' : 'https://');}).replace(_RL, '$1https://').replace(_RG, function (_, pre, s) { return pre + s.toLowerCase() + '://'; }).replace(_SE, function (full, pre, sc, rh) {var col = rh.replace(/[ \\t]+/g, '');return _EH.test(col) ? pre + sc + col : full;}).replace(_RW, function (_, pre, sc) { return pre + (sc || '') + 'www.'; }).replace(_RB, '$1$2.');return _rc(text);}function _cp(raw) {var orig = String(raw || '').trim();if (!orig) return '';var bgm = orig.match(/(?:bilibili|biliintl):\\/\\/bangumi\\/season\\/(ep[1-9]\\d{0,19})\\/?/i);if (bgm) return 'https://www.bilibili.com/bangumi/play/ep' + bgm[1].slice(2);var dm = orig.match(/(?:bilibili|biliintl):\\/\\/video\\/(BV[0-9A-Za-z]{10}|av[1-9]\\d{0,19}|[1-9]\\d{0,19})(?:[/?#]([A-Za-z0-9\\-._~:/?#@!$&*+,;=%]*))?/i);if (dm) {var low = dm[1].toLowerCase();var vid = low.indexOf('bv') === 0 ? 'BV' + dm[1].slice(2) : (low.indexOf('av') === 0 ? 'av' + dm[1].slice(2) : 'av' + dm[1]);var qs = dm[2] ? dm[2].replace(/[.,;:!?]+$/, '').split('#')[0].replace(/^[/?]+/, '') : '';var dq = new URLSearchParams(qs);var ep = _pe(dq.get('p'));if (!ep && dq.get('h5awaken') && typeof atob === 'function') {try {var aw = dq.get('h5awaken');if (aw.indexOf('%') >= 0) aw = decodeURIComponent(aw);var b64 = aw.trim().replace(/ /g, '+').replace(/-/g, '+').replace(/_/g, '/');var dec = atob(b64 + '==='.slice((b64.length + 3) % 4));var ou = dec.charAt(0) === '{' ? (JSON.parse(dec).open_app_url || '') : (new URLSearchParams(dec.replace(/^\\?/, '')).get('open_app_url') || '');if (/^https?%3a/i.test(ou)) ou = decodeURIComponent(ou);if (ou) ep = _pe(new URL(ou).searchParams.get('p'));} catch (_) {}}return 'https://www.bilibili.com/video/' + vid + (ep ? '?p=' + ep : '');}var text = _rt(orig);var cands = _sc(text);if (cands.length) {var best1 = '', first = '';for (var i = 0; i < cands.length; i++) {var info = _ch(cands[i]);if (!first) first = info.url;if (info.rank === 2) return info.url;if (info.rank === 1 && !best1) best1 = info.url;}return best1 || first;}var bm = text.match(_BS);if (bm) {var bc = _sc('https://' + bm[1]);if (bc.length) {var bInfo = _ch(bc[0]);if (bInfo.rank > 0) return bInfo.url;}}var bv = orig.match(/(?:^|[^A-Za-z0-9])(BV[0-9A-Za-z]{10})(?:(?:\\/p=|[?&]p=)([1-9]\\d{0,3}))?(?![A-Za-z0-9])/);if (bv) {var bvp = _pe(bv[2]);return 'https://www.bilibili.com/video/' + bv[1] + (bvp ? '?p=' + bvp : '');}var av = orig.match(/(?:^|[^A-Za-z0-9])av([1-9]\\d{0,19})(?:(?:\\/p=|[?&]p=)([1-9]\\d{0,3}))?(?![A-Za-z0-9])/i);if (av) {var avp = _pe(av[2]);return 'https://www.bilibili.com/video/av' + av[1] + (avp ? '?p=' + avp : '');}return orig;}function _ov(win) {var ENDPOINT = 'https://vidleaf.app/open?url=';var selected = '';try {var sel = win && win.getSelection ? String(win.getSelection()).trim() : '';if (sel && /(?:bilibili|biliintl):\\/\\/(?:video|bangumi\\/season)\\/|(?:h?ttps?|tps):\\/\\/|(?:^|\\s):\\/\\/\\S/i.test(sel)) {var candSel = _cp(sel);if (/^https?:\\/\\//i.test(candSel)) selected = candSel;}} catch (_) {}var targetUrl = selected || _rv(win.location);if (!targetUrl) {var input = win.prompt(_P);targetUrl = _cp(input);if (!targetUrl) return null;}var destination = ENDPOINT + encodeURIComponent(targetUrl);var popup = win.open(destination, '_blank', 'noopener,noreferrer');if (!popup) win.location.href = destination;return destination;}_ov(window);})();";

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    openInVidleaf: openInVidleaf,
    cleanPastedInput: cleanPastedInput,
    resolvePageVideoUrl: resolvePageVideoUrl,
    parsePodcastRssUrl: parsePodcastRssUrl,
    BOOKMARKLET_URL: BOOKMARKLET_URL
  };
}
