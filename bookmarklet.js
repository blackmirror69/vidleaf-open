/**
 * Vidleaf Quick-Open Bookmarklet v1.2.0 (Readable Source + Minified Bookmark URL)
 * Homepage: https://vidleaf.app/
 * YouTube Transcript Tool (EN): https://vidleaf.app/en/youtube-transcript
 * YouTube Transcript Tool (ES): https://vidleaf.app/es/youtube-transcript
 * YouTube Transcript Tool (ZH): https://vidleaf.app/zh/youtube-transcript
 * Repository: https://github.com/blackmirror69/vidleaf-open
 * License: MIT
 *
 * Supported platforms (6 total):
 * - YouTube (youtube.com /watch, /shorts/, /live/, /embed/, music.youtube.com, youtu.be; preserves ?t=)
 * - Bilibili (bilibili.com /video/BV|av + ?p= & ?t=, /bangumi/play/ep|ss, /cheese/play/ep, ?bvid= lists, bilibili.tv, b23.tv, bili2233.cn)
 * - Facebook (facebook.com /watch/?v=, /video.php?v=, /reel/<id>, /<page>/videos/<id>, /share/v|r/<token>, fb.watch)
 * - X / Twitter (x.com & twitter.com /<user>/status/<id>, /i/status/<id>, /video/1..4, t.co)
 * - Douyin (douyin.com /video/<id>, /share/video/<id>, ?modal_id=<id>, v.douyin.com)
 * - Xiaohongshu / RedNote (xiaohongshu.com, rednote.com, xhslink.com, xhslink.cn)
 */

function openInVidleaf(win) {
  var ENDPOINT = 'https://vidleaf.app/open?url=';
  var HOST_RE = /(^|\.)(youtube\.com|youtu\.be|youtube-nocookie\.com|bilibili\.com|bilibili\.tv|biliintl\.com|b23\.tv|bili\.im|bili2233\.cn|facebook\.com|fb\.watch|douyin\.com|iesdouyin\.com|xiaohongshu\.com|rednote\.com|xhslink\.com|xhslink\.cn|x\.com|twitter\.com|t\.co)$/i;
  var X_SKIP = /^(i|home|explore|search|notifications|messages|settings|compose|hashtag|tos|privacy|intent|share|safety|login|logout|signup)$/i;

  function extractSelectedUrl() {
    try {
      var sel = win.getSelection ? String(win.getSelection()).trim() : '';
      if (!sel) return '';
      var match = sel.match(/https?:\/\/[^\s"'<>]+/i);
      return match ? match[0].replace(/[.,;:!?)]+$/, '') : '';
    } catch (_) {
      return '';
    }
  }

  function resolvePageVideoUrl(loc) {
    var host = (loc.hostname || '').toLowerCase();
    if (!HOST_RE.test(host)) return '';

    var path = loc.pathname || '/';
    var params = new URLSearchParams(loc.search || '');
    var t = params.get('t');
    var tParam = t && /^[0-9hms.]+$/i.test(t) ? t : '';

    if (/(^|\.)(youtube\.com|youtube-nocookie\.com)$/i.test(host)) {
      var v = params.get('v');
      if (path === '/watch' && v) {
        return 'https://www.youtube.com/watch?v=' + encodeURIComponent(v) + (tParam ? '&t=' + encodeURIComponent(tParam) : '');
      }
      if (/^\/(shorts|live|embed)\/[A-Za-z0-9_-]{11}\/?$/.test(path)) {
        return 'https://www.youtube.com' + path.replace(/\/$/, '');
      }
      return '';
    }

    if (host === 'youtu.be') {
      var yid = path.replace(/^\/+|\/+$/g, '');
      return /^[A-Za-z0-9_-]{11}$/.test(yid)
        ? 'https://youtu.be/' + yid + (tParam ? '?t=' + encodeURIComponent(tParam) : '')
        : '';
    }

    if (/(^|\.)bilibili\.com$/i.test(host)) {
      if (/^\/(bangumi\/play\/(ep|ss)|cheese\/play\/ep)[1-9]\d*\/?$/i.test(path)) {
        return 'https://www.bilibili.com' + path.replace(/\/$/, '');
      }
      var bvMatch = path.match(/^\/video\/(BV[A-Za-z0-9]{10}|av\d+)/i);
      var bvid = bvMatch ? bvMatch[1] : (/^\/(festival|list|medialist|blackboard)\//i.test(path) && /^BV[A-Za-z0-9]{10}$/.test(params.get('bvid') || '') ? params.get('bvid') : '');
      if (bvid) {
        var ep = params.get('p');
        var qParts = [];
        if (ep && ep !== '1' && /^\d+$/.test(ep)) qParts.push('p=' + encodeURIComponent(ep));
        if (tParam) qParts.push('t=' + encodeURIComponent(tParam));
        return 'https://www.bilibili.com/video/' + bvid + (qParts.length ? '?' + qParts.join('&') : '');
      }
      return '';
    }

    if (/(^|\.)(bilibili\.tv|biliintl\.com)$/i.test(host)) {
      var intl = path.match(/\/video\/([1-9]\d{0,19})\/?$/);
      return intl ? 'https://www.bilibili.tv/en/video/' + intl[1] : '';
    }

    if (/(^|\.)facebook\.com$/i.test(host)) {
      if (path === '/watch' || path === '/watch/' || path === '/video.php') {
        var fvs = params.getAll('v');
        return fvs.length === 1 && /^[1-9]\d{0,19}$/.test(fvs[0]) ? 'https://www.facebook.com/watch/?v=' + fvs[0] : '';
      }
      var fbm = path.match(/^\/(?:reel|[A-Za-z0-9._-]+\/videos)\/([1-9]\d{0,19})\/?$/);
      if (fbm) return 'https://www.facebook.com/watch/?v=' + fbm[1];
      if (/^\/share\/[vr]\/[A-Za-z0-9_-]{1,64}\/?$/.test(path)) return 'https://www.facebook.com' + path;
      return '';
    }

    if (host === 'fb.watch') {
      return path.replace(/^\/+|\/+$/g, '') ? loc.href : '';
    }

    if (/(^|\.)(douyin\.com|iesdouyin\.com)$/i.test(host)) {
      var modalId = params.get('modal_id');
      if (modalId && /^\d+$/.test(modalId)) return 'https://www.douyin.com/video/' + modalId;
      var dy = path.match(/^\/(?:share\/)?video\/(\d+)/);
      return dy ? 'https://www.douyin.com/video/' + dy[1] : '';
    }

    if (/(^|\.)(xiaohongshu|rednote)\.com$/i.test(host)) {
      return /^\/(explore|discovery\/item)\/[0-9a-fA-F]{24}\/?$/.test(path) ? loc.href : '';
    }

    if (/(^|\.)(x|twitter)\.com$/i.test(host)) {
      var xm = path.match(/^\/(?:i(?:\/web)?\/status|statuses|([A-Za-z0-9_]{1,15})\/status(?:es)?)\/([1-9]\d{0,19})(?:\/(video|photo)\/([^/]*))?\/?$/i);
      if (!xm || (xm[1] && X_SKIP.test(xm[1])) || xm[3] === 'photo') return '';
      if (xm[3] === 'video' && !/^[1-4]$/.test(xm[4] || '')) return '';
      var vIdx = xm[3] === 'video' && xm[4] !== '1' ? '/video/' + xm[4] : '';
      return 'https://x.com/i/status/' + xm[2] + vIdx;
    }

    return loc.href;
  }

  var targetUrl = extractSelectedUrl() || resolvePageVideoUrl(win.location);
  if (!targetUrl) {
    var input = win.prompt('Open in Vidleaf — paste a YouTube, Bilibili, Facebook, X (Twitter), Douyin, or Xiaohongshu video URL:');
    if (!input || !input.trim()) return null;
    targetUrl = input.trim();
  }

  var destination = ENDPOINT + encodeURIComponent(targetUrl);
  var popup = win.open(destination, '_blank', 'noopener,noreferrer');
  if (!popup) {
    win.location.href = destination;
  }
  return destination;
}

/**
 * Minified one-line Bookmarklet URL (ready to drag or paste as a browser bookmark URL):
 */
var BOOKMARKLET_URL = "javascript:(function(){var E='https://vidleaf.app/open?url=',H=/(^|\\.)(youtube\\.com|youtu\\.be|youtube-nocookie\\.com|bilibili\\.com|bilibili\\.tv|biliintl\\.com|b23\\.tv|bili\\.im|bili2233\\.cn|facebook\\.com|fb\\.watch|douyin\\.com|iesdouyin\\.com|xiaohongshu\\.com|rednote\\.com|xhslink\\.com|xhslink\\.cn|x\\.com|twitter\\.com|t\\.co)$/i,K=/^(i|home|explore|search|notifications|messages|settings|compose|hashtag|tos|privacy|intent|share|safety|login|logout|signup)$/i,s='',u='',l=location,h=(l.hostname||'').toLowerCase(),p=l.pathname||'/',q=new URLSearchParams(l.search||''),t=q.get('t'),tp=t&&/^[0-9hms.]+$/i.test(t)?t:'';try{var m=String(getSelection()).trim().match(/https?:\\/\\/[^\\s\"'<>]+/i);if(m)s=m[0].replace(/[.,;:!?)]+$/,'')}catch(e){}if(s){u=s}else if(H.test(h)){if(/(^|\\.)(youtube\\.com|youtube-nocookie\\.com)$/i.test(h)){u=p==='/watch'&&q.get('v')?'https://www.youtube.com/watch?v='+encodeURIComponent(q.get('v'))+(tp?'&t='+encodeURIComponent(tp):''):/^\\/(shorts|live|embed)\\/[A-Za-z0-9_-]{11}\\/?$/.test(p)?'https://www.youtube.com'+p.replace(/\\/$/,''):''}else if(h==='youtu.be'){var y=p.replace(/^\\/+|\\/+$/g,'');u=/^[A-Za-z0-9_-]{11}$/.test(y)?'https://youtu.be/'+y+(tp?'?t='+encodeURIComponent(tp):''):''}else if(/(^|\\.)bilibili\\.com$/i.test(h)){if(/^\\/(bangumi\\/play\\/(ep|ss)|cheese\\/play\\/ep)[1-9]\\d*\\/?$/i.test(p)){u='https://www.bilibili.com'+p.replace(/\\/$/,'')}else{var b=p.match(/^\\/video\\/(BV[A-Za-z0-9]{10}|av\\d+)/i),bv=b?b[1]:/^\\/(festival|list|medialist|blackboard)\\//i.test(p)&&/^BV[A-Za-z0-9]{10}$/.test(q.get('bvid')||'')?q.get('bvid'):'';if(bv){var ep=q.get('p'),qp=[];if(ep&&ep!=='1'&&/^\\d+$/.test(ep))qp.push('p='+encodeURIComponent(ep));if(tp)qp.push('t='+encodeURIComponent(tp));u='https://www.bilibili.com/video/'+bv+(qp.length?'?'+qp.join('&'):'')}}}else if(/(^|\\.)(bilibili\\.tv|biliintl\\.com)$/i.test(h)){var bi=p.match(/\\/video\\/([1-9]\\d{0,19})\\/?$/);u=bi?'https://www.bilibili.tv/en/video/'+bi[1]:''}else if(/(^|\\.)facebook\\.com$/i.test(h)){if(p==='/watch'||p==='/watch/'||p==='/video.php'){var fv=q.getAll('v');u=fv.length===1&&/^[1-9]\\d{0,19}$/.test(fv[0])?'https://www.facebook.com/watch/?v='+fv[0]:''}else{var fm=p.match(/^\\/(?:reel|[A-Za-z0-9._-]+\\/videos)\\/([1-9]\\d{0,19})\\/?$/);u=fm?'https://www.facebook.com/watch/?v='+fm[1]:/^\\/share\\/[vr]\\/[A-Za-z0-9_-]{1,64}\\/?$/.test(p)?'https://www.facebook.com'+p:''}}else if(h==='fb.watch'){u=p.replace(/^\\/+|\\/+$/g,'')?l.href:''}else if(/(^|\\.)(douyin\\.com|iesdouyin\\.com)$/i.test(h)){var d=q.get('modal_id'),dy=p.match(/^\\/(?:share\\/)?video\\/(\\d+)/);u=d&&/^\\d+$/.test(d)?'https://www.douyin.com/video/'+d:dy?'https://www.douyin.com/video/'+dy[1]:''}else if(/(^|\\.)(xiaohongshu|rednote)\\.com$/i.test(h)){u=/^\\/(explore|discovery\\/item)\\/[0-9a-fA-F]{24}\\/?$/.test(p)?l.href:''}else if(/(^|\\.)(x|twitter)\\.com$/i.test(h)){var xm=p.match(/^\\/(?:i(?:\\/web)?\\/status|statuses|([A-Za-z0-9_]{1,15})\\/status(?:es)?)\\/([1-9]\\d{0,19})(?:\\/(video|photo)\\/([^/]*))?\\/?$/i);if(xm&&(!xm[1]||!K.test(xm[1]))&&xm[3]!=='photo'&&!(xm[3]==='video'&&!/^[1-4]$/.test(xm[4]||'')))u='https://x.com/i/status/'+xm[2]+(xm[3]==='video'&&xm[4]!=='1'?'/video/'+xm[4]:'')}else{u=l.href}}if(!u){var i=prompt('Open in Vidleaf — paste a YouTube, Bilibili, Facebook, X (Twitter), Douyin, or Xiaohongshu video URL:');if(!i||!i.trim())return;u=i.trim()}var r=E+encodeURIComponent(u),w=open(r,'_blank','noopener,noreferrer');if(!w)l.href=r})();";

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { openInVidleaf: openInVidleaf, BOOKMARKLET_URL: BOOKMARKLET_URL };
}
