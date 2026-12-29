/**
 * Vidleaf Quick-Open Bookmarklet v1.8.0 (Readable Source + Minified Bookmark URL)
 * Homepage: https://vidleaf.app/
 * YouTube Transcript Tool (EN): https://vidleaf.app/en/youtube-transcript
 * Podcast Transcript Hub (EN): https://vidleaf.app/en/podcast-transcript
 * YouTube Transcript Tool (ES): https://vidleaf.app/es/youtube-transcript
 * YouTube Transcript Tool (ZH): https://vidleaf.app/zh/youtube-transcript
 * Repository: https://github.com/blackmirror69/vidleaf-open
 * License: MIT
 *
 * Supported platforms (14 total + Filmot/Bilibili wrappers + dual-domain self-link unwrapping):
 * - YouTube (youtube.com /watch, /shorts/, /live/, /embed/, /v/, /e/, bare /<11-char ID>, music.youtube.com, youtube-nocookie.com, youtu.be, filmot.com /video/<id> & /sidebyside/<id>; preserves ?t=, ?start=, and #t=)
 * - Bilibili (bilibili.com /video/BV1...|av... + ?p= & ?t=/start=/#t=, /bangumi/play/ep|ss, /cheese/play/ep, ?bvid=BV1... lists, downsub/savesubs/bilibilivideosdownloader wrappers, bilibili:// & biliintl:// deep links + h5awaken, bilibili.tv, biliintl.com, b23.tv, bili.im, bili2233.cn; excludes t.bilibili.com & /opus|/dynamic text posts without ?bvid=BV1...)
 * - TikTok (tiktok.com /@user/video/<id>, /share/video/<id>, /embed/<id>, /t/<token>, m.tiktok.com/v/<id>, vm.tiktok.com, vt.tiktok.com; excludes /photo/, /live, /music, and filters /tiktoklite & /download app-promo links)
 * - Vimeo (public single videos on vimeo.com/<id>, /channels/.../<id>, /groups/.../videos/<id>, /album|showcase/.../video/<id>, player.vimeo.com/video/<id>)
 * - Facebook (facebook.com & fb.com /watch/?v=, /video.php?v=, /story.php, /reel|reels/<id>, /videos/<id>, /<page>/videos/<id>, /share/v|r/<token>, fb.watch)
 * - X / Twitter (x.com & twitter.com /<user>/status/<id>, /i/status/<id>, fullscreen /status/<id>/mediaViewer, /video/1..4, t.co)
 * - Douyin (douyin.com & iesdouyin.com /video/<id>, /share/video/<id>, jingxuan.douyin.com/m/video/<id>, iesdouyin.com/xg/video/<id>, non-ASCII search/feed ?modal_id=<10-25 digits>, v.douyin.com)
 * - Xiaohongshu / RedNote (xiaohongshu.com & rednote.com optional locale + /explore/<24hex>, /discovery/item/<24hex>, /user/profile/<24hex>/<24hex>, r.rednote.com/o/<id>, xhslink.com, xhslink.cn)
 * - Xiaoyuzhou (xiaoyuzhoufm.com/episode/<24hex>; skips /podcast/<24hex> show pages)
 * - Ximalaya (ximalaya.com single tracks /sound/<id>, /selfshare/sound/<id>, /gatekeeper/podcast-share/sound/<id>, /m-revision/(common|page)/track(/v1..3)?/<id>, /mobile-playpage/track/<id>, mobile trackId= shares & /<category>/<album>/<id> canonicalized to /sound/<id>, xima.tv short links, and /album/<id>.xml RSS in pasted input)
 * - Apple Podcasts (podcasts.apple.com & itunes.apple.com /podcast/<slug>/id<show>?i=<episode>, preserving CJK slugs in pasted input; skips show pages without ?i=)
 * - Public Podcast RSS (pasted/selected https?:// feeds.*, rss.*, feed.*, .rss/.xml, /feed/podcast, /podcast/rss, and #vidleaf_ep=<16hex> links)
 * - Toutiao / Xigua Video (toutiao.com/video/<10-25 digits>/, m.toutiao.com/is/<token>, ixigua.com/(video/)?<10-25 digits>, v.ixigua.com/<token>; excludes /article/, /w/, /trending/)
 * - CCTV / CNTV (cctv.com, cctv.cn & cntv.cn dated VIDE/ARTI pages, /v/v1/VIDE*.html, /video/<ch>/<32hex>, ?guid=<32hex> / ?pid=<32hex>; excludes /live and /epg)
 */
var VIDLEAF_HOST_RE = /(^|\.)(youtube\.com|youtu\.be|youtube-nocookie\.com|bilibili\.com|bilibili\.tv|biliintl\.com|b23\.tv|bili\.im|bili2233\.cn|tiktok\.com|vm\.tiktok\.com|vt\.tiktok\.com|vimeo\.com|facebook\.com|fb\.watch|fb\.com|douyin\.com|iesdouyin\.com|xiaohongshu\.com|rednote\.com|xhslink\.com|xhslink\.cn|x\.com|twitter\.com|t\.co|xiaoyuzhoufm\.com|ximalaya\.com|xima\.tv|podcasts\.apple\.com|itunes\.apple\.com|toutiao\.com|ixigua\.com|cctv\.(?:com|cn)|cntv\.cn)$/i;
var VIDLEAF_SHORT_HOST_RE = /^(?:b23\.tv|bili\.im|bili2233\.cn|vm\.tiktok\.com|vt\.tiktok\.com|fb\.watch|v\.douyin\.com|t\.co|v\.ixigua\.com|r\.rednote\.com|(?:www\.)?(?:xhslink\.(?:com|cn)|xima\.tv))$/i;
var VIDLEAF_SELF_HOST_RE = /^(?:(?:www|m)\.)?(?:vidleaf\.app|getvidleaf\.com)$/i;
var VIDLEAF_X_SKIP_RE = /^(i|home|explore|search|notifications|messages|settings|compose|hashtag|tos|privacy|intent|share|safety|login|logout|signup|account|admin|api|static)$/i;
var VIDLEAF_XM_RESERVED_RE = /^(sound|album|albums|zhubo|selfshare|gatekeeper|channel|revision|m-revision|page|common|jt|mobile|mobile-playpage|v1|v2|v3|tracks|download|search|live|ting|my|discovery|explore)$/i;
var VIDLEAF_BILI_DYN_RE = /^\/(?:[A-Za-z]{2,3}(?:-[A-Za-z0-9]{2,8}){0,2}\/)?(?:opus|dynamic|v\/opus|h5\/dynamic(?:\/detail)?)(?:\/\d+)?(?:\/|$)/i;
var VIDLEAF_SHORT_WS_TAIL_RE = /^((?:https?:\/\/|\/\/)?(?:(?:(?:vt|vm)\.tiktok\.com|v\.douyin\.com|fb\.watch|(?:www\.)?xima\.tv|v\.ixigua\.com)\/[A-Za-z0-9_-]{1,64}|(?:b23\.tv|bili2233\.cn|bili\.im)\/[A-Za-z0-9]{1,64}|t\.co\/[A-Za-z0-9]{1,32}|(?:www\.)?xhslink\.(?:com|cn)\/(?:[A-Za-z]\/)?[A-Za-z0-9]{1,64}|(?:(?:www\.)?r\.rednote\.com|www\.rednote\.com)\/o\/[A-Za-z0-9]{1,64}))\/?(?:%20|%c2%a0|%e3%80%80|%09|%0a|%0d|\u00a0|\u3000)([\s\S]*)$/i;
var VIDLEAF_TAIL_RE = /[\u2018-\u201d\uff0c\uff01\uff1f\uff1b\uff1a\uff08\uff09\uff3b\uff3d\uff5b\uff5d\uff5e\u3001-\u303f\u2600-\u27bf\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af\uf900-\ufaff\ud800-\udfff]/;
var VIDLEAF_GLUED_NEXT_HTTP_RE = /[\u2018-\u201d\uff0c\uff01\uff1f\uff1b\uff1a\uff08\uff09\uff3b\uff3d\uff5b\uff5d\uff5e\u3001-\u303f\u2600-\u27bf\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af\uf900-\ufaff\ud800-\udfff][^:/\\?=%&]*?(?=https?:\/\/)/i;
var VIDLEAF_APPLE_PREFIX_RE = /^https?:\/\/(?:podcasts|itunes)\.apple\.com(?:\/[A-Za-z]{2})?\/podcast\/(?:[^/\s<>\x22\x27\x60\[\](){}?#]+\/)?id[1-9]\d{4,14}\/?/i;
var VIDLEAF_HTTP_SCAN_RE = /https?:\/\/(?:(?:podcasts|itunes)\.apple\.com(?:\/[A-Za-z]{2})?\/podcast\/(?:[^/\s<>\x22\x27\x60\[\](){}?#]+\/)?id[1-9]\d{4,14}\/?(?![0-9A-Za-z_/%-])(?:[?#][^\s<>\x22\x27\x60\[\](){}]*)?|(?:(?:www|m)\.)?(?:douyin\.com|vidleaf\.app|getvidleaf\.com)\/(?!(?:[a-z]{2}(?:-[A-Za-z]{2,4})?\/)?(?:share\/)?(?:video|note)(?:\/|[?#]|$))[^\s<>\x22\x27\x60\[\](){}?#]*\?(?:[^#\s<>\x22\x27\x60\[\](){}]*&)?modal_id=\d{10,25}(?!\d)[^#\s<>\x22\x27\x60\[\](){}]*(?:#[^\s<>\x22\x27\x60\[\](){}]*)?|[^\s<>\x22\x27\x60\[\](){}?#\u2018-\u201d\uff0c\uff01\uff1f\uff1b\uff1a\uff08\uff09\uff3b\uff3d\uff5b\uff5d\uff5e\u3001-\u303f\u2600-\u27bf\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af\uf900-\ufaff\ud800-\udfff]*(?:[?#][^\s<>\x22\x27\x60\[\](){}]*)?)/gi;
var VIDLEAF_WWW_M = '(?:(?:bilibili|youtube|douyin|xiaohongshu|rednote|facebook|fb|vimeo|tiktok|xiaoyuzhoufm|ximalaya|toutiao|ixigua|x|twitter)\\.com|vidleaf\\.app|getvidleaf\\.com)';
var VIDLEAF_WWW_CAP = '(?:(?:bilibili|youtube|filmot|downsub|savesubs|bilibilivideosdownloader|douyin|xiaohongshu|rednote|facebook|fb|vimeo|tiktok|xiaoyuzhoufm|ximalaya|toutiao|ixigua|x|twitter)\\.com|vidleaf\\.app|getvidleaf\\.com|youtube-nocookie\\.com|bilibili\\.tv|biliintl\\.com|iesdouyin\\.com|xhslink\\.(?:com|cn)|r\\.rednote\\.com|xima\\.tv)';
var VIDLEAF_REDIR_HOSTS = '(?:security\\.feishu\\.cn|link\\.(?:wtturl\\.cn|zhihu\\.com|csdn\\.net|juejin\\.cn|jianshu\\.com)|c\\.pc\\.qq\\.com|weixin110\\.qq\\.com|(?:(?:www|m)\\.)?weibo\\.cn|(?:www\\.)?google\\.com|lm?\\.facebook\\.com|out\\.reddit\\.com|t\\.umblr\\.com|ref\\.gamer\\.com\\.tw)';
var VIDLEAF_BARE_HOSTS = '(?:(?:(?:www|m)\\.)?(?:bilibili|youtube|xiaoyuzhoufm|toutiao|ixigua)\\.com|(?:(?:www|m)\\.)?(?:vidleaf\\.app|getvidleaf\\.com)|music\\.youtube\\.com|(?:(?:www|m|mobile)\\.)?ximalaya\\.com|(?:www\\.)?xima\\.tv|(?:www\\.)?(?:youtube-nocookie|filmot|downsub|savesubs|bilibilivideosdownloader)\\.com|(?:podcasts|itunes)\\.apple\\.com|v\\.ixigua\\.com|youtu\\.be|b23\\.tv|bili\\.im|bili2233\\.cn|(?:www\\.)?(?:bilibili\\.tv|biliintl\\.com)|(?:(?:v|www|m|jingxuan)\\.)?douyin\\.com|(?:(?:www|m)\\.)?iesdouyin\\.com|(?:(?:www|m)\\.)?(?:xiaohongshu|rednote)\\.com|(?:www\\.)?(?:xhslink\\.(?:com|cn)|r\\.rednote\\.com)|(?:(?:www|m|web|mbasic)\\.)?(?:facebook|fb)\\.com|fb\\.watch|(?:(?:www|m|player)\\.)?vimeo\\.com|(?:(?:www|m|vm|vt)\\.)?tiktok\\.com|(?:(?:www|m|mobile)\\.)?(?:x|twitter)\\.com|t\\.co|(?:[a-z0-9](?:[a-z0-9-]{0,22}[a-z0-9])?\\.)*(?:cctv\\.(?:com|cn)|cntv\\.cn))';
var VIDLEAF_SPACED_WWW = 'w(?:[ \\t]*w){0,3}';
var VIDLEAF_SPACED_3W = 'w(?:[ \\t]*w){2}';
var VIDLEAF_REPAIR_PRE = '(?:(?:' + VIDLEAF_SPACED_WWW + '[ \\t]*\\.(?:[ \\t]+|/|\\.)?|' + VIDLEAF_SPACED_3W + '(?:[ \\t]+|/)?|\\.)' + VIDLEAF_WWW_CAP + '|m[ \\t]*\\.(?:[ \\t]+|/)?' + VIDLEAF_WWW_M + '|mobile[ \\t]*\\.[ \\t]*(?:x|twitter|ximalaya)\\.com|player[ \\t]*\\.[ \\t]*vimeo\\.com|(?:vm|vt)[ \\t]*\\.[ \\t]*tiktok\\.com|(?:podcasts|itunes)[ \\t]*\\.[ \\t]*apple\\.com|v[ \\t]*\\.[ \\t]*(?:douyin|ixigua)\\.com|music[ \\t]*\\.[ \\t]*youtube\\.com|jingxuan[ \\t]*\\.[ \\t]*douyin\\.com|(?:web|mbasic)[ \\t]*\\.[ \\t]*(?:facebook|fb)\\.com|' + VIDLEAF_BARE_HOSTS + ')';
var VIDLEAF_EXACT_HOST_RE = new RegExp('^(?:(?:w{1,4}\\.)?' + VIDLEAF_WWW_CAP + '|m\\.' + VIDLEAF_WWW_M + '|(?:web|mbasic)\\.(?:facebook|fb)\\.com|mobile\\.(?:x|twitter|ximalaya)\\.com|player\\.vimeo\\.com|(?:vm|vt)\\.tiktok\\.com|(?:podcasts|itunes)\\.apple\\.com|v\\.(?:douyin|ixigua)\\.com|jingxuan\\.douyin\\.com|music\\.youtube\\.com|youtu\\.be|b23\\.tv|bili\\.im|bili2233\\.cn|fb\\.watch|t\\.co|(?:(?:www|tv|app|v|m|news|sports|english)\\.)?(?:cctv\\.(?:com|cn)|cntv\\.cn)|' + VIDLEAF_REDIR_HOSTS + ')$', 'i');
var VIDLEAF_REPAIR_SCHEME_RE = new RegExp('(^|[^A-Za-z0-9@:/\\\\?=#%.-])(?:(https|ttps|tps|htps|htts|hhttps|hhtps|htpps|httpps|httpss|httsp|http|ttp|htp|hhttp|hhtp|htpp|httpp)(?:[ \\t]*[:\\uff1a][ \\t]*[/\\uff0f]{1,3}(?:[ \\t]+[/\\uff0f]{2})?[ \\t]*|[ \\t]*[/\\uff0f]{2,3}[ \\t]*|[:\\uff1a][ \\t]*)|(ps|s|tp|p)(?:[:\\uff1a][ \\t]*[/\\uff0f]{1,3}[ \\t]*|[/\\uff0f]{2}[ \\t]*)|[:\\uff1a][ \\t]*[/\\uff0f]{1,3}[ \\t]*)(?=(?:' + VIDLEAF_REPAIR_PRE + '|' + VIDLEAF_REDIR_HOSTS + ')(?:[/?#]|$))', 'gi');
var VIDLEAF_REPAIR_SLASH_RE = new RegExp('(^|[^A-Za-z0-9@:/\\\\?=#%.\\uff1a\\uff0f-])[/\\uff0f]{1,2}(?=' + VIDLEAF_REPAIR_PRE + '(?:[/?#]|$))', 'gi');
var VIDLEAF_REPAIR_GLUED_WWW_RE = new RegExp('(^|[^A-Za-z0-9@:/\\\\?=#%.-])(https?)(?=' + VIDLEAF_SPACED_3W + '[ \\t]*\\.' + VIDLEAF_WWW_CAP + '(?:[/?#]|$))', 'gi');
var VIDLEAF_SPACED_EXP_HOST_RE = /(^|[^A-Za-z0-9@:/\\?=#%.-])(https?:\/\/|\/\/)([A-Za-z0-9.-]+(?:[ \t]+[A-Za-z0-9.-]+){1,4})(?=[/?#])/gi;
var VIDLEAF_REPAIR_WWW_RE = new RegExp('(^|[^A-Za-z0-9@:/\\\\?=#%.-])(https?:\\/\\/|\\/\\/)?(?:' + VIDLEAF_SPACED_WWW + '[ \\t]*\\.(?:[ \\t]+|/|\\.)?|' + VIDLEAF_SPACED_3W + '(?:[ \\t]+|/)?|\\.)(?=' + VIDLEAF_WWW_CAP + '(?:[/?#]|$))', 'gi');
var VIDLEAF_REPAIR_SUB_RE = new RegExp('(^|[^A-Za-z0-9@:/\\\\?=#%.-])((?:https?:\\/\\/|\\/\\/)?(?:m(?=[ \\t]*\\.(?:[ \\t]+|/)?' + VIDLEAF_WWW_M + '(?:[/?#]|$))|mobile(?=[ \\t]*\\.[ \\t]*(?:x|twitter|ximalaya)\\.com(?:[/?#]|$))|player(?=[ \\t]*\\.[ \\t]*vimeo\\.com(?:[/?#]|$))|(?:vm|vt)(?=[ \\t]*\\.[ \\t]*tiktok\\.com(?:[/?#]|$))|(?:podcasts|itunes)(?=[ \\t]*\\.[ \\t]*apple\\.com(?:[/?#]|$))|v(?=[ \\t]*\\.[ \\t]*(?:douyin|ixigua)\\.com(?:[/?#]|$))|music(?=[ \\t]*\\.[ \\t]*youtube\\.com(?:[/?#]|$))|jingxuan(?=[ \\t]*\\.[ \\t]*douyin\\.com(?:[/?#]|$))|(?:web|mbasic)(?=[ \\t]*\\.[ \\t]*(?:facebook|fb)\\.com(?:[/?#]|$))))[ \\t]*\\.(?:[ \\t]+|/)?', 'gi');
var VIDLEAF_BARE_SCAN_RE = new RegExp('(?:^|[^A-Za-z0-9@:/\\\\?=#%.-])(?:\\/\\/)?((?:' + VIDLEAF_BARE_HOSTS + '|' + VIDLEAF_REDIR_HOSTS + '|(?:feeds|rss|feed)\\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+)[/?#][^\\s]*)', 'i');
var VIDLEAF_HTTP_ONLY_RE = /^(?:http|ttp|tp|p|htp|hhttp|hhtp|htpp|httpp)$/i;
var VIDLEAF_CLIPPED_RE = /^(:\/\/|ttps:\/\/|tps:\/\/|ttp:\/\/)(?=[A-Za-z0-9])/i;
var VIDLEAF_PROMPT_MSG = 'Open in Vidleaf \u2014 paste a YouTube, Bilibili, TikTok, Vimeo, Facebook, X, Douyin, Xiaohongshu, Xiaoyuzhou, Ximalaya, Apple Podcasts, Podcast RSS, Toutiao/Xigua, or CCTV URL or share text:';

function parseBiliEp(p) {
  if (!p || !/^[1-9]\d{0,3}$/.test(p)) return '';
  var n = Number(p);
  return n >= 2 && n <= 1000 ? String(n) : '';
}

function parseValidTimeToken(raw, secondsOnly) {
  var s = String(raw || '').trim();
  if (!s) return '';
  if (/^\d{1,7}(?:\.\d+)?$/.test(s)) return Number(s) <= 604800 ? s : '';
  if (secondsOnly) return '';
  var m = s.match(/^(?:(\d{1,4})h)?(?:(\d{1,6})m)?(?:(\d{1,7})(?:\.\d+)?s)?$/i);
  if (!m || (!m[1] && !m[2] && !m[3])) return '';
  return Number(m[1] || 0) * 3600 + Number(m[2] || 0) * 60 + Number(m[3] || 0) <= 604800 ? s : '';
}

function extractTimeParam(params, hash) {
  if (params.has('t')) {
    var ts = params.getAll('t');
    return ts.length === 1 ? parseValidTimeToken(ts[0], false) : '';
  }
  var ss = params.getAll('start');
  var st = ss.length === 1 ? parseValidTimeToken(ss[0], true) : '';
  if (st) return st;
  var hm = String(hash || '').match(/^#?t=([^&#]+)$/i);
  return hm ? parseValidTimeToken(hm[1], false) : '';
}

function hasValidBvidParam(params) {
  var bs = params ? params.getAll('bvid') : [];
  return bs.length === 1 && /^BV1[0-9A-Za-z]{9}$/.test(bs[0]);
}

function isBiliDynamicPost(host, path, params) {
  if (host === 't.bilibili.com') return !hasValidBvidParam(params);
  return /(^|\.)bilibili\.com$/i.test(host) && VIDLEAF_BILI_DYN_RE.test(path) && !hasValidBvidParam(params);
}

function isTikTokPromoUrl(rawUrl) {
  try {
    var am = String(rawUrl || '').match(/^https?:\/\/([^/?#]+)/i);
    if (!am || /[:@\\]/.test(am[1])) return false;
    var u = new URL(rawUrl);
    return /^(?:(?:www|m)\.)?tiktok\.com$/i.test(u.hostname) && /^\/(?:tiktoklite|download)\/?$/i.test(u.pathname || '/');
  } catch (_) {
    return false;
  }
}

function resolveXimalayaTrack(path, params, depth) {
  var sm = path.match(/^\/(?:(?:selfshare\/|gatekeeper\/podcast-share\/|[1-9]\d{0,19}\/)?sound|m-revision\/(?:common|page)\/track(?:\/v[123])?)\/([1-9]\d{0,19})\/?$/);
  if (sm) return 'https://www.ximalaya.com/sound/' + sm[1];
  var mp = path.match(/^\/mobile-playpage\/track\/([1-9]\d{0,19})(?:\/[^?#\\]*)?$/);
  if (mp && !/(?:^|\/)\.\.(?:\/|$)/.test(path) && !/[\s\x00-\x1f\x7f]/.test(path)) {
    return 'https://www.ximalaya.com/sound/' + mp[1];
  }
  if (/^\/(?:mobile\/v1\/track\/share\/content|m-revision\/(?:common|page)\/track(?:\/v[123])?|revision\/track)\/?$/.test(path)) {
    var tids = params ? params.getAll('trackId').map(function (v) { return v.trim(); }) : [];
    return tids.length === 1 && /^[1-9]\d{0,19}$/.test(tids[0]) ? 'https://www.ximalaya.com/sound/' + tids[0] : '';
  }
  var cm = path.match(/^\/((?=[A-Za-z0-9_-]*[A-Za-z])[A-Za-z0-9_-]{2,32})\/([1-9]\d{0,19})\/([1-9]\d{0,19})\/?$/);
  if (cm && !VIDLEAF_XM_RESERVED_RE.test(cm[1])) return 'https://www.ximalaya.com/sound/' + cm[3];
  if (!depth && /^\/jt\/[A-Za-z0-9_-]{1,32}\/?$/.test(path) && params) {
    var jts = params.getAll('jt').map(function (v) { return v.trim(); }).filter(Boolean);
    if (jts.length === 1 && jts[0].length <= 2048 && !/[\s\x00-\x1f\x7f]/.test(jts[0])) {
      try {
        var am = jts[0].match(/^https?:\/\/([^/?#]+)([^?#]*)/i);
        var iu = am && !/[:@\\]/.test(am[1]) ? new URL(jts[0]) : null;
        if (iu && (iu.protocol === 'http:' || iu.protocol === 'https:') && !iu.username && !iu.password && /^(?:(?:www|m|mobile)\.)?ximalaya\.com$/i.test(iu.hostname)) {
          return resolveXimalayaTrack(am[2] || iu.pathname || '/', iu.searchParams, 1);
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
  if (!isXmRss && (VIDLEAF_HOST_RE.test(h) || /(^|\.)(vidleaf\.app|getvidleaf\.com|downsub\.com|savesubs\.com|bilibilivideosdownloader\.com|filmot\.com|pan\.quark\.cn|pan\.baidu\.com|alipan\.com|aliyundrive\.com|drive\.google\.com|idriveshare\.com|1drv\.ms|onedrive\.live\.com|dropbox\.com|mega\.nz|123pan\.com|weiyun\.com|115\.com|lanzou[a-z0-9]*\.com)$/i.test(h))) return '';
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

function unwrapBiliWrapperUrl(host, path, params) {
  if (!/^(?:www\.)?(?:downsub|savesubs|bilibilivideosdownloader)\.com$/i.test(host)) return '';
  if (!params.has('url')) {
    var wm = path.match(/^\/(?:video\/)?(BV1[0-9A-Za-z]{9})\/?$/);
    if (!wm || params.getAll('p').length > 1) return '';
    var rp = (params.get('p') || '1').trim();
    if (!/^[+-]?\d+$/.test(rp)) return '';
    var pn = Number(rp);
    return pn >= 1 && pn <= 1000 ? 'https://www.bilibili.com/video/' + wm[1] + (pn >= 2 ? '?p=' + pn : '') : '';
  }
  var uvs = params.getAll('url');
  if (uvs.length !== 1) return '';
  var val = (uvs[0] || '').trim();
  if (/^(?:https?|javascript|data|vbscript)%3a/i.test(val)) {
    try { val = decodeURIComponent(val).trim(); } catch (_) { return ''; }
  }
  if (!val || val.length > 2048 || /[\s\x00-\x1f\x7f]/.test(val) || /^(?:javascript|data|vbscript):/i.test(val)) return '';
  if (/^BV1[0-9A-Za-z]{9}$/.test(val)) {
    if (params.getAll('p').length > 1) return '';
    var rp2 = (params.get('p') || '1').trim();
    if (!/^[+-]?\d+$/.test(rp2)) return '';
    var pn2 = Number(rp2);
    return pn2 >= 1 && pn2 <= 1000 ? 'https://www.bilibili.com/video/' + val + (pn2 >= 2 ? '?p=' + pn2 : '') : '';
  }
  if (/^https?:\/\//i.test(val)) {
    try {
      var am = val.match(/^https?:\/\/([^/?#]+)/i);
      if (!am || /[:@\\]/.test(am[1])) return '';
      var iu = new URL(val);
      if (iu.username || iu.password || iu.port || !/^(?:(?:www|m)\.)?bilibili\.com$/i.test(iu.hostname)) return '';
      var res = resolvePageVideoUrl(iu);
      var bm = res.match(/^https:\/\/www\.bilibili\.com\/video\/(BV1[0-9A-Za-z]{9})(?:\?(.*))?$/);
      if (!bm) return '';
      var ip = (new URLSearchParams(bm[2] || '')).get('p');
      return 'https://www.bilibili.com/video/' + bm[1] + (ip ? '?p=' + ip : '');
    } catch (_) {}
  }
  return '';
}

function canonicalDirectUrl(host, path, params, hash) {
  if (/^(?:(?:www|m|mobile)\.)?ximalaya\.com$/i.test(host)) return resolveXimalayaTrack(path, params, 0);
  var bw = unwrapBiliWrapperUrl(host, path, params);
  if (bw) return bw;
  if (host === 'jingxuan.douyin.com') {
    var jx = path.match(/^\/m\/video\/(\d{10,25})\/?$/);
    return jx ? 'https://www.douyin.com/video/' + jx[1] : '';
  }
  if (/^(?:www\.)?iesdouyin\.com$/i.test(host)) {
    var xg = path.match(/^\/xg\/video\/([1-9]\d{9,24})\/?$/);
    if (xg) return 'https://www.douyin.com/video/' + xg[1];
  }
  var tp = extractTimeParam(params, hash);
  if (/^(?:www\.)?filmot\.com$/i.test(host)) {
    if (/(?:^|\/)(?:\.\.|%2e%2e)(?:\/|$)/i.test(path)) return '';
    var fm = path.match(/^\/(?:video|sidebyside)\/([A-Za-z0-9_-]{11})(?:\/[^\\]*)?$/);
    return fm && !/^BV1[0-9A-Za-z]{8}$/.test(fm[1]) ? 'https://www.youtube.com/watch?v=' + fm[1] + (tp ? '&t=' + encodeURIComponent(tp) : '') : '';
  }
  if (/^(?:(?:www|m)\.)?youtube\.com$/i.test(host) && !params.has('v')) {
    var ybm = path.match(/^\/([A-Za-z0-9_-]{11})\/?$/);
    if (ybm && /[A-Z0-9_-]/.test(ybm[1]) && !/^BV1[0-9A-Za-z]{8}$/.test(ybm[1])) {
      return 'https://www.youtube.com/watch?v=' + ybm[1] + (tp ? '&t=' + encodeURIComponent(tp) : '');
    }
  }
  if (/^(?:(?:www|m|mobile)\.)?(?:x|twitter)\.com$/i.test(host)) {
    var xmv = path.match(/^\/(?:i(?:\/web)?\/status|statuses|([A-Za-z0-9_]{1,15})\/status(?:es)?)\/([1-9]\d{0,19})\/mediaViewer\/?$/i);
    if (xmv && (!xmv[1] || !VIDLEAF_X_SKIP_RE.test(xmv[1]))) return 'https://x.com/i/status/' + xmv[2];
  }
  return '';
}

function resolvePageVideoUrl(loc, rawPathOpt) {
  var rawPathOverride = rawPathOpt || '';
  if (typeof loc === 'string') {
    var trimmedLoc = trimShortLinkWsTail(loc);
    var rm = trimmedLoc.match(/^https?:\/\/([^/?#]+)([^?#]*)/i);
    if (!rm || /[:@\\]/.test(rm[1])) return '';
    rawPathOverride = rm[2] || '/';
    try { loc = new URL(trimmedLoc); } catch (_) { return ''; }
  }
  var host = ((loc && loc.hostname) || '').toLowerCase();
  if (!VIDLEAF_HOST_RE.test(host) && !/^(?:www\.)?(?:filmot|downsub|savesubs|bilibilivideosdownloader)\.com$/i.test(host)) return '';
  var path = rawPathOverride || (loc && loc.pathname) || '/';
  var search = (loc && loc.search) || '';
  var hash = (loc && loc.hash) || '';
  var origHref = (loc && loc.href) || ('https://' + host + path + search + hash);
  var fullHref = trimShortLinkWsTail(origHref);
  if (fullHref !== origHref) {
    try {
      var su = new URL(fullHref);
      path = su.pathname || '/';
      search = su.search || '';
      hash = su.hash || '';
    } catch (_) {}
  }
  if ((host === 'www.r.rednote.com' || host === 'www.rednote.com') && /^\/o\/[A-Za-z0-9]{1,64}\/?$/.test(path)) {
    return 'https://r.rednote.com' + path.replace(/\/$/, '');
  }
  if (VIDLEAF_SHORT_HOST_RE.test(host)) {
    if (host === 'r.rednote.com') return /^\/o\/[A-Za-z0-9]{1,64}\/?$/.test(path) ? 'https://r.rednote.com' + path.replace(/\/$/, '') : '';
    return Boolean(path.replace(/^\/+|\/+$/g, '')) ? fullHref : '';
  }
  var params = new URLSearchParams(search);
  if (isBiliDynamicPost(host, path, params)) return '';
  var canon = canonicalDirectUrl(host, path, params, hash);
  if (canon) return canon;
  if (host === 'jingxuan.douyin.com' || /^(?:www\.)?(?:filmot|downsub|savesubs|bilibilivideosdownloader)\.com$/i.test(host) || /^(?:(?:www|m|mobile)\.)?ximalaya\.com$/i.test(host)) return '';
  var tParam = extractTimeParam(params, hash);

  if (/(^|\.)(youtube\.com|youtube-nocookie\.com)$/i.test(host)) {
    var v = params.get('v');
    if ((path === '/watch' || path === '/watch/') && v && /^[A-Za-z0-9_-]{11}$/.test(v) && !/^BV1[0-9A-Za-z]{8}$/.test(v)) {
      return 'https://www.youtube.com/watch?v=' + v + (tParam ? '&t=' + encodeURIComponent(tParam) : '');
    }
    return /^\/(shorts|live|embed|v|e)\/[A-Za-z0-9_-]{11}\/?$/.test(path) ? 'https://www.youtube.com' + path.replace(/\/$/, '') + (tParam ? '?t=' + encodeURIComponent(tParam) : '') : '';
  }
  if (host === 'youtu.be') {
    var yid = path.replace(/^\/+|\/+$/g, '');
    return /^[A-Za-z0-9_-]{11}$/.test(yid) && !/^BV1[0-9A-Za-z]{8}$/.test(yid) ? 'https://youtu.be/' + yid + (tParam ? '?t=' + encodeURIComponent(tParam) : '') : '';
  }
  if (/(^|\.)bilibili\.com$/i.test(host)) {
    if (params.getAll('p').length > 1) return '';
    var isDyn = host === 't.bilibili.com' || VIDLEAF_BILI_DYN_RE.test(path);
    if (!isDyn) {
      var bg = path.match(/^\/(?:[A-Za-z]{2,3}(?:-[A-Za-z0-9]{2,8}){0,2}\/)?((?:bangumi\/play\/(?:ep|ss)|cheese\/play\/ep)[1-9]\d{0,19})\/?$/i);
      if (bg) return 'https://www.bilibili.com/' + bg[1].toLowerCase();
    }
    var bvm = !isDyn ? path.match(/^\/(?:[A-Za-z]{2,3}(?:-[A-Za-z0-9]{2,8}){0,2}\/)?(?:video\/)?(BV1[0-9A-Za-z]{9}|av[1-9]\d{0,19})(?:\/p=([1-9]\d{0,3}))?\/?$/i) : null;
    if (bvm && /^bv/i.test(bvm[1]) && bvm[1].slice(0, 3) !== 'BV1') bvm = null;
    var rawBid = bvm ? bvm[1] : ((isDyn || /^\/(?:[A-Za-z]{2,3}(?:-[A-Za-z0-9]{2,8}){0,2}\/)?(?:list\/watchlater|(?:festival|list|medialist|blackboard)\/)/i.test(path)) && hasValidBvidParam(params) ? params.get('bvid') : '');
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
    if (/^\/(?:tiktoklite|download)\/?$/i.test(path) || /^\/(?:@(?:[A-Za-z0-9._-]{1,64})?\/)?photo\/[1-9]\d{0,24}\/?$/.test(path) || /^\/(?:@[A-Za-z0-9._-]{1,64}\/live|share\/live\/[1-9]\d{0,24}|live|music)(\/|$)/.test(path)) return '';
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
    return /^\/(?:[A-Za-z]{2,3}(?:-[A-Za-z0-9]{2,8}){0,2}\/)?(?:explore|discovery\/item|user\/profile\/[0-9a-fA-F]{24})\/[0-9a-fA-F]{24}\/?$/.test(path) ? fullHref : '';
  }
  if (/^(?:(?:www|m|mobile)\.)?(?:x|twitter)\.com$/i.test(host)) {
    var xm = path.match(/^\/(?:i(?:\/web)?\/status|statuses|([A-Za-z0-9_]{1,15})\/status(?:es)?)\/([1-9]\d{0,19})(?:\/mediaViewer|\/(video|photo)\/([^/]*))?\/?$/i);
    var xm3 = xm && xm[3] ? xm[3].toLowerCase() : '';
    if (!xm || (xm[1] && VIDLEAF_X_SKIP_RE.test(xm[1])) || xm3 === 'photo' || (xm3 === 'video' && !/^[1-4]$/.test(xm[4] || ''))) return '';
    return 'https://x.com/i/status/' + xm[2] + (xm3 === 'video' && xm[4] !== '1' ? '/video/' + xm[4] : '');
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
  if (/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)*(?:cctv\.(?:com|cn)|cntv\.cn)$/i.test(host)) {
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
    return ca && /^[a-z0-9]{1,24}\.(?:cctv\.(?:com|cn)|cntv\.cn)$/.test(host) ? 'https://' + host + '/' + ca[1] : '';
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

function trimShortLinkWsTail(rawUrl) {
  if (!rawUrl || !/[%\u00a0\u3000]/.test(rawUrl)) return rawUrl;
  var m = VIDLEAF_SHORT_WS_TAIL_RE.exec(rawUrl);
  return m && !/(:\/\/|https?%3a%2f%2f)/i.test(m[2]) ? m[1] : rawUrl;
}

function trimGluedUrlTail(rawIn) {
  var trailRe = /[.,;:!?]+$/;
  var rawUrl = trimShortLinkWsTail(rawIn);
  if (!rawUrl || !VIDLEAF_TAIL_RE.test(rawUrl)) return (rawUrl || '').replace(trailRe, '');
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

function unwrapSelfUrl(u, depth) {
  if (depth || (u.protocol !== 'http:' && u.protocol !== 'https:') || u.username || u.password || u.port) return '';
  var h = (u.hostname || '').toLowerCase();
  if (!VIDLEAF_SELF_HOST_RE.test(h)) return '';
  var p = u.pathname || '/', q = u.searchParams, frag = u.hash || '';
  if (/^\/(?:(?:zh|en|es|ja|pt-br|zh-hant)\/?)?$/i.test(p) && frag.indexOf('#/v/') === 0) {
    var fk = frag.slice(4).split('?')[0], m;
    if (fk.indexOf('youtube_') === 0 && /^[A-Za-z0-9_-]{11}$/.test(fk.slice(8)) && !/^BV1[0-9A-Za-z]{8}$/.test(fk.slice(8))) return 'https://www.youtube.com/watch?v=' + fk.slice(8);
    if ((m = fk.match(/^bilibili_(BV1[0-9A-Za-z]{9}|av[1-9]\d{0,19})(?:_p([1-9]\d{0,3}))?$/))) {
      var bp = m[2] ? Number(m[2]) : 1;
      return bp >= 1 && bp <= 1000 ? 'https://www.bilibili.com/video/' + m[1] + (bp > 1 ? '?p=' + bp : '') : '';
    }
    if (/^bilibili_ep[1-9]\d{0,19}$/.test(fk)) return 'https://www.bilibili.com/bangumi/play/' + fk.slice(9);
    if (/^biliintl_[1-9]\d{0,19}$/.test(fk)) return 'https://www.bilibili.tv/en/video/' + fk.slice(9);
    if (/^douyin_\d{10,25}$/.test(fk)) return 'https://www.douyin.com/video/' + fk.slice(7);
    if (/^xiaohongshu_[0-9a-fA-F]{24}$/.test(fk)) return 'https://www.xiaohongshu.com/explore/' + fk.slice(12).toLowerCase();
    if (/^tiktok_[1-9]\d{0,24}$/.test(fk)) return 'https://www.tiktok.com/@_/video/' + fk.slice(7);
    if (/^vimeo_[1-9]\d{0,19}$/.test(fk)) return 'https://vimeo.com/' + fk.slice(6);
    if (/^facebook_[1-9]\d{0,19}$/.test(fk)) return 'https://www.facebook.com/watch/?v=' + fk.slice(9);
    if ((m = fk.match(/^x_([1-9]\d{0,19})(?:_p([2-4]))?$/))) return 'https://x.com/i/status/' + m[1] + (m[2] ? '/video/' + m[2] : '');
    if (/^xiaoyuzhou_[0-9a-fA-F]{24}$/.test(fk)) return 'https://www.xiaoyuzhoufm.com/episode/' + fk.slice(11).toLowerCase();
    if (/^ximalaya_[1-9]\d{0,19}$/.test(fk)) return 'https://www.ximalaya.com/sound/' + fk.slice(9);
    if ((m = fk.match(/^applepodcasts_([1-9]\d{4,14})_([1-9]\d{5,19})$/))) return 'https://podcasts.apple.com/us/podcast/id' + m[1] + '?i=' + m[2];
    if (/^toutiao_\d{10,25}$/.test(fk)) return 'https://www.toutiao.com/video/' + fk.slice(8) + '/';
    if (fk.indexOf('cctv_') === 0) {
      var ck = fk.slice(5);
      if (/^VIDE[A-Za-z0-9]{10,40}$/.test(ck)) return 'https://tv.cctv.com/v/v1/' + ck + '.html';
      if (/^guid_[0-9a-f]{32}$/.test(ck)) return 'https://app.cctv.com/special/m/livevod/index.html?guid=' + ck.slice(5);
      if ((m = ck.match(/^(arti|articctvcn|articntv)_([a-z0-9]{1,24})_(\d{4})(\d{2})(\d{2})_(ARTI[A-Za-z0-9]{10,40})$/))) {
        return 'https://' + m[2] + '.' + (m[1] === 'arti' ? 'cctv.com' : (m[1] === 'articctvcn' ? 'cctv.cn' : 'cntv.cn')) + '/' + m[3] + '/' + m[4] + '/' + m[5] + '/' + m[6] + '.shtml';
      }
    }
    return '';
  }
  if (p === '/open' && q.getAll('url').length === 1) {
    var rawIn = (q.get('url') || '').trim();
    if (!rawIn || rawIn.length > 2048 || /^(?:https?:\/\/|\/\/)?(?:(?:www|m)\.)?(?:vidleaf\.app|getvidleaf\.com)(?:[/?#:]|$)/i.test(rawIn)) return '';
    var cl = cleanPastedInput(rawIn, 1);
    return /^https?:\/\//i.test(cl) && classifyHttpCandidate(cl, 1).rank > 0 ? cl : '';
  }
  if (/^\/(?:[a-z]{2}(?:-[A-Za-z]{2,4})?\/)?watch\/?$/i.test(p)) {
    var vs = q.getAll('v'), v0 = vs[0] || '';
    if (/^[A-Za-z0-9_-]{11}$/.test(v0) && !/^BV1[0-9A-Za-z]{8}$/.test(v0)) return 'https://www.youtube.com/watch?v=' + v0;
    if (vs.length === 1 && /^[1-9]\d{9,19}$/.test(v0)) return 'https://www.facebook.com/watch/?v=' + v0;
    return '';
  }
  var ym = p.match(/^\/(?:[a-z]{2}(?:-[A-Za-z]{2,4})?\/)?(?:shorts|embed|live|v|e)\/([A-Za-z0-9_-]{11})\/?$/i);
  if (ym && !/^BV1[0-9A-Za-z]{8}$/.test(ym[1])) return 'https://www.youtube.com/watch?v=' + ym[1];
  var tm = p.match(/^\/(?:en|zh|ja|pt-BR|zh-Hant|es)\/transcripts\/[a-z0-9]+(?:-[a-z0-9]+)*-([A-Za-z0-9_-]{11})\/?$/);
  if (tm && !/^BV1[0-9A-Za-z]{8}$/.test(tm[1])) return 'https://www.youtube.com/watch?v=' + tm[1];
  var fbm = p.match(/^\/(?:[a-z]{2}(?:-[A-Za-z]{2,4})?\/)?(?:reel|[A-Za-z0-9._-]+\/videos)\/([1-9]\d{0,19})\/?$/);
  if (fbm) return 'https://www.facebook.com/watch/?v=' + fbm[1];
  var fbs = p.match(/^\/(?:[a-z]{2}(?:-[A-Za-z]{2,4})?\/)?share\/([vr]\/[A-Za-z0-9_-]{1,64})\/?$/);
  if (fbs) return 'https://www.facebook.com/share/' + fbs[1] + '/';
  var dym = p.match(/^\/(?:[a-z]{2}(?:-[A-Za-z]{2,4})?\/)?video\/(\d{18,25})\/?$/);
  if (dym) return 'https://www.douyin.com/video/' + dym[1];
  var xhsm = p.match(/^\/(?:[a-z]{2}(?:-[A-Za-z]{2,4})?\/)?((?:explore|discovery\/item|user\/profile\/[0-9a-fA-F]{24})\/([0-9a-fA-F]{24}))\/?$/);
  if (xhsm) return 'https://www.xiaohongshu.com/' + xhsm[1].slice(0, -24) + xhsm[2].toLowerCase();
  var ttm = p.match(/^\/(?:[a-z]{2}(?:-[A-Za-z]{2,4})?\/)?@(?:[A-Za-z0-9._-]{1,64})?\/video\/([1-9]\d{0,24})\/?$/);
  if (ttm) return 'https://www.tiktok.com/@_/video/' + ttm[1];
  var xm = p.match(/^\/(?:i(?:\/web)?\/status|statuses|([A-Za-z0-9_]{1,15})\/status(?:es)?)\/([1-9]\d{0,19})(?:\/mediaViewer|\/(video|photo)\/([^/]*))?\/?$/i);
  if (xm) {
    var xk = (xm[3] || '').toLowerCase();
    if ((!xm[1] || !VIDLEAF_X_SKIP_RE.test(xm[1])) && xk !== 'photo' && !(xk === 'video' && !/^[1-4]$/.test(xm[4] || ''))) {
      return 'https://x.com/i/status/' + xm[2] + (xk === 'video' && xm[4] !== '1' ? '/video/' + xm[4] : '');
    }
  }
  var bSub = p.replace(/^\/[a-z]{2}(?:-[A-Za-z]{2,4})?(?=\/)/, '');
  if (/^\/(?:video\/|bangumi\/play\/|cheese\/play\/|festival\/|list\/|medialist\/|blackboard\/)/.test(bSub) || /^\/(?:[A-Za-z]{2,3}(?:-[A-Za-z0-9]{2,8}){0,2}\/)?(?:video\/)?(?:BV1[0-9A-Za-z]{9}|av[1-9]\d{0,19})(?:\/p=[1-9]\d{0,3})?\/?$/.test(p)) {
    var bu = new URL('https://www.bilibili.com' + bSub + (u.search || ''));
    bu.searchParams.delete('t');
    bu.searchParams.delete('start');
    bu.hash = '';
    return resolvePageVideoUrl(bu);
  }
  if (!/^\/(?:[a-z]{2}(?:-[A-Za-z]{2,4})?\/)?(?:open(?:\/|$)|watch(?:\/|$)|(?:share\/)?(?:video|note)(?:\/|$))/i.test(p)) {
    var mds = q.getAll('modal_id');
    if (mds.length === 1 && /^\d{10,25}$/.test(mds[0])) return 'https://www.douyin.com/video/' + mds[0];
  }
  return '';
}

function unwrapRedirectUrl(rawUrl) {
  try {
    var u = new URL(rawUrl);
    if ((u.protocol !== 'http:' && u.protocol !== 'https:') || u.username || u.password || u.port) return '';
    var h = (u.hostname || '').toLowerCase(), p = u.pathname || '/', keys = null;
    if (h === 'security.feishu.cn' && /^\/link\/safety\/?$/.test(p)) keys = ['target'];
    else if (/^link\.(?:wtturl\.cn|zhihu\.com|juejin\.cn)$/.test(h) || h === 'c.pc.qq.com' || h === 'weixin110.qq.com') keys = ['target', 'url', 'pfurl', 'u'];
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
    var am = inner.match(/^https?:\/\/([^/?#]+)([^?#]*)/i);
    if (!am || /[:@\\]/.test(am[1])) return '';
    var iu = new URL(inner);
    if (iu.username || iu.password || iu.port) return '';
    var ih = (iu.hostname || '').toLowerCase();
    if ((ih === 'www.r.rednote.com' || ih === 'www.rednote.com') && /^\/o\/[A-Za-z0-9]{1,64}\/?$/.test(iu.pathname || '')) return inner;
    return resolvePageVideoUrl(iu, am[2] || '') ? inner : '';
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
  if (classifyHttpCandidate(first, 0).rank === 2 || isTikTokPromoUrl(first)) {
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

function classifyHttpCandidate(rawCand, depth) {
  var cand = unwrapRedirectUrl(rawCand) || rawCand;
  if (isTikTokPromoUrl(cand)) return { url: cand, rank: 0 };
  var rss = parsePodcastRssUrl(cand);
  if (rss) return { url: rss, rank: 2 };
  try {
    var am = cand.match(/^https?:\/\/([^/?#]+)([^?#]*)/i);
    if (!am || /[:@\\]/.test(am[1])) return { url: cand, rank: 0 };
    var u = new URL(cand);
    var h = (u.hostname || '').toLowerCase(), p = am[2] || u.pathname || '/';
    if (isBiliDynamicPost(h, p, u.searchParams)) return { url: cand, rank: 0 };
    var selfTarget = unwrapSelfUrl(u, depth);
    if (selfTarget) return { url: selfTarget, rank: 2 };
    if (h === 'www.r.rednote.com' || h === 'www.rednote.com') {
      var rnm = p.match(/^\/o\/([A-Za-z0-9]{1,64})\/?$/);
      if (rnm) return { url: 'https://r.rednote.com/o/' + rnm[1], rank: 2 };
    }
    var canon = canonicalDirectUrl(h, p, u.searchParams, u.hash || '');
    if (canon) return { url: canon, rank: 2 };
    var resolved = resolvePageVideoUrl(u, p);
    if (resolved) {
      if (h === 'r.rednote.com') return { url: 'https://r.rednote.com' + p.replace(/\/$/, ''), rank: 2 };
      if ((h === 't.bilibili.com' || (/(^|\.)bilibili\.com$/i.test(h) && VIDLEAF_BILI_DYN_RE.test(p))) && hasValidBvidParam(u.searchParams)) {
        return { url: resolved, rank: 2 };
      }
      if ((u.searchParams.has('start') || /^#?t=/i.test(u.hash || '')) && extractTimeParam(u.searchParams, u.hash || '') && (/^(?:youtu\.be)$/i.test(h) || /(^|\.)(youtube|youtube-nocookie|bilibili)\.com$/i.test(h)) && !/^https:\/\/www\.bilibili\.com\/(?:bangumi|cheese)\//.test(resolved)) {
        return { url: resolved, rank: 2 };
      }
      return { url: cand, rank: 2 };
    }
    if (VIDLEAF_HOST_RE.test(h) && h !== 'www.r.rednote.com') return { url: cand, rank: 1 };
  } catch (_) {}
  return { url: cand, rank: 0 };
}

function tryRepairClippedToken(tok) {
  var m = String(tok || '').match(VIDLEAF_CLIPPED_RE);
  if (!m) return tok;
  var cand = (m[1].toLowerCase() === 'ttp://' ? 'http://' : 'https://') + tok.slice(m[0].length);
  var cands = scanHttpCandidates(cand);
  return cands.length && classifyHttpCandidate(cands[0], 0).rank === 2 ? cand : tok;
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
  var text = repairClippedTokens(rawText)
    .replace(/(^|[^0-9A-Za-z_:/.-])(BV1[0-9A-Za-z]{9})(?=[Hh][Tt][Tt][Pp][Ss]?:\/\/)/g, '$1https://www.bilibili.com/video/$2 ');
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
    .replace(VIDLEAF_REPAIR_SUB_RE, '$1$2.')
    .replace(/(^|[^0-9A-Za-z_:/.-])(BV1[0-9A-Za-z]{9})(?=[Hh][Tt][Tt][Pp][Ss]?:\/\/)/g, '$1https://www.bilibili.com/video/$2 ');
  return repairClippedTokens(text);
}

function cleanPastedInput(raw, depth) {
  var orig = String(raw || '').trim();
  if (!orig) return '';
  var bgm = orig.match(/(?:bilibili|biliintl):\/\/bangumi\/season\/(ep[1-9]\d{0,19})\/?/i);
  if (bgm) return 'https://www.bilibili.com/bangumi/play/ep' + bgm[1].slice(2);
  var dm = orig.match(/(?:bilibili|biliintl):\/\/video\/(BV1[0-9A-Za-z]{9}|av[1-9]\d{0,19}|[1-9]\d{0,19})(?:[/?#]([A-Za-z0-9\-._~:/?#@!$&*+,;=%]*))?/i);
  if (dm && (!/^bv/i.test(dm[1]) || dm[1].slice(0, 3) === 'BV1')) {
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
    if (cands.length > 1) {
      var nonPromo = cands.filter(function (c) { return !isTikTokPromoUrl(c); });
      if (nonPromo.length) cands = nonPromo;
    }
    var best1 = '', first = '';
    for (var i = 0; i < cands.length; i++) {
      var info = classifyHttpCandidate(cands[i], depth);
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
      var bInfo = classifyHttpCandidate(bc[0], depth);
      if (bInfo.rank > 0) return bInfo.url;
    }
  }
  var bv = orig.match(/(?:^|[^A-Za-z0-9])(BV1[0-9A-Za-z]{9})(?:(?:\/p=|[?&]p=)([1-9]\d{0,3}))?(?![A-Za-z0-9])/);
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
var BOOKMARKLET_URL = "javascript:(function(){var _H = /(^|\\.)(youtube\\.com|youtu\\.be|youtube-nocookie\\.com|bilibili\\.com|bilibili\\.tv|biliintl\\.com|b23\\.tv|bili\\.im|bili2233\\.cn|tiktok\\.com|vm\\.tiktok\\.com|vt\\.tiktok\\.com|vimeo\\.com|facebook\\.com|fb\\.watch|fb\\.com|douyin\\.com|iesdouyin\\.com|xiaohongshu\\.com|rednote\\.com|xhslink\\.com|xhslink\\.cn|x\\.com|twitter\\.com|t\\.co|xiaoyuzhoufm\\.com|ximalaya\\.com|xima\\.tv|podcasts\\.apple\\.com|itunes\\.apple\\.com|toutiao\\.com|ixigua\\.com|cctv\\.(?:com|cn)|cntv\\.cn)$/i;var _S = /^(?:b23\\.tv|bili\\.im|bili2233\\.cn|vm\\.tiktok\\.com|vt\\.tiktok\\.com|fb\\.watch|v\\.douyin\\.com|t\\.co|v\\.ixigua\\.com|r\\.rednote\\.com|(?:www\\.)?(?:xhslink\\.(?:com|cn)|xima\\.tv))$/i;var _SL = /^(?:(?:www|m)\\.)?(?:vidleaf\\.app|getvidleaf\\.com)$/i;var _X = /^(i|home|explore|search|notifications|messages|settings|compose|hashtag|tos|privacy|intent|share|safety|login|logout|signup|account|admin|api|static)$/i;var _R = /^(sound|album|albums|zhubo|selfshare|gatekeeper|channel|revision|m-revision|page|common|jt|mobile|mobile-playpage|v1|v2|v3|tracks|download|search|live|ting|my|discovery|explore)$/i;var _BD = /^\\/(?:[A-Za-z]{2,3}(?:-[A-Za-z0-9]{2,8}){0,2}\\/)?(?:opus|dynamic|v\\/opus|h5\\/dynamic(?:\\/detail)?)(?:\\/\\d+)?(?:\\/|$)/i;var _SW_RE = /^((?:https?:\\/\\/|\\/\\/)?(?:(?:(?:vt|vm)\\.tiktok\\.com|v\\.douyin\\.com|fb\\.watch|(?:www\\.)?xima\\.tv|v\\.ixigua\\.com)\\/[A-Za-z0-9_-]{1,64}|(?:b23\\.tv|bili2233\\.cn|bili\\.im)\\/[A-Za-z0-9]{1,64}|t\\.co\\/[A-Za-z0-9]{1,32}|(?:www\\.)?xhslink\\.(?:com|cn)\\/(?:[A-Za-z]\\/)?[A-Za-z0-9]{1,64}|(?:(?:www\\.)?r\\.rednote\\.com|www\\.rednote\\.com)\\/o\\/[A-Za-z0-9]{1,64}))\\/?(?:%20|%c2%a0|%e3%80%80|%09|%0a|%0d|\\u00a0|\\u3000)([\\s\\S]*)$/i;var _T = /[\\u2018-\\u201d\\uff0c\\uff01\\uff1f\\uff1b\\uff1a\\uff08\\uff09\\uff3b\\uff3d\\uff5b\\uff5d\\uff5e\\u3001-\\u303f\\u2600-\\u27bf\\u3040-\\u30ff\\u3400-\\u9fff\\uac00-\\ud7af\\uf900-\\ufaff\\ud800-\\udfff]/;var _G = /[\\u2018-\\u201d\\uff0c\\uff01\\uff1f\\uff1b\\uff1a\\uff08\\uff09\\uff3b\\uff3d\\uff5b\\uff5d\\uff5e\\u3001-\\u303f\\u2600-\\u27bf\\u3040-\\u30ff\\u3400-\\u9fff\\uac00-\\ud7af\\uf900-\\ufaff\\ud800-\\udfff][^:/\\\\?=%&]*?(?=https?:\\/\\/)/i;var _A = /^https?:\\/\\/(?:podcasts|itunes)\\.apple\\.com(?:\\/[A-Za-z]{2})?\\/podcast\\/(?:[^/\\s<>\\x22\\x27\\x60\\[\\](){}?#]+\\/)?id[1-9]\\d{4,14}\\/?/i;var _C = /https?:\\/\\/(?:(?:podcasts|itunes)\\.apple\\.com(?:\\/[A-Za-z]{2})?\\/podcast\\/(?:[^/\\s<>\\x22\\x27\\x60\\[\\](){}?#]+\\/)?id[1-9]\\d{4,14}\\/?(?![0-9A-Za-z_/%-])(?:[?#][^\\s<>\\x22\\x27\\x60\\[\\](){}]*)?|(?:(?:www|m)\\.)?(?:douyin\\.com|vidleaf\\.app|getvidleaf\\.com)\\/(?!(?:[a-z]{2}(?:-[A-Za-z]{2,4})?\\/)?(?:share\\/)?(?:video|note)(?:\\/|[?#]|$))[^\\s<>\\x22\\x27\\x60\\[\\](){}?#]*\\?(?:[^#\\s<>\\x22\\x27\\x60\\[\\](){}]*&)?modal_id=\\d{10,25}(?!\\d)[^#\\s<>\\x22\\x27\\x60\\[\\](){}]*(?:#[^\\s<>\\x22\\x27\\x60\\[\\](){}]*)?|[^\\s<>\\x22\\x27\\x60\\[\\](){}?#\\u2018-\\u201d\\uff0c\\uff01\\uff1f\\uff1b\\uff1a\\uff08\\uff09\\uff3b\\uff3d\\uff5b\\uff5d\\uff5e\\u3001-\\u303f\\u2600-\\u27bf\\u3040-\\u30ff\\u3400-\\u9fff\\uac00-\\ud7af\\uf900-\\ufaff\\ud800-\\udfff]*(?:[?#][^\\s<>\\x22\\x27\\x60\\[\\](){}]*)?)/gi;var _WM = '(?:(?:bilibili|youtube|douyin|xiaohongshu|rednote|facebook|fb|vimeo|tiktok|xiaoyuzhoufm|ximalaya|toutiao|ixigua|x|twitter)\\\\.com|vidleaf\\\\.app|getvidleaf\\\\.com)';var _WC = '(?:(?:bilibili|youtube|filmot|downsub|savesubs|bilibilivideosdownloader|douyin|xiaohongshu|rednote|facebook|fb|vimeo|tiktok|xiaoyuzhoufm|ximalaya|toutiao|ixigua|x|twitter)\\\\.com|vidleaf\\\\.app|getvidleaf\\\\.com|youtube-nocookie\\\\.com|bilibili\\\\.tv|biliintl\\\\.com|iesdouyin\\\\.com|xhslink\\\\.(?:com|cn)|r\\\\.rednote\\\\.com|xima\\\\.tv)';var _RH = '(?:security\\\\.feishu\\\\.cn|link\\\\.(?:wtturl\\\\.cn|zhihu\\\\.com|csdn\\\\.net|juejin\\\\.cn|jianshu\\\\.com)|c\\\\.pc\\\\.qq\\\\.com|weixin110\\\\.qq\\\\.com|(?:(?:www|m)\\\\.)?weibo\\\\.cn|(?:www\\\\.)?google\\\\.com|lm?\\\\.facebook\\\\.com|out\\\\.reddit\\\\.com|t\\\\.umblr\\\\.com|ref\\\\.gamer\\\\.com\\\\.tw)';var _BH = '(?:(?:(?:www|m)\\\\.)?(?:bilibili|youtube|xiaoyuzhoufm|toutiao|ixigua)\\\\.com|(?:(?:www|m)\\\\.)?(?:vidleaf\\\\.app|getvidleaf\\\\.com)|music\\\\.youtube\\\\.com|(?:(?:www|m|mobile)\\\\.)?ximalaya\\\\.com|(?:www\\\\.)?xima\\\\.tv|(?:www\\\\.)?(?:youtube-nocookie|filmot|downsub|savesubs|bilibilivideosdownloader)\\\\.com|(?:podcasts|itunes)\\\\.apple\\\\.com|v\\\\.ixigua\\\\.com|youtu\\\\.be|b23\\\\.tv|bili\\\\.im|bili2233\\\\.cn|(?:www\\\\.)?(?:bilibili\\\\.tv|biliintl\\\\.com)|(?:(?:v|www|m|jingxuan)\\\\.)?douyin\\\\.com|(?:(?:www|m)\\\\.)?iesdouyin\\\\.com|(?:(?:www|m)\\\\.)?(?:xiaohongshu|rednote)\\\\.com|(?:www\\\\.)?(?:xhslink\\\\.(?:com|cn)|r\\\\.rednote\\\\.com)|(?:(?:www|m|web|mbasic)\\\\.)?(?:facebook|fb)\\\\.com|fb\\\\.watch|(?:(?:www|m|player)\\\\.)?vimeo\\\\.com|(?:(?:www|m|vm|vt)\\\\.)?tiktok\\\\.com|(?:(?:www|m|mobile)\\\\.)?(?:x|twitter)\\\\.com|t\\\\.co|(?:[a-z0-9](?:[a-z0-9-]{0,22}[a-z0-9])?\\\\.)*(?:cctv\\\\.(?:com|cn)|cntv\\\\.cn))';var _SW = 'w(?:[ \\\\t]*w){0,3}';var _S3 = 'w(?:[ \\\\t]*w){2}';var _RP = '(?:(?:' + _SW + '[ \\\\t]*\\\\.(?:[ \\\\t]+|/|\\\\.)?|' + _S3 + '(?:[ \\\\t]+|/)?|\\\\.)' + _WC + '|m[ \\\\t]*\\\\.(?:[ \\\\t]+|/)?' + _WM + '|mobile[ \\\\t]*\\\\.[ \\\\t]*(?:x|twitter|ximalaya)\\\\.com|player[ \\\\t]*\\\\.[ \\\\t]*vimeo\\\\.com|(?:vm|vt)[ \\\\t]*\\\\.[ \\\\t]*tiktok\\\\.com|(?:podcasts|itunes)[ \\\\t]*\\\\.[ \\\\t]*apple\\\\.com|v[ \\\\t]*\\\\.[ \\\\t]*(?:douyin|ixigua)\\\\.com|music[ \\\\t]*\\\\.[ \\\\t]*youtube\\\\.com|jingxuan[ \\\\t]*\\\\.[ \\\\t]*douyin\\\\.com|(?:web|mbasic)[ \\\\t]*\\\\.[ \\\\t]*(?:facebook|fb)\\\\.com|' + _BH + ')';var _EH = new RegExp('^(?:(?:w{1,4}\\\\.)?' + _WC + '|m\\\\.' + _WM + '|(?:web|mbasic)\\\\.(?:facebook|fb)\\\\.com|mobile\\\\.(?:x|twitter|ximalaya)\\\\.com|player\\\\.vimeo\\\\.com|(?:vm|vt)\\\\.tiktok\\\\.com|(?:podcasts|itunes)\\\\.apple\\\\.com|v\\\\.(?:douyin|ixigua)\\\\.com|jingxuan\\\\.douyin\\\\.com|music\\\\.youtube\\\\.com|youtu\\\\.be|b23\\\\.tv|bili\\\\.im|bili2233\\\\.cn|fb\\\\.watch|t\\\\.co|(?:(?:www|tv|app|v|m|news|sports|english)\\\\.)?(?:cctv\\\\.(?:com|cn)|cntv\\\\.cn)|' + _RH + ')$', 'i');var _RS = new RegExp('(^|[^A-Za-z0-9@:/\\\\\\\\?=#%.-])(?:(https|ttps|tps|htps|htts|hhttps|hhtps|htpps|httpps|httpss|httsp|http|ttp|htp|hhttp|hhtp|htpp|httpp)(?:[ \\\\t]*[:\\\\uff1a][ \\\\t]*[/\\\\uff0f]{1,3}(?:[ \\\\t]+[/\\\\uff0f]{2})?[ \\\\t]*|[ \\\\t]*[/\\\\uff0f]{2,3}[ \\\\t]*|[:\\\\uff1a][ \\\\t]*)|(ps|s|tp|p)(?:[:\\\\uff1a][ \\\\t]*[/\\\\uff0f]{1,3}[ \\\\t]*|[/\\\\uff0f]{2}[ \\\\t]*)|[:\\\\uff1a][ \\\\t]*[/\\\\uff0f]{1,3}[ \\\\t]*)(?=(?:' + _RP + '|' + _RH + ')(?:[/?#]|$))', 'gi');var _RL = new RegExp('(^|[^A-Za-z0-9@:/\\\\\\\\?=#%.\\\\uff1a\\\\uff0f-])[/\\\\uff0f]{1,2}(?=' + _RP + '(?:[/?#]|$))', 'gi');var _RG = new RegExp('(^|[^A-Za-z0-9@:/\\\\\\\\?=#%.-])(https?)(?=' + _S3 + '[ \\\\t]*\\\\.' + _WC + '(?:[/?#]|$))', 'gi');var _SE = /(^|[^A-Za-z0-9@:/\\\\?=#%.-])(https?:\\/\\/|\\/\\/)([A-Za-z0-9.-]+(?:[ \\t]+[A-Za-z0-9.-]+){1,4})(?=[/?#])/gi;var _RW = new RegExp('(^|[^A-Za-z0-9@:/\\\\\\\\?=#%.-])(https?:\\\\/\\\\/|\\\\/\\\\/)?(?:' + _SW + '[ \\\\t]*\\\\.(?:[ \\\\t]+|/|\\\\.)?|' + _S3 + '(?:[ \\\\t]+|/)?|\\\\.)(?=' + _WC + '(?:[/?#]|$))', 'gi');var _RB = new RegExp('(^|[^A-Za-z0-9@:/\\\\\\\\?=#%.-])((?:https?:\\\\/\\\\/|\\\\/\\\\/)?(?:m(?=[ \\\\t]*\\\\.(?:[ \\\\t]+|/)?' + _WM + '(?:[/?#]|$))|mobile(?=[ \\\\t]*\\\\.[ \\\\t]*(?:x|twitter|ximalaya)\\\\.com(?:[/?#]|$))|player(?=[ \\\\t]*\\\\.[ \\\\t]*vimeo\\\\.com(?:[/?#]|$))|(?:vm|vt)(?=[ \\\\t]*\\\\.[ \\\\t]*tiktok\\\\.com(?:[/?#]|$))|(?:podcasts|itunes)(?=[ \\\\t]*\\\\.[ \\\\t]*apple\\\\.com(?:[/?#]|$))|v(?=[ \\\\t]*\\\\.[ \\\\t]*(?:douyin|ixigua)\\\\.com(?:[/?#]|$))|music(?=[ \\\\t]*\\\\.[ \\\\t]*youtube\\\\.com(?:[/?#]|$))|jingxuan(?=[ \\\\t]*\\\\.[ \\\\t]*douyin\\\\.com(?:[/?#]|$))|(?:web|mbasic)(?=[ \\\\t]*\\\\.[ \\\\t]*(?:facebook|fb)\\\\.com(?:[/?#]|$))))[ \\\\t]*\\\\.(?:[ \\\\t]+|/)?', 'gi');var _BS = new RegExp('(?:^|[^A-Za-z0-9@:/\\\\\\\\?=#%.-])(?:\\\\/\\\\/)?((?:' + _BH + '|' + _RH + '|(?:feeds|rss|feed)\\\\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\\\\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+)[/?#][^\\\\s]*)', 'i');var _HO = /^(?:http|ttp|tp|p|htp|hhttp|hhtp|htpp|httpp)$/i;var _CL = /^(:\\/\\/|ttps:\\/\\/|tps:\\/\\/|ttp:\\/\\/)(?=[A-Za-z0-9])/i;var _P = 'Open in Vidleaf \\u2014 paste a YouTube, Bilibili, TikTok, Vimeo, Facebook, X, Douyin, Xiaohongshu, Xiaoyuzhou, Ximalaya, Apple Podcasts, Podcast RSS, Toutiao/Xigua, or CCTV URL or share text:';function _pe(p) {if (!p || !/^[1-9]\\d{0,3}$/.test(p)) return '';var n = Number(p);return n >= 2 && n <= 1000 ? String(n) : '';}function _vt(raw, secondsOnly) {var s = String(raw || '').trim();if (!s) return '';if (/^\\d{1,7}(?:\\.\\d+)?$/.test(s)) return Number(s) <= 604800 ? s : '';if (secondsOnly) return '';var m = s.match(/^(?:(\\d{1,4})h)?(?:(\\d{1,6})m)?(?:(\\d{1,7})(?:\\.\\d+)?s)?$/i);if (!m || (!m[1] && !m[2] && !m[3])) return '';return Number(m[1] || 0) * 3600 + Number(m[2] || 0) * 60 + Number(m[3] || 0) <= 604800 ? s : '';}function _et(params, hash) {if (params.has('t')) {var ts = params.getAll('t');return ts.length === 1 ? _vt(ts[0], false) : '';}var ss = params.getAll('start');var st = ss.length === 1 ? _vt(ss[0], true) : '';if (st) return st;var hm = String(hash || '').match(/^#?t=([^&#]+)$/i);return hm ? _vt(hm[1], false) : '';}function _hb(params) {var bs = params ? params.getAll('bvid') : [];return bs.length === 1 && /^BV1[0-9A-Za-z]{9}$/.test(bs[0]);}function _bd(host, path, params) {if (host === 't.bilibili.com') return !_hb(params);return /(^|\\.)bilibili\\.com$/i.test(host) && _BD.test(path) && !_hb(params);}function _tp(rawUrl) {try {var am = String(rawUrl || '').match(/^https?:\\/\\/([^/?#]+)/i);if (!am || /[:@\\\\]/.test(am[1])) return false;var u = new URL(rawUrl);return /^(?:(?:www|m)\\.)?tiktok\\.com$/i.test(u.hostname) && /^\\/(?:tiktoklite|download)\\/?$/i.test(u.pathname || '/');} catch (_) {return false;}}function _rx(path, params, depth) {var sm = path.match(/^\\/(?:(?:selfshare\\/|gatekeeper\\/podcast-share\\/|[1-9]\\d{0,19}\\/)?sound|m-revision\\/(?:common|page)\\/track(?:\\/v[123])?)\\/([1-9]\\d{0,19})\\/?$/);if (sm) return 'https://www.ximalaya.com/sound/' + sm[1];var mp = path.match(/^\\/mobile-playpage\\/track\\/([1-9]\\d{0,19})(?:\\/[^?#\\\\]*)?$/);if (mp && !/(?:^|\\/)\\.\\.(?:\\/|$)/.test(path) && !/[\\s\\x00-\\x1f\\x7f]/.test(path)) {return 'https://www.ximalaya.com/sound/' + mp[1];}if (/^\\/(?:mobile\\/v1\\/track\\/share\\/content|m-revision\\/(?:common|page)\\/track(?:\\/v[123])?|revision\\/track)\\/?$/.test(path)) {var tids = params ? params.getAll('trackId').map(function (v) { return v.trim(); }) : [];return tids.length === 1 && /^[1-9]\\d{0,19}$/.test(tids[0]) ? 'https://www.ximalaya.com/sound/' + tids[0] : '';}var cm = path.match(/^\\/((?=[A-Za-z0-9_-]*[A-Za-z])[A-Za-z0-9_-]{2,32})\\/([1-9]\\d{0,19})\\/([1-9]\\d{0,19})\\/?$/);if (cm && !_R.test(cm[1])) return 'https://www.ximalaya.com/sound/' + cm[3];if (!depth && /^\\/jt\\/[A-Za-z0-9_-]{1,32}\\/?$/.test(path) && params) {var jts = params.getAll('jt').map(function (v) { return v.trim(); }).filter(Boolean);if (jts.length === 1 && jts[0].length <= 2048 && !/[\\s\\x00-\\x1f\\x7f]/.test(jts[0])) {try {var am = jts[0].match(/^https?:\\/\\/([^/?#]+)([^?#]*)/i);var iu = am && !/[:@\\\\]/.test(am[1]) ? new URL(jts[0]) : null;if (iu && (iu.protocol === 'http:' || iu.protocol === 'https:') && !iu.username && !iu.password && /^(?:(?:www|m|mobile)\\.)?ximalaya\\.com$/i.test(iu.hostname)) {return _rx(am[2] || iu.pathname || '/', iu.searchParams, 1);}} catch (_) {}}}return '';}function _pr(raw) {if (!raw || raw.length > 2048 || /[\\s\\x00-\\x1f\\x7f]/.test(raw)) return '';var u;try { u = new URL(raw); } catch (_) { return ''; }if ((u.protocol !== 'http:' && u.protocol !== 'https:') || u.username || u.password || u.port) return '';var h = (u.hostname || '').toLowerCase();if (!h || h === 'localhost' || /\\.(?:localhost|local|internal|arpa)$/.test(h) || !/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/.test(h) || /^\\d+$/.test(h.split('.').pop())) return '';var path = u.pathname || '/';var isXmRss = (h === 'ximalaya.com' || h === 'www.ximalaya.com') && /^\\/album\\/\\d+\\.xml$/i.test(path);if (!isXmRss && (_H.test(h) || /(^|\\.)(vidleaf\\.app|getvidleaf\\.com|downsub\\.com|savesubs\\.com|bilibilivideosdownloader\\.com|filmot\\.com|pan\\.quark\\.cn|pan\\.baidu\\.com|alipan\\.com|aliyundrive\\.com|drive\\.google\\.com|idriveshare\\.com|1drv\\.ms|onedrive\\.live\\.com|dropbox\\.com|mega\\.nz|123pan\\.com|weiyun\\.com|115\\.com|lanzou[a-z0-9]*\\.com)$/i.test(h))) return '';if (!path || path === '/' || path.indexOf('://') >= 0 || (u.search || '').indexOf('://') >= 0 || /(?:^|\\/)sitemap[^/]*\\.xml$|\\/(?:robots\\.txt|opensearch\\.xml|manifest\\.xml|browserconfig\\.xml|crossdomain\\.xml)$/i.test(path)) return '';var ok = isXmRss || (/^(?:feeds|rss|feed)\\./.test(h) && path.length > 1) || (/^(?:www\\.)?anchor\\.fm$/.test(h) && /^\\/s\\/[^/]+\\/podcast\\/rss\\/?$/i.test(path)) || (/^(?:www\\.)?omnycontent\\.com$/.test(h) && /^\\/d\\/playlist\\/.+/i.test(path)) || (/^(?:www\\.)?audioboom\\.com$/.test(h) && /^\\/channels\\/.+/i.test(path)) || (h === 'api.substack.com' && /^\\/feed\\/podcast(?:\\/.*)?$/i.test(path)) || (/^(?:www\\.)?pinecast\\.com$/.test(h) && /^\\/feed\\/.+/i.test(path)) || (/^(?:www\\.)?spreaker\\.com$/.test(h) && /^\\/show\\/[^/]+\\/episodes\\/feed\\/?$/i.test(path)) || (h === 'podcasts.files.bbci.co.uk' && path.length > 1) || /\\.(?:rss|xml)$/i.test(path) || /^\\/(?:.*\\/)?(?:feed\\/podcast|podcast\\/feed|podcast\\/rss|episodes\\/feed|rss|feed)\\/?$/i.test(path);if (!ok) return '';var base = u.protocol + '//' + h + path + (u.search || '');if (base.length + 28 > 2048) return '';var frag = (u.hash || '').replace(/^#/, '');if (frag) {var em = frag.match(/^vidleaf_ep=([0-9a-fA-F]{16})$/);if (em) return base + '#vidleaf_ep=' + em[1].toLowerCase();if (/^vidleaf_ep=/i.test(frag)) return '';}return base;}function _bw(host, path, params) {if (!/^(?:www\\.)?(?:downsub|savesubs|bilibilivideosdownloader)\\.com$/i.test(host)) return '';if (!params.has('url')) {var wm = path.match(/^\\/(?:video\\/)?(BV1[0-9A-Za-z]{9})\\/?$/);if (!wm || params.getAll('p').length > 1) return '';var rp = (params.get('p') || '1').trim();if (!/^[+-]?\\d+$/.test(rp)) return '';var pn = Number(rp);return pn >= 1 && pn <= 1000 ? 'https://www.bilibili.com/video/' + wm[1] + (pn >= 2 ? '?p=' + pn : '') : '';}var uvs = params.getAll('url');if (uvs.length !== 1) return '';var val = (uvs[0] || '').trim();if (/^(?:https?|javascript|data|vbscript)%3a/i.test(val)) {try { val = decodeURIComponent(val).trim(); } catch (_) { return ''; }}if (!val || val.length > 2048 || /[\\s\\x00-\\x1f\\x7f]/.test(val) || /^(?:javascript|data|vbscript):/i.test(val)) return '';if (/^BV1[0-9A-Za-z]{9}$/.test(val)) {if (params.getAll('p').length > 1) return '';var rp2 = (params.get('p') || '1').trim();if (!/^[+-]?\\d+$/.test(rp2)) return '';var pn2 = Number(rp2);return pn2 >= 1 && pn2 <= 1000 ? 'https://www.bilibili.com/video/' + val + (pn2 >= 2 ? '?p=' + pn2 : '') : '';}if (/^https?:\\/\\//i.test(val)) {try {var am = val.match(/^https?:\\/\\/([^/?#]+)/i);if (!am || /[:@\\\\]/.test(am[1])) return '';var iu = new URL(val);if (iu.username || iu.password || iu.port || !/^(?:(?:www|m)\\.)?bilibili\\.com$/i.test(iu.hostname)) return '';var res = _rv(iu);var bm = res.match(/^https:\\/\\/www\\.bilibili\\.com\\/video\\/(BV1[0-9A-Za-z]{9})(?:\\?(.*))?$/);if (!bm) return '';var ip = (new URLSearchParams(bm[2] || '')).get('p');return 'https://www.bilibili.com/video/' + bm[1] + (ip ? '?p=' + ip : '');} catch (_) {}}return '';}function _cd(host, path, params, hash) {if (/^(?:(?:www|m|mobile)\\.)?ximalaya\\.com$/i.test(host)) return _rx(path, params, 0);var bw = _bw(host, path, params);if (bw) return bw;if (host === 'jingxuan.douyin.com') {var jx = path.match(/^\\/m\\/video\\/(\\d{10,25})\\/?$/);return jx ? 'https://www.douyin.com/video/' + jx[1] : '';}if (/^(?:www\\.)?iesdouyin\\.com$/i.test(host)) {var xg = path.match(/^\\/xg\\/video\\/([1-9]\\d{9,24})\\/?$/);if (xg) return 'https://www.douyin.com/video/' + xg[1];}var tp = _et(params, hash);if (/^(?:www\\.)?filmot\\.com$/i.test(host)) {if (/(?:^|\\/)(?:\\.\\.|%2e%2e)(?:\\/|$)/i.test(path)) return '';var fm = path.match(/^\\/(?:video|sidebyside)\\/([A-Za-z0-9_-]{11})(?:\\/[^\\\\]*)?$/);return fm && !/^BV1[0-9A-Za-z]{8}$/.test(fm[1]) ? 'https://www.youtube.com/watch?v=' + fm[1] + (tp ? '&t=' + encodeURIComponent(tp) : '') : '';}if (/^(?:(?:www|m)\\.)?youtube\\.com$/i.test(host) && !params.has('v')) {var ybm = path.match(/^\\/([A-Za-z0-9_-]{11})\\/?$/);if (ybm && /[A-Z0-9_-]/.test(ybm[1]) && !/^BV1[0-9A-Za-z]{8}$/.test(ybm[1])) {return 'https://www.youtube.com/watch?v=' + ybm[1] + (tp ? '&t=' + encodeURIComponent(tp) : '');}}if (/^(?:(?:www|m|mobile)\\.)?(?:x|twitter)\\.com$/i.test(host)) {var xmv = path.match(/^\\/(?:i(?:\\/web)?\\/status|statuses|([A-Za-z0-9_]{1,15})\\/status(?:es)?)\\/([1-9]\\d{0,19})\\/mediaViewer\\/?$/i);if (xmv && (!xmv[1] || !_X.test(xmv[1]))) return 'https://x.com/i/status/' + xmv[2];}return '';}function _rv(loc, rawPathOpt) {var rawPathOverride = rawPathOpt || '';if (typeof loc === 'string') {var trimmedLoc = _ts(loc);var rm = trimmedLoc.match(/^https?:\\/\\/([^/?#]+)([^?#]*)/i);if (!rm || /[:@\\\\]/.test(rm[1])) return '';rawPathOverride = rm[2] || '/';try { loc = new URL(trimmedLoc); } catch (_) { return ''; }}var host = ((loc && loc.hostname) || '').toLowerCase();if (!_H.test(host) && !/^(?:www\\.)?(?:filmot|downsub|savesubs|bilibilivideosdownloader)\\.com$/i.test(host)) return '';var path = rawPathOverride || (loc && loc.pathname) || '/';var search = (loc && loc.search) || '';var hash = (loc && loc.hash) || '';var origHref = (loc && loc.href) || ('https://' + host + path + search + hash);var fullHref = _ts(origHref);if (fullHref !== origHref) {try {var su = new URL(fullHref);path = su.pathname || '/';search = su.search || '';hash = su.hash || '';} catch (_) {}}if ((host === 'www.r.rednote.com' || host === 'www.rednote.com') && /^\\/o\\/[A-Za-z0-9]{1,64}\\/?$/.test(path)) {return 'https://r.rednote.com' + path.replace(/\\/$/, '');}if (_S.test(host)) {if (host === 'r.rednote.com') return /^\\/o\\/[A-Za-z0-9]{1,64}\\/?$/.test(path) ? 'https://r.rednote.com' + path.replace(/\\/$/, '') : '';return Boolean(path.replace(/^\\/+|\\/+$/g, '')) ? fullHref : '';}var params = new URLSearchParams(search);if (_bd(host, path, params)) return '';var canon = _cd(host, path, params, hash);if (canon) return canon;if (host === 'jingxuan.douyin.com' || /^(?:www\\.)?(?:filmot|downsub|savesubs|bilibilivideosdownloader)\\.com$/i.test(host) || /^(?:(?:www|m|mobile)\\.)?ximalaya\\.com$/i.test(host)) return '';var tParam = _et(params, hash);if (/(^|\\.)(youtube\\.com|youtube-nocookie\\.com)$/i.test(host)) {var v = params.get('v');if ((path === '/watch' || path === '/watch/') && v && /^[A-Za-z0-9_-]{11}$/.test(v) && !/^BV1[0-9A-Za-z]{8}$/.test(v)) {return 'https://www.youtube.com/watch?v=' + v + (tParam ? '&t=' + encodeURIComponent(tParam) : '');}return /^\\/(shorts|live|embed|v|e)\\/[A-Za-z0-9_-]{11}\\/?$/.test(path) ? 'https://www.youtube.com' + path.replace(/\\/$/, '') + (tParam ? '?t=' + encodeURIComponent(tParam) : '') : '';}if (host === 'youtu.be') {var yid = path.replace(/^\\/+|\\/+$/g, '');return /^[A-Za-z0-9_-]{11}$/.test(yid) && !/^BV1[0-9A-Za-z]{8}$/.test(yid) ? 'https://youtu.be/' + yid + (tParam ? '?t=' + encodeURIComponent(tParam) : '') : '';}if (/(^|\\.)bilibili\\.com$/i.test(host)) {if (params.getAll('p').length > 1) return '';var isDyn = host === 't.bilibili.com' || _BD.test(path);if (!isDyn) {var bg = path.match(/^\\/(?:[A-Za-z]{2,3}(?:-[A-Za-z0-9]{2,8}){0,2}\\/)?((?:bangumi\\/play\\/(?:ep|ss)|cheese\\/play\\/ep)[1-9]\\d{0,19})\\/?$/i);if (bg) return 'https://www.bilibili.com/' + bg[1].toLowerCase();}var bvm = !isDyn ? path.match(/^\\/(?:[A-Za-z]{2,3}(?:-[A-Za-z0-9]{2,8}){0,2}\\/)?(?:video\\/)?(BV1[0-9A-Za-z]{9}|av[1-9]\\d{0,19})(?:\\/p=([1-9]\\d{0,3}))?\\/?$/i) : null;if (bvm && /^bv/i.test(bvm[1]) && bvm[1].slice(0, 3) !== 'BV1') bvm = null;var rawBid = bvm ? bvm[1] : ((isDyn || /^\\/(?:[A-Za-z]{2,3}(?:-[A-Za-z0-9]{2,8}){0,2}\\/)?(?:list\\/watchlater|(?:festival|list|medialist|blackboard)\\/)/i.test(path)) && _hb(params) ? params.get('bvid') : '');if (!rawBid) return '';var bvid = rawBid.slice(0, 2).toLowerCase() === 'bv' ? 'BV' + rawBid.slice(2) : 'av' + rawBid.slice(2);var pathP = bvm && bvm[2] ? bvm[2] : '', queryP = params.get('p') || '';if (pathP && queryP && pathP !== queryP) return '';var pRaw = pathP || queryP, ep = _pe(pRaw);if (pRaw && pRaw !== '1' && !ep) return '';var qParts = [];if (ep) qParts.push('p=' + ep);if (tParam) qParts.push('t=' + encodeURIComponent(tParam));return 'https://www.bilibili.com/video/' + bvid + (qParts.length ? '?' + qParts.join('&') : '');}if (/(^|\\.)(bilibili\\.tv|biliintl\\.com)$/i.test(host)) {var intl = path.match(/^(?:\\/[A-Za-z]{2,3}(?:-[A-Za-z0-9]{2,8}){0,2})?\\/video\\/([1-9]\\d{0,19})\\/?$/);return intl ? 'https://www.bilibili.tv/en/video/' + intl[1] : '';}if (/(^|\\.)tiktok\\.com$/i.test(host)) {if (/^\\/(?:tiktoklite|download)\\/?$/i.test(path) || /^\\/(?:@(?:[A-Za-z0-9._-]{1,64})?\\/)?photo\\/[1-9]\\d{0,24}\\/?$/.test(path) || /^\\/(?:@[A-Za-z0-9._-]{1,64}\\/live|share\\/live\\/[1-9]\\d{0,24}|live|music)(\\/|$)/.test(path)) return '';if (/^\\/(?:@(?:[A-Za-z0-9._-]{1,64})?\\/video\\/[1-9]\\d{0,24}|share\\/video\\/[1-9]\\d{0,24}|(?:embed(?:\\/v2)?|player\\/v1)\\/[1-9]\\d{0,24}|t\\/[A-Za-z0-9_-]{1,64})\\/?$/.test(path)) return 'https://www.tiktok.com' + path.replace(/\\/$/, '');return host === 'm.tiktok.com' && /^\\/v\\/[1-9]\\d{0,24}(?:\\.html)?\\/?$/.test(path) ? 'https://m.tiktok.com' + path.replace(/\\/$/, '') : '';}if (/^(?:(?:www|m|player)\\.)?vimeo\\.com$/i.test(host)) {if (params.has('h') || /^\\/(?:(?:video|videos|manage\\/videos)\\/)?[1-9]\\d{0,19}\\/[0-9a-fA-F]{6,64}\\/?$/.test(path) || /^\\/(review|ondemand|event)(\\/|$)/.test(path)) return '';var vm = host === 'player.vimeo.com' ? path.match(/^\\/video\\/([1-9]\\d{0,19})\\/?$/) : path.match(/^\\/(?:(?:video|videos|manage\\/videos)\\/|channels\\/[A-Za-z0-9._-]{1,120}\\/|groups\\/[A-Za-z0-9._-]{1,120}\\/videos\\/|(?:album|showcase)\\/[1-9]\\d{0,19}\\/video\\/)?([1-9]\\d{0,19})\\/?$/);return vm ? 'https://vimeo.com/' + vm[1] : '';}if (/^(?:(?:www|m|web|mbasic)\\.)?(?:facebook|fb)\\.com$/i.test(host)) {if (path === '/watch' || path === '/watch/' || path === '/video.php') {var fvs = params.getAll('v');return fvs.length === 1 && /^[1-9]\\d{0,19}$/.test(fvs[0]) ? 'https://www.facebook.com/watch/?v=' + fvs[0] : '';}if (path === '/story.php') {var sf = params.getAll('story_fbid'), fid = params.getAll('id');return sf.length === 1 && fid.length === 1 && /^[1-9]\\d{0,19}$/.test(sf[0]) && /^[1-9]\\d{0,19}$/.test(fid[0]) ? 'https://www.facebook.com/story.php?story_fbid=' + sf[0] + '&id=' + fid[0] : '';}var fbm = path.match(/^\\/(?:reels?|videos|(?:[A-Za-z0-9._~-]|%[0-9A-Fa-f]{2}){1,160}\\/videos(?:\\/(?:[A-Za-z0-9._~-]|%[0-9A-Fa-f]{2}){1,160})?)\\/([1-9]\\d{0,19})\\/?$/);if (fbm) return 'https://www.facebook.com/watch/?v=' + fbm[1];return /^\\/share\\/[vr]\\/[A-Za-z0-9_-]{1,64}\\/?$/.test(path) ? 'https://www.facebook.com' + path : '';}if (/^(?:(?:www|m)\\.)?(?:douyin|iesdouyin)\\.com$/i.test(host)) {var dy = path.match(/^\\/(?:share\\/)?video\\/(\\d{10,25})\\/?$/);if (dy) return 'https://www.douyin.com/video/' + dy[1];if (/^(?:(?:www|m)\\.)?douyin\\.com$/i.test(host) && !/^\\/(?:share\\/)?(?:video|note)(\\/|$)/i.test(path)) {var mds = params.getAll('modal_id');if (mds.length === 1 && /^\\d{10,25}$/.test(mds[0])) return 'https://www.douyin.com/video/' + mds[0];}return '';}if (/^(?:(?:www|m)\\.)?(?:xiaohongshu|rednote)\\.com$/i.test(host)) {return /^\\/(?:[A-Za-z]{2,3}(?:-[A-Za-z0-9]{2,8}){0,2}\\/)?(?:explore|discovery\\/item|user\\/profile\\/[0-9a-fA-F]{24})\\/[0-9a-fA-F]{24}\\/?$/.test(path) ? fullHref : '';}if (/^(?:(?:www|m|mobile)\\.)?(?:x|twitter)\\.com$/i.test(host)) {var xm = path.match(/^\\/(?:i(?:\\/web)?\\/status|statuses|([A-Za-z0-9_]{1,15})\\/status(?:es)?)\\/([1-9]\\d{0,19})(?:\\/mediaViewer|\\/(video|photo)\\/([^/]*))?\\/?$/i);var xm3 = xm && xm[3] ? xm[3].toLowerCase() : '';if (!xm || (xm[1] && _X.test(xm[1])) || xm3 === 'photo' || (xm3 === 'video' && !/^[1-4]$/.test(xm[4] || ''))) return '';return 'https://x.com/i/status/' + xm[2] + (xm3 === 'video' && xm[4] !== '1' ? '/video/' + xm[4] : '');}if (/^(?:(?:www|m)\\.)?xiaoyuzhoufm\\.com$/i.test(host)) {var xym = path.match(/^\\/episode\\/([0-9a-fA-F]{24})\\/?$/);return xym ? 'https://www.xiaoyuzhoufm.com/episode/' + xym[1].toLowerCase() : '';}if (/^(?:(?:www|m|mobile)\\.)?ximalaya\\.com$/i.test(host)) {return _rx(path, params, 0);}if (host === 'podcasts.apple.com' || host === 'itunes.apple.com') {var apm = path.match(/^(?:\\/([A-Za-z]{2}))?\\/podcast\\/(?:[^/?#\\s<>\\x22\\x27\\x60\\[\\](){}]+\\/)?id([1-9]\\d{4,14})\\/?$/);var iv = params.getAll('i');return apm && iv.length === 1 && /^[1-9]\\d{5,19}$/.test(iv[0]) ? 'https://podcasts.apple.com/' + (apm[1] || 'us').toLowerCase() + '/podcast/id' + apm[2] + '?i=' + iv[0] : '';}if (/^(?:(?:www|m)\\.)?(?:toutiao|ixigua)\\.com$/i.test(host)) {if (/toutiao\\.com$/i.test(host)) {var ttv = path.match(/^\\/video\\/(\\d{10,25})\\/?$/);if (ttv) return 'https://www.toutiao.com/video/' + ttv[1] + '/';return /^\\/is\\/[A-Za-z0-9_-]{1,64}\\/?$/.test(path) ? 'https://' + host + path : '';}var xgv = path.match(/^\\/(?:video\\/)?(\\d{10,25})\\/?$/);return xgv ? 'https://www.ixigua.com/' + xgv[1] : '';}if (/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\\.)*(?:cctv\\.(?:com|cn)|cntv\\.cn)$/i.test(host)) {if (/^\\/(?:live|epg)(\\/|$)/i.test(path)) return '';var cd = path.match(/^\\/(\\d{4}\\/\\d{2}\\/\\d{2}\\/VIDE[A-Za-z0-9]{10,40}\\.s?html)$/);if (cd) return 'https://' + host + '/' + cd[1];var cv1 = path.match(/^\\/(?:v\\/v1\\/)?(VIDE[A-Za-z0-9]{10,40})\\.s?html$/);if (cv1) return 'https://tv.cctv.com/v/v1/' + cv1[1] + '.html';var cgv = path.match(/^\\/video\\/[A-Za-z0-9_-]{1,32}\\/([0-9a-fA-F]{32})\\/?$/);if (cgv) return 'https://app.cctv.com/special/m/livevod/index.html?guid=' + cgv[1].toLowerCase();var gs = params.getAll('guid').map(function (v) { return v.trim(); }).filter(Boolean);var ps = params.getAll('pid').map(function (v) { return v.trim(); }).filter(Boolean);var gId = gs.length === 1 && /^[0-9a-fA-F]{32}$/.test(gs[0]) ? gs[0] : (ps.length === 1 && /^[0-9a-fA-F]{32}$/.test(ps[0]) ? ps[0] : '');if (gId) return 'https://app.cctv.com/special/m/livevod/index.html?guid=' + gId.toLowerCase();var ca = path.match(/^\\/(\\d{4}\\/\\d{2}\\/\\d{2}\\/ARTI[A-Za-z0-9]{10,40}\\.s?html)$/);return ca && /^[a-z0-9]{1,24}\\.(?:cctv\\.(?:com|cn)|cntv\\.cn)$/.test(host) ? 'https://' + host + '/' + ca[1] : '';}return '';}function _tq(query) {if (!query || !_T.test(query)) return query;var parts = query.split('&'), idx = parts.length - 1;while (idx > 0 && parts[idx].indexOf('=') < 0) idx--;var seg = parts[idx], m = _T.exec(seg);if (m && !(m.index > 0 && seg.charAt(m.index - 1) === '=')) {return parts.slice(0, idx).concat([seg.slice(0, m.index)]).join('&');}for (var j = idx + 1; j < parts.length; j++) {var mj = _T.exec(parts[j]);if (mj) return parts.slice(0, j).concat(mj.index > 0 ? [parts[j].slice(0, mj.index)] : []).join('&');}return query;}function _ts(rawUrl) {if (!rawUrl || !/[%\\u00a0\\u3000]/.test(rawUrl)) return rawUrl;var m = _SW_RE.exec(rawUrl);return m && !/(:\\/\\/|https?%3a%2f%2f)/i.test(m[2]) ? m[1] : rawUrl;}function _tu(rawIn) {var trailRe = /[.,;:!?]+$/;var rawUrl = _ts(rawIn);if (!rawUrl || !_T.test(rawUrl)) return (rawUrl || '').replace(trailRe, '');var ap = rawUrl.match(_A);var safeStart = ap ? ap[0].length : 0;var hIdx = rawUrl.indexOf('#');if (hIdx >= 0) {var bh = rawUrl.slice(0, hIdx), frag = rawUrl.slice(hIdx + 1), bt = bh, trimmed = false;var qi = bh.indexOf('?');if (qi >= 0) {var rq = bh.slice(qi + 1), tq = _tq(rq);if (tq !== rq) trimmed = true;tq = tq.replace(trailRe, '');bt = tq ? bh.slice(0, qi) + '?' + tq : bh.slice(0, qi);} else {var mb = _T.exec(bh.slice(safeStart));if (mb) { trimmed = true; bt = bh.slice(0, safeStart + mb.index); }}if (trimmed && !/^(?:\\/v\\/|t=\\d|vidleaf_ep=[0-9a-f]{16})/i.test(frag)) return bt.replace(trailRe, '');var mf = _T.exec(frag);var tf = (mf ? frag.slice(0, mf.index) : frag).replace(trailRe, '');return tf ? bt + '#' + tf : bt.replace(trailRe, '');}var qIdx = rawUrl.indexOf('?');if (qIdx < 0) {var mp = _T.exec(rawUrl.slice(safeStart));return (mp ? rawUrl.slice(0, safeStart + mp.index) : rawUrl).replace(trailRe, '');}var cleanQ = _tq(rawUrl.slice(qIdx + 1)).replace(trailRe, '');return cleanQ ? rawUrl.slice(0, qIdx) + '?' + cleanQ : rawUrl.slice(0, qIdx).replace(trailRe, '');}function _us(u, depth) {if (depth || (u.protocol !== 'http:' && u.protocol !== 'https:') || u.username || u.password || u.port) return '';var h = (u.hostname || '').toLowerCase();if (!_SL.test(h)) return '';var p = u.pathname || '/', q = u.searchParams, frag = u.hash || '';if (/^\\/(?:(?:zh|en|es|ja|pt-br|zh-hant)\\/?)?$/i.test(p) && frag.indexOf('#/v/') === 0) {var fk = frag.slice(4).split('?')[0], m;if (fk.indexOf('youtube_') === 0 && /^[A-Za-z0-9_-]{11}$/.test(fk.slice(8)) && !/^BV1[0-9A-Za-z]{8}$/.test(fk.slice(8))) return 'https://www.youtube.com/watch?v=' + fk.slice(8);if ((m = fk.match(/^bilibili_(BV1[0-9A-Za-z]{9}|av[1-9]\\d{0,19})(?:_p([1-9]\\d{0,3}))?$/))) {var bp = m[2] ? Number(m[2]) : 1;return bp >= 1 && bp <= 1000 ? 'https://www.bilibili.com/video/' + m[1] + (bp > 1 ? '?p=' + bp : '') : '';}if (/^bilibili_ep[1-9]\\d{0,19}$/.test(fk)) return 'https://www.bilibili.com/bangumi/play/' + fk.slice(9);if (/^biliintl_[1-9]\\d{0,19}$/.test(fk)) return 'https://www.bilibili.tv/en/video/' + fk.slice(9);if (/^douyin_\\d{10,25}$/.test(fk)) return 'https://www.douyin.com/video/' + fk.slice(7);if (/^xiaohongshu_[0-9a-fA-F]{24}$/.test(fk)) return 'https://www.xiaohongshu.com/explore/' + fk.slice(12).toLowerCase();if (/^tiktok_[1-9]\\d{0,24}$/.test(fk)) return 'https://www.tiktok.com/@_/video/' + fk.slice(7);if (/^vimeo_[1-9]\\d{0,19}$/.test(fk)) return 'https://vimeo.com/' + fk.slice(6);if (/^facebook_[1-9]\\d{0,19}$/.test(fk)) return 'https://www.facebook.com/watch/?v=' + fk.slice(9);if ((m = fk.match(/^x_([1-9]\\d{0,19})(?:_p([2-4]))?$/))) return 'https://x.com/i/status/' + m[1] + (m[2] ? '/video/' + m[2] : '');if (/^xiaoyuzhou_[0-9a-fA-F]{24}$/.test(fk)) return 'https://www.xiaoyuzhoufm.com/episode/' + fk.slice(11).toLowerCase();if (/^ximalaya_[1-9]\\d{0,19}$/.test(fk)) return 'https://www.ximalaya.com/sound/' + fk.slice(9);if ((m = fk.match(/^applepodcasts_([1-9]\\d{4,14})_([1-9]\\d{5,19})$/))) return 'https://podcasts.apple.com/us/podcast/id' + m[1] + '?i=' + m[2];if (/^toutiao_\\d{10,25}$/.test(fk)) return 'https://www.toutiao.com/video/' + fk.slice(8) + '/';if (fk.indexOf('cctv_') === 0) {var ck = fk.slice(5);if (/^VIDE[A-Za-z0-9]{10,40}$/.test(ck)) return 'https://tv.cctv.com/v/v1/' + ck + '.html';if (/^guid_[0-9a-f]{32}$/.test(ck)) return 'https://app.cctv.com/special/m/livevod/index.html?guid=' + ck.slice(5);if ((m = ck.match(/^(arti|articctvcn|articntv)_([a-z0-9]{1,24})_(\\d{4})(\\d{2})(\\d{2})_(ARTI[A-Za-z0-9]{10,40})$/))) {return 'https://' + m[2] + '.' + (m[1] === 'arti' ? 'cctv.com' : (m[1] === 'articctvcn' ? 'cctv.cn' : 'cntv.cn')) + '/' + m[3] + '/' + m[4] + '/' + m[5] + '/' + m[6] + '.shtml';}}return '';}if (p === '/open' && q.getAll('url').length === 1) {var rawIn = (q.get('url') || '').trim();if (!rawIn || rawIn.length > 2048 || /^(?:https?:\\/\\/|\\/\\/)?(?:(?:www|m)\\.)?(?:vidleaf\\.app|getvidleaf\\.com)(?:[/?#:]|$)/i.test(rawIn)) return '';var cl = _cp(rawIn, 1);return /^https?:\\/\\//i.test(cl) && _ch(cl, 1).rank > 0 ? cl : '';}if (/^\\/(?:[a-z]{2}(?:-[A-Za-z]{2,4})?\\/)?watch\\/?$/i.test(p)) {var vs = q.getAll('v'), v0 = vs[0] || '';if (/^[A-Za-z0-9_-]{11}$/.test(v0) && !/^BV1[0-9A-Za-z]{8}$/.test(v0)) return 'https://www.youtube.com/watch?v=' + v0;if (vs.length === 1 && /^[1-9]\\d{9,19}$/.test(v0)) return 'https://www.facebook.com/watch/?v=' + v0;return '';}var ym = p.match(/^\\/(?:[a-z]{2}(?:-[A-Za-z]{2,4})?\\/)?(?:shorts|embed|live|v|e)\\/([A-Za-z0-9_-]{11})\\/?$/i);if (ym && !/^BV1[0-9A-Za-z]{8}$/.test(ym[1])) return 'https://www.youtube.com/watch?v=' + ym[1];var tm = p.match(/^\\/(?:en|zh|ja|pt-BR|zh-Hant|es)\\/transcripts\\/[a-z0-9]+(?:-[a-z0-9]+)*-([A-Za-z0-9_-]{11})\\/?$/);if (tm && !/^BV1[0-9A-Za-z]{8}$/.test(tm[1])) return 'https://www.youtube.com/watch?v=' + tm[1];var fbm = p.match(/^\\/(?:[a-z]{2}(?:-[A-Za-z]{2,4})?\\/)?(?:reel|[A-Za-z0-9._-]+\\/videos)\\/([1-9]\\d{0,19})\\/?$/);if (fbm) return 'https://www.facebook.com/watch/?v=' + fbm[1];var fbs = p.match(/^\\/(?:[a-z]{2}(?:-[A-Za-z]{2,4})?\\/)?share\\/([vr]\\/[A-Za-z0-9_-]{1,64})\\/?$/);if (fbs) return 'https://www.facebook.com/share/' + fbs[1] + '/';var dym = p.match(/^\\/(?:[a-z]{2}(?:-[A-Za-z]{2,4})?\\/)?video\\/(\\d{18,25})\\/?$/);if (dym) return 'https://www.douyin.com/video/' + dym[1];var xhsm = p.match(/^\\/(?:[a-z]{2}(?:-[A-Za-z]{2,4})?\\/)?((?:explore|discovery\\/item|user\\/profile\\/[0-9a-fA-F]{24})\\/([0-9a-fA-F]{24}))\\/?$/);if (xhsm) return 'https://www.xiaohongshu.com/' + xhsm[1].slice(0, -24) + xhsm[2].toLowerCase();var ttm = p.match(/^\\/(?:[a-z]{2}(?:-[A-Za-z]{2,4})?\\/)?@(?:[A-Za-z0-9._-]{1,64})?\\/video\\/([1-9]\\d{0,24})\\/?$/);if (ttm) return 'https://www.tiktok.com/@_/video/' + ttm[1];var xm = p.match(/^\\/(?:i(?:\\/web)?\\/status|statuses|([A-Za-z0-9_]{1,15})\\/status(?:es)?)\\/([1-9]\\d{0,19})(?:\\/mediaViewer|\\/(video|photo)\\/([^/]*))?\\/?$/i);if (xm) {var xk = (xm[3] || '').toLowerCase();if ((!xm[1] || !_X.test(xm[1])) && xk !== 'photo' && !(xk === 'video' && !/^[1-4]$/.test(xm[4] || ''))) {return 'https://x.com/i/status/' + xm[2] + (xk === 'video' && xm[4] !== '1' ? '/video/' + xm[4] : '');}}var bSub = p.replace(/^\\/[a-z]{2}(?:-[A-Za-z]{2,4})?(?=\\/)/, '');if (/^\\/(?:video\\/|bangumi\\/play\\/|cheese\\/play\\/|festival\\/|list\\/|medialist\\/|blackboard\\/)/.test(bSub) || /^\\/(?:[A-Za-z]{2,3}(?:-[A-Za-z0-9]{2,8}){0,2}\\/)?(?:video\\/)?(?:BV1[0-9A-Za-z]{9}|av[1-9]\\d{0,19})(?:\\/p=[1-9]\\d{0,3})?\\/?$/.test(p)) {var bu = new URL('https://www.bilibili.com' + bSub + (u.search || ''));bu.searchParams.delete('t');bu.searchParams.delete('start');bu.hash = '';return _rv(bu);}if (!/^\\/(?:[a-z]{2}(?:-[A-Za-z]{2,4})?\\/)?(?:open(?:\\/|$)|watch(?:\\/|$)|(?:share\\/)?(?:video|note)(?:\\/|$))/i.test(p)) {var mds = q.getAll('modal_id');if (mds.length === 1 && /^\\d{10,25}$/.test(mds[0])) return 'https://www.douyin.com/video/' + mds[0];}return '';}function _ur(rawUrl) {try {var u = new URL(rawUrl);if ((u.protocol !== 'http:' && u.protocol !== 'https:') || u.username || u.password || u.port) return '';var h = (u.hostname || '').toLowerCase(), p = u.pathname || '/', keys = null;if (h === 'security.feishu.cn' && /^\\/link\\/safety\\/?$/.test(p)) keys = ['target'];else if (/^link\\.(?:wtturl\\.cn|zhihu\\.com|juejin\\.cn)$/.test(h) || h === 'c.pc.qq.com' || h === 'weixin110.qq.com') keys = ['target', 'url', 'pfurl', 'u'];else if (h === 'link.csdn.net') keys = ['target', 'url'];else if (h === 'link.jianshu.com') keys = ['t', 'target', 'url'];else if (/^(?:(?:www|m)\\.)?weibo\\.cn$/.test(h) && /^\\/sinaurl\\/?$/.test(p)) keys = ['u', 'url', 'target', 'pfurl'];else if (/^(?:www\\.)?google\\.com$/.test(h) && /^\\/url\\/?$/.test(p)) keys = ['q', 'url'];else if (/^(?:www\\.)?youtube\\.com$/.test(h) && /^\\/redirect\\/?$/.test(p)) keys = ['q'];else if (h === 'l.facebook.com' || h === 'lm.facebook.com') keys = ['u'];else if (h === 'out.reddit.com' || h === 'ref.gamer.com.tw') keys = ['url'];else if (h === 't.umblr.com') keys = ['z'];if (!keys) return '';var vals = [];for (var i = 0; i < keys.length; i++) {var got = u.searchParams.getAll(keys[i]);for (var j = 0; j < got.length; j++) if (got[j]) vals.push(got[j].trim());}if (vals.length !== 1 || !/^https?:\\/\\//i.test(vals[0])) return '';var inner = _tu(vals[0]);if (_pr(inner)) return _pr(inner);var am = inner.match(/^https?:\\/\\/([^/?#]+)([^?#]*)/i);if (!am || /[:@\\\\]/.test(am[1])) return '';var iu = new URL(inner);if (iu.username || iu.password || iu.port) return '';var ih = (iu.hostname || '').toLowerCase();if ((ih === 'www.r.rednote.com' || ih === 'www.rednote.com') && /^\\/o\\/[A-Za-z0-9]{1,64}\\/?$/.test(iu.pathname || '')) return inner;return _rv(iu, am[2] || '') ? inner : '';} catch (_) {return '';}}function _sg(rawTok) {var re = /https?:\\/\\//gi, cuts = [], m;while ((m = re.exec(rawTok)) !== null) {if (m.index > 0 && /[0-9A-Za-z/_-]/.test(rawTok.charAt(m.index - 1))) cuts.push(m.index);}if (!cuts.length) return [_tu(rawTok)];var first = _tu(rawTok.slice(0, cuts[0]));if (_ch(first, 0).rank === 2 || _tp(first)) {var pieces = [first];for (var i = 0; i < cuts.length; i++) {var seg = _tu(rawTok.slice(cuts[i], i + 1 < cuts.length ? cuts[i + 1] : rawTok.length));if (seg) pieces.push(seg);}return pieces;}return [_tu(rawTok)];}function _sc(str) {var out = [], m;_C.lastIndex = 0;while ((m = _C.exec(str)) !== null) {var tok = m[0];while (tok) {var qh = tok.search(/[?#]/);var gm = qh >= 0 ? _G.exec(tok.slice(qh)) : null;if (gm) {var cut = qh + gm.index + gm[0].length;out = out.concat(_sg(tok.slice(0, cut)));var rest = tok.slice(cut);_C.lastIndex = 0;var rm = _C.exec(rest);tok = rm ? rm[0] : '';_C.lastIndex = m.index + m[0].length;} else {out = out.concat(_sg(tok));tok = '';}}}return out;}function _ch(rawCand, depth) {var cand = _ur(rawCand) || rawCand;if (_tp(cand)) return { url: cand, rank: 0 };var rss = _pr(cand);if (rss) return { url: rss, rank: 2 };try {var am = cand.match(/^https?:\\/\\/([^/?#]+)([^?#]*)/i);if (!am || /[:@\\\\]/.test(am[1])) return { url: cand, rank: 0 };var u = new URL(cand);var h = (u.hostname || '').toLowerCase(), p = am[2] || u.pathname || '/';if (_bd(h, p, u.searchParams)) return { url: cand, rank: 0 };var selfTarget = _us(u, depth);if (selfTarget) return { url: selfTarget, rank: 2 };if (h === 'www.r.rednote.com' || h === 'www.rednote.com') {var rnm = p.match(/^\\/o\\/([A-Za-z0-9]{1,64})\\/?$/);if (rnm) return { url: 'https://r.rednote.com/o/' + rnm[1], rank: 2 };}var canon = _cd(h, p, u.searchParams, u.hash || '');if (canon) return { url: canon, rank: 2 };var resolved = _rv(u, p);if (resolved) {if (h === 'r.rednote.com') return { url: 'https://r.rednote.com' + p.replace(/\\/$/, ''), rank: 2 };if ((h === 't.bilibili.com' || (/(^|\\.)bilibili\\.com$/i.test(h) && _BD.test(p))) && _hb(u.searchParams)) {return { url: resolved, rank: 2 };}if ((u.searchParams.has('start') || /^#?t=/i.test(u.hash || '')) && _et(u.searchParams, u.hash || '') && (/^(?:youtu\\.be)$/i.test(h) || /(^|\\.)(youtube|youtube-nocookie|bilibili)\\.com$/i.test(h)) && !/^https:\\/\\/www\\.bilibili\\.com\\/(?:bangumi|cheese)\\//.test(resolved)) {return { url: resolved, rank: 2 };}return { url: cand, rank: 2 };}if (_H.test(h) && h !== 'www.r.rednote.com') return { url: cand, rank: 1 };} catch (_) {}return { url: cand, rank: 0 };}function _tc(tok) {var m = String(tok || '').match(_CL);if (!m) return tok;var cand = (m[1].toLowerCase() === 'ttp://' ? 'http://' : 'https://') + tok.slice(m[0].length);var cands = _sc(cand);return cands.length && _ch(cands[0], 0).rank === 2 ? cand : tok;}function _rc(text) {if (!text) return text;if (!/\\s/.test(text)) return _tc(text);var parts = text.split(/(\\s+)/), changed = false;for (var i = 0; i < parts.length; i += 2) {var rep = _tc(parts[i]);if (rep !== parts[i]) { parts[i] = rep; changed = true; }}return changed ? parts.join('') : text;}function _rt(rawText) {var text = _rc(rawText).replace(/(^|[^0-9A-Za-z_:/.-])(BV1[0-9A-Za-z]{9})(?=[Hh][Tt][Tt][Pp][Ss]?:\\/\\/)/g, '$1https://www.bilibili.com/video/$2 ');text = text.replace(_RS, function (_, pre, s1, s2) {return pre + (_HO.test(s1 || s2 || '') ? 'http://' : 'https://');}).replace(_RL, '$1https://').replace(_RG, function (_, pre, s) { return pre + s.toLowerCase() + '://'; }).replace(_SE, function (full, pre, sc, rh) {var col = rh.replace(/[ \\t]+/g, '');return _EH.test(col) ? pre + sc + col : full;}).replace(_RW, function (_, pre, sc) { return pre + (sc || '') + 'www.'; }).replace(_RB, '$1$2.').replace(/(^|[^0-9A-Za-z_:/.-])(BV1[0-9A-Za-z]{9})(?=[Hh][Tt][Tt][Pp][Ss]?:\\/\\/)/g, '$1https://www.bilibili.com/video/$2 ');return _rc(text);}function _cp(raw, depth) {var orig = String(raw || '').trim();if (!orig) return '';var bgm = orig.match(/(?:bilibili|biliintl):\\/\\/bangumi\\/season\\/(ep[1-9]\\d{0,19})\\/?/i);if (bgm) return 'https://www.bilibili.com/bangumi/play/ep' + bgm[1].slice(2);var dm = orig.match(/(?:bilibili|biliintl):\\/\\/video\\/(BV1[0-9A-Za-z]{9}|av[1-9]\\d{0,19}|[1-9]\\d{0,19})(?:[/?#]([A-Za-z0-9\\-._~:/?#@!$&*+,;=%]*))?/i);if (dm && (!/^bv/i.test(dm[1]) || dm[1].slice(0, 3) === 'BV1')) {var low = dm[1].toLowerCase();var vid = low.indexOf('bv') === 0 ? 'BV' + dm[1].slice(2) : (low.indexOf('av') === 0 ? 'av' + dm[1].slice(2) : 'av' + dm[1]);var qs = dm[2] ? dm[2].replace(/[.,;:!?]+$/, '').split('#')[0].replace(/^[/?]+/, '') : '';var dq = new URLSearchParams(qs);var ep = _pe(dq.get('p'));if (!ep && dq.get('h5awaken') && typeof atob === 'function') {try {var aw = dq.get('h5awaken');if (aw.indexOf('%') >= 0) aw = decodeURIComponent(aw);var b64 = aw.trim().replace(/ /g, '+').replace(/-/g, '+').replace(/_/g, '/');var dec = atob(b64 + '==='.slice((b64.length + 3) % 4));var ou = dec.charAt(0) === '{' ? (JSON.parse(dec).open_app_url || '') : (new URLSearchParams(dec.replace(/^\\?/, '')).get('open_app_url') || '');if (/^https?%3a/i.test(ou)) ou = decodeURIComponent(ou);if (ou) ep = _pe(new URL(ou).searchParams.get('p'));} catch (_) {}}return 'https://www.bilibili.com/video/' + vid + (ep ? '?p=' + ep : '');}var text = _rt(orig);var cands = _sc(text);if (cands.length) {if (cands.length > 1) {var nonPromo = cands.filter(function (c) { return !_tp(c); });if (nonPromo.length) cands = nonPromo;}var best1 = '', first = '';for (var i = 0; i < cands.length; i++) {var info = _ch(cands[i], depth);if (!first) first = info.url;if (info.rank === 2) return info.url;if (info.rank === 1 && !best1) best1 = info.url;}return best1 || first;}var bm = text.match(_BS);if (bm) {var bc = _sc('https://' + bm[1]);if (bc.length) {var bInfo = _ch(bc[0], depth);if (bInfo.rank > 0) return bInfo.url;}}var bv = orig.match(/(?:^|[^A-Za-z0-9])(BV1[0-9A-Za-z]{9})(?:(?:\\/p=|[?&]p=)([1-9]\\d{0,3}))?(?![A-Za-z0-9])/);if (bv) {var bvp = _pe(bv[2]);return 'https://www.bilibili.com/video/' + bv[1] + (bvp ? '?p=' + bvp : '');}var av = orig.match(/(?:^|[^A-Za-z0-9])av([1-9]\\d{0,19})(?:(?:\\/p=|[?&]p=)([1-9]\\d{0,3}))?(?![A-Za-z0-9])/i);if (av) {var avp = _pe(av[2]);return 'https://www.bilibili.com/video/av' + av[1] + (avp ? '?p=' + avp : '');}return orig;}function _ov(win) {var ENDPOINT = 'https://vidleaf.app/open?url=';var selected = '';try {var sel = win && win.getSelection ? String(win.getSelection()).trim() : '';if (sel && /(?:bilibili|biliintl):\\/\\/(?:video|bangumi\\/season)\\/|(?:h?ttps?|tps):\\/\\/|(?:^|\\s):\\/\\/\\S/i.test(sel)) {var candSel = _cp(sel);if (/^https?:\\/\\//i.test(candSel)) selected = candSel;}} catch (_) {}var targetUrl = selected || _rv(win.location);if (!targetUrl) {var input = win.prompt(_P);targetUrl = _cp(input);if (!targetUrl) return null;}var destination = ENDPOINT + encodeURIComponent(targetUrl);var popup = win.open(destination, '_blank', 'noopener,noreferrer');if (!popup) win.location.href = destination;return destination;}_ov(window);})();";
