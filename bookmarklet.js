/**
 * Vidleaf Quick-Open Bookmarklet v1.4.0 (Readable Source + Minified Bookmark URL)
 * Homepage: https://vidleaf.app/
 * YouTube Transcript Tool (EN): https://vidleaf.app/en/youtube-transcript
 * YouTube Transcript Tool (ES): https://vidleaf.app/es/youtube-transcript
 * YouTube Transcript Tool (ZH): https://vidleaf.app/zh/youtube-transcript
 * Repository: https://github.com/blackmirror69/vidleaf-open
 * License: MIT
 *
 * Supported platforms (8 total):
 * - YouTube (youtube.com /watch, /shorts/, /live/, /embed/, music.youtube.com, youtu.be; preserves ?t=)
 * - Bilibili (bilibili.com /video/BV|av + ?p= & ?t=, /bangumi/play/ep|ss, /cheese/play/ep, ?bvid= lists, bilibili://video/, bilibili.tv, b23.tv, bili2233.cn)
 * - TikTok (tiktok.com /@user/video/<id>, /share/video/<id>, /embed/<id>, /t/<token>, m.tiktok.com/v/<id>, vm.tiktok.com, vt.tiktok.com)
 * - Vimeo (public vimeo.com/<id>, /channels/.../<id>, /groups/.../videos/<id>, /album|showcase/.../video/<id>, player.vimeo.com/video/<id>)
 * - Facebook (facebook.com /watch/?v=, /video.php?v=, /reel/<id>, /<page>/videos/<id>, /share/v|r/<token>, /story.php?story_fbid=&id=, fb.watch)
 * - X / Twitter (x.com & twitter.com /<user>/status/<id>, /i/status/<id>, /video/1..4, t.co)
 * - Douyin (douyin.com /video/<id>, /share/video/<id>, ?modal_id=<id>, v.douyin.com + glued share copy cleaning)
 * - Xiaohongshu / RedNote (xiaohongshu.com, rednote.com, xhslink.com, xhslink.cn + glued share copy cleaning)
 */

var VIDLEAF_HOST_RE = /(^|\.)(youtube\.com|youtu\.be|youtube-nocookie\.com|bilibili\.com|bilibili\.tv|biliintl\.com|b23\.tv|bili\.im|bili2233\.cn|tiktok\.com|vm\.tiktok\.com|vt\.tiktok\.com|vimeo\.com|facebook\.com|fb\.watch|fb\.com|douyin\.com|iesdouyin\.com|xiaohongshu\.com|rednote\.com|xhslink\.com|xhslink\.cn|x\.com|twitter\.com|t\.co)$/i;

function cleanPastedInput(raw) {
  var text = String(raw || '').trim();
  if (!text) return '';
  var trailRe = /[.,;:!?]+$/;
  function parseEp(p) {
    if (!p || !/^[1-9]\d{0,3}$/.test(p)) return '';
    var n = Number(p);
    return n >= 2 && n <= 1000 ? String(n) : '';
  }
  var dm = text.match(/bilibili:\/\/video\/(BV[0-9A-Za-z]{10}|av[1-9]\d{0,19}|[1-9]\d{0,19})(?:[/?#]([A-Za-z0-9\-._~:/?#@!$&*+,;=%]*))?/i);
  if (dm) {
    var low = dm[1].toLowerCase();
    var vid = low.indexOf('bv') === 0 ? 'BV' + dm[1].slice(2) : (low.indexOf('av') === 0 ? 'av' + dm[1].slice(2) : 'av' + dm[1]);
    var qs = dm[2] ? dm[2].replace(trailRe, '').split('#')[0].replace(/^[/?]+/, '') : '';
    var dq = new URLSearchParams(qs);
    var ep = parseEp(dq.get('p'));
    if (!ep && dq.get('h5awaken') && typeof atob === 'function') {
      try {
        var aw = dq.get('h5awaken');
        if (aw.indexOf('%') >= 0) aw = decodeURIComponent(aw);
        var b64 = aw.trim().replace(/ /g, '+').replace(/-/g, '+').replace(/_/g, '/');
        var dec = atob(b64 + '==='.slice((b64.length + 3) % 4));
        var ou = dec.charAt(0) === '{' ? (JSON.parse(dec).open_app_url || '') : (new URLSearchParams(dec.replace(/^\?/, '')).get('open_app_url') || '');
        if (/^https?%3a/i.test(ou)) ou = decodeURIComponent(ou);
        if (ou) ep = parseEp(new URL(ou).searchParams.get('p'));
      } catch (_) {}
    }
    return 'https://www.bilibili.com/video/' + vid + (ep ? '?p=' + ep : '');
  }
  var hm = text.match(/https?:\/\/[A-Za-z0-9\-._~:/?#@!$&*+,;=%]+/gi);
  if (hm) {
    var first = '';
    for (var idx = 0; idx < hm.length; idx++) {
      var cand = hm[idx].replace(trailRe, '');
      if (!first) first = cand;
      try {
        if (VIDLEAF_HOST_RE.test(new URL(cand).hostname.toLowerCase())) return cand;
      } catch (_) {}
    }
    return first;
  }
  var bm = text.match(/(?:^|[^A-Za-z0-9@:/\\.-])(?:\/\/)?((?:(?:www|m|mobile|music|player|vm|vt|web|v)\.)?(?:youtube\.com|youtu\.be|youtube-nocookie\.com|bilibili\.com|bilibili\.tv|biliintl\.com|b23\.tv|bili\.im|bili2233\.cn|tiktok\.com|vimeo\.com|facebook\.com|fb\.watch|fb\.com|douyin\.com|iesdouyin\.com|xiaohongshu\.com|rednote\.com|xhslink\.com|xhslink\.cn|x\.com|twitter\.com|t\.co)\/[A-Za-z0-9\-._~:/?#@!$&*+,;=%]+)/i);
  if (bm) return 'https://' + bm[1].replace(trailRe, '');
  var bv = text.match(/(?:^|[^A-Za-z0-9])(BV[0-9A-Za-z]{10})(?:(?:\/p=|[?&]p=)([1-9]\d{0,3}))?(?![A-Za-z0-9])/);
  if (bv) {
    var bvp = parseEp(bv[2]);
    return 'https://www.bilibili.com/video/' + bv[1] + (bvp ? '?p=' + bvp : '');
  }
  var av = text.match(/(?:^|[^A-Za-z0-9])av([1-9]\d{0,19})(?:(?:\/p=|[?&]p=)([1-9]\d{0,3}))?(?![A-Za-z0-9])/i);
  if (av) {
    var avp = parseEp(av[2]);
    return 'https://www.bilibili.com/video/av' + av[1] + (avp ? '?p=' + avp : '');
  }
  return text;
}

function openInVidleaf(win) {
  var ENDPOINT = 'https://vidleaf.app/open?url=';
  var HOST_RE = VIDLEAF_HOST_RE;
  var X_SKIP = /^(i|home|explore|search|notifications|messages|settings|compose|hashtag|tos|privacy|intent|share|safety|login|logout|signup)$/i;

  function extractSelectedUrl() {
    try {
      var sel = win.getSelection ? String(win.getSelection()).trim() : '';
      if (!sel) return '';
      if (/bilibili:\/\/video\/|https?:\/\//i.test(sel)) return cleanPastedInput(sel);
      return '';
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
      if (path === '/watch' && v) return 'https://www.youtube.com/watch?v=' + encodeURIComponent(v) + (tParam ? '&t=' + encodeURIComponent(tParam) : '');
      return /^\/(shorts|live|embed)\/[A-Za-z0-9_-]{11}\/?$/.test(path) ? 'https://www.youtube.com' + path.replace(/\/$/, '') : '';
    }
    if (host === 'youtu.be') {
      var yid = path.replace(/^\/+|\/+$/g, '');
      return /^[A-Za-z0-9_-]{11}$/.test(yid) ? 'https://youtu.be/' + yid + (tParam ? '?t=' + encodeURIComponent(tParam) : '') : '';
    }
    if (/(^|\.)bilibili\.com$/i.test(host)) {
      if (/^\/(bangumi\/play\/(ep|ss)|cheese\/play\/ep)[1-9]\d*\/?$/i.test(path)) return 'https://www.bilibili.com' + path.replace(/\/$/, '');
      var bvMatch = path.match(/^\/video\/(BV[A-Za-z0-9]{10}|av\d+)/i);
      var bvid = bvMatch ? bvMatch[1] : (/^\/(festival|list|medialist|blackboard)\//i.test(path) && /^BV[A-Za-z0-9]{10}$/.test(params.get('bvid') || '') ? params.get('bvid') : '');
      if (!bvid) return '';
      var ep = params.get('p'), qParts = [];
      if (ep && ep !== '1' && /^\d+$/.test(ep)) qParts.push('p=' + encodeURIComponent(ep));
      if (tParam) qParts.push('t=' + encodeURIComponent(tParam));
      return 'https://www.bilibili.com/video/' + bvid + (qParts.length ? '?' + qParts.join('&') : '');
    }
    if (/(^|\.)(bilibili\.tv|biliintl\.com)$/i.test(host)) {
      var intl = path.match(/\/video\/([1-9]\d{0,19})\/?$/);
      return intl ? 'https://www.bilibili.tv/en/video/' + intl[1] : '';
    }
    if (host === 'vm.tiktok.com' || host === 'vt.tiktok.com') return path.replace(/^\/+|\/+$/g, '') ? loc.href : '';
    if (/(^|\.)tiktok\.com$/i.test(host)) {
      if (/^\/(?:@(?:[A-Za-z0-9._-]{1,64})?\/)?photo\/[1-9]\d{0,24}\/?$/.test(path) || /^\/(?:@[A-Za-z0-9._-]{1,64}\/live|share\/live\/[1-9]\d{0,24}|live)(\/|$)/.test(path)) return '';
      if (/^\/(?:@(?:[A-Za-z0-9._-]{1,64})?\/video\/[1-9]\d{0,24}|share\/video\/[1-9]\d{0,24}|(?:embed(?:\/v2)?|player\/v1)\/[1-9]\d{0,24}|t\/[A-Za-z0-9_-]{1,64})\/?$/.test(path)) return 'https://www.tiktok.com' + path.replace(/\/$/, '');
      return host === 'm.tiktok.com' && /^\/v\/[1-9]\d{0,24}(?:\.html)?\/?$/.test(path) ? 'https://m.tiktok.com' + path.replace(/\/$/, '') : '';
    }
    if (/(^|\.)vimeo\.com$/i.test(host)) {
      if (params.has('h') || /^\/(?:(?:video|videos|manage\/videos)\/)?[1-9]\d{0,19}\/[0-9a-fA-F]{6,64}\/?$/.test(path) || /^\/(review|ondemand|event)(\/|$)/.test(path)) return '';
      var vm = host === 'player.vimeo.com' ? path.match(/^\/video\/([1-9]\d{0,19})\/?$/) : path.match(/^\/(?:(?:video|videos|manage\/videos)\/|channels\/[A-Za-z0-9._-]{1,120}\/|groups\/[A-Za-z0-9._-]{1,120}\/videos\/|(?:album|showcase)\/[1-9]\d{0,19}\/video\/)?([1-9]\d{0,19})\/?$/);
      return vm ? 'https://vimeo.com/' + vm[1] : '';
    }
    if (/(^|\.)facebook\.com$/i.test(host)) {
      if (path === '/watch' || path === '/watch/' || path === '/video.php') {
        var fvs = params.getAll('v');
        return fvs.length === 1 && /^[1-9]\d{0,19}$/.test(fvs[0]) ? 'https://www.facebook.com/watch/?v=' + fvs[0] : '';
      }
      if (path === '/story.php') {
        var sf = params.getAll('story_fbid'), fid = params.getAll('id');
        return sf.length === 1 && fid.length === 1 && /^[1-9]\d{0,19}$/.test(sf[0]) && /^[1-9]\d{0,19}$/.test(fid[0]) ? 'https://www.facebook.com/story.php?story_fbid=' + sf[0] + '&id=' + fid[0] : '';
      }
      var fbm = path.match(/^\/(?:reel|[A-Za-z0-9._-]+\/videos)\/([1-9]\d{0,19})\/?$/);
      if (fbm) return 'https://www.facebook.com/watch/?v=' + fbm[1];
      return /^\/share\/[vr]\/[A-Za-z0-9_-]{1,64}\/?$/.test(path) ? 'https://www.facebook.com' + path : '';
    }
    if (host === 'fb.watch') return path.replace(/^\/+|\/+$/g, '') ? loc.href : '';
    if (/(^|\.)(douyin\.com|iesdouyin\.com)$/i.test(host)) {
      var modalId = params.get('modal_id'), dy = path.match(/^\/(?:share\/)?video\/(\d+)/);
      return modalId && /^\d+$/.test(modalId) ? 'https://www.douyin.com/video/' + modalId : (dy ? 'https://www.douyin.com/video/' + dy[1] : '');
    }
    if (/(^|\.)(xiaohongshu|rednote)\.com$/i.test(host)) return /^\/(explore|discovery\/item)\/[0-9a-fA-F]{24}\/?$/.test(path) ? loc.href : '';
    if (/(^|\.)(x|twitter)\.com$/i.test(host)) {
      var xm = path.match(/^\/(?:i(?:\/web)?\/status|statuses|([A-Za-z0-9_]{1,15})\/status(?:es)?)\/([1-9]\d{0,19})(?:\/(video|photo)\/([^/]*))?\/?$/i);
      if (!xm || (xm[1] && X_SKIP.test(xm[1])) || xm[3] === 'photo' || (xm[3] === 'video' && !/^[1-4]$/.test(xm[4] || ''))) return '';
      return 'https://x.com/i/status/' + xm[2] + (xm[3] === 'video' && xm[4] !== '1' ? '/video/' + xm[4] : '');
    }
    return loc.href;
  }

  var targetUrl = extractSelectedUrl() || resolvePageVideoUrl(win.location);
  if (!targetUrl) {
    var input = win.prompt('Open in Vidleaf — paste a YouTube, Bilibili, TikTok, Vimeo, Facebook, X (Twitter), Douyin, or Xiaohongshu video URL or share text:');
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
var BOOKMARKLET_URL = "javascript:(function(){var E='https://vidleaf.app/open?url=',H=/(^|\\.)(youtube\\.com|youtu\\.be|youtube-nocookie\\.com|bilibili\\.com|bilibili\\.tv|biliintl\\.com|b23\\.tv|bili\\.im|bili2233\\.cn|tiktok\\.com|vm\\.tiktok\\.com|vt\\.tiktok\\.com|vimeo\\.com|facebook\\.com|fb\\.watch|fb\\.com|douyin\\.com|iesdouyin\\.com|xiaohongshu\\.com|rednote\\.com|xhslink\\.com|xhslink\\.cn|x\\.com|twitter\\.com|t\\.co)$/i,K=/^(i|home|explore|search|notifications|messages|settings|compose|hashtag|tos|privacy|intent|share|safety|login|logout|signup)$/i,T=/[.,;:!?]+$/;function P(v){var n=v&&/^[1-9]\\d{0,3}$/.test(v)?Number(v):0;return n>=2&&n<=1000?String(n):''}function C(x){var s=String(x||'').trim();if(!s)return'';var dm=s.match(/bilibili:\\/\\/video\\/(BV[0-9A-Za-z]{10}|av[1-9]\\d{0,19}|[1-9]\\d{0,19})(?:[/?#]([A-Za-z0-9\\-._~:/?#@!$&*+,;=%]*))?/i);if(dm){var lw=dm[1].toLowerCase(),vd=lw.indexOf('bv')===0?'BV'+dm[1].slice(2):lw.indexOf('av')===0?'av'+dm[1].slice(2):'av'+dm[1],qs=dm[2]?dm[2].replace(T,'').split('#')[0].replace(/^[/?]+/,''):'',dq=new URLSearchParams(qs),ep=P(dq.get('p'));if(!ep&&dq.get('h5awaken')&&typeof atob==='function'){try{var aw=dq.get('h5awaken');if(aw.indexOf('%')>=0)aw=decodeURIComponent(aw);var b6=aw.trim().replace(/ /g,'+').replace(/-/g,'+').replace(/_/g,'/'),dc=atob(b6+'==='.slice((b6.length+3)%4)),ou=dc.charAt(0)==='{'?(JSON.parse(dc).open_app_url||''):(new URLSearchParams(dc.replace(/^\\?/,'')).get('open_app_url')||'');if(/^https?%3a/i.test(ou))ou=decodeURIComponent(ou);if(ou)ep=P(new URL(ou).searchParams.get('p'))}catch(e){}}return'https://www.bilibili.com/video/'+vd+(ep?'?p='+ep:'')}var hm=s.match(/https?:\\/\\/[A-Za-z0-9\\-._~:/?#@!$&*+,;=%]+/gi);if(hm){var f='';for(var j=0;j<hm.length;j++){var c=hm[j].replace(T,'');if(!f)f=c;try{if(H.test(new URL(c).hostname.toLowerCase()))return c}catch(e){}}return f}var bm=s.match(/(?:^|[^A-Za-z0-9@:/\\\\.-])(?:\\/\\/)?((?:(?:www|m|mobile|music|player|vm|vt|web|v)\\.)?(?:youtube\\.com|youtu\\.be|youtube-nocookie\\.com|bilibili\\.com|bilibili\\.tv|biliintl\\.com|b23\\.tv|bili\\.im|bili2233\\.cn|tiktok\\.com|vimeo\\.com|facebook\\.com|fb\\.watch|fb\\.com|douyin\\.com|iesdouyin\\.com|xiaohongshu\\.com|rednote\\.com|xhslink\\.com|xhslink\\.cn|x\\.com|twitter\\.com|t\\.co)\\/[A-Za-z0-9\\-._~:/?#@!$&*+,;=%]+)/i);if(bm)return'https://'+bm[1].replace(T,'');var bv=s.match(/(?:^|[^A-Za-z0-9])(BV[0-9A-Za-z]{10})(?:(?:\\/p=|[?&]p=)([1-9]\\d{0,3}))?(?![A-Za-z0-9])/);if(bv){var bp=P(bv[2]);return'https://www.bilibili.com/video/'+bv[1]+(bp?'?p='+bp:'')}var av=s.match(/(?:^|[^A-Za-z0-9])av([1-9]\\d{0,19})(?:(?:\\/p=|[?&]p=)([1-9]\\d{0,3}))?(?![A-Za-z0-9])/i);if(av){var ap=P(av[2]);return'https://www.bilibili.com/video/av'+av[1]+(ap?'?p='+ap:'')}return s}var s='',u='',l=location,h=(l.hostname||'').toLowerCase(),p=l.pathname||'/',q=new URLSearchParams(l.search||''),t=q.get('t'),tp=t&&/^[0-9hms.]+$/i.test(t)?t:'';try{var g=String(getSelection()).trim();if(/bilibili:\\/\\/video\\/|https?:\\/\\//i.test(g))s=C(g)}catch(e){}if(s){u=s}else if(H.test(h)){if(/(^|\\.)(youtube\\.com|youtube-nocookie\\.com)$/i.test(h)){u=p==='/watch'&&q.get('v')?'https://www.youtube.com/watch?v='+encodeURIComponent(q.get('v'))+(tp?'&t='+encodeURIComponent(tp):''):/^\\/(shorts|live|embed)\\/[A-Za-z0-9_-]{11}\\/?$/.test(p)?'https://www.youtube.com'+p.replace(/\\/$/,''):''}else if(h==='youtu.be'){var y=p.replace(/^\\/+|\\/+$/g,'');u=/^[A-Za-z0-9_-]{11}$/.test(y)?'https://youtu.be/'+y+(tp?'?t='+encodeURIComponent(tp):''):''}else if(/(^|\\.)bilibili\\.com$/i.test(h)){if(/^\\/(bangumi\\/play\\/(ep|ss)|cheese\\/play\\/ep)[1-9]\\d*\\/?$/i.test(p)){u='https://www.bilibili.com'+p.replace(/\\/$/,'')}else{var b=p.match(/^\\/video\\/(BV[A-Za-z0-9]{10}|av\\d+)/i),bv2=b?b[1]:/^\\/(festival|list|medialist|blackboard)\\//i.test(p)&&/^BV[A-Za-z0-9]{10}$/.test(q.get('bvid')||'')?q.get('bvid'):'';if(bv2){var ep2=q.get('p'),qp=[];if(ep2&&ep2!=='1'&&/^\\d+$/.test(ep2))qp.push('p='+encodeURIComponent(ep2));if(tp)qp.push('t='+encodeURIComponent(tp));u='https://www.bilibili.com/video/'+bv2+(qp.length?'?'+qp.join('&'):'')}}}else if(/(^|\\.)(bilibili\\.tv|biliintl\\.com)$/i.test(h)){var bi=p.match(/\\/video\\/([1-9]\\d{0,19})\\/?$/);u=bi?'https://www.bilibili.tv/en/video/'+bi[1]:''}else if(h==='vm.tiktok.com'||h==='vt.tiktok.com'){u=p.replace(/^\\/+|\\/+$/g,'')?l.href:''}else if(/(^|\\.)tiktok\\.com$/i.test(h)){if(!/^\\/(?:@(?:[A-Za-z0-9._-]{1,64})?\\/)?photo\\/[1-9]\\d{0,24}\\/?$/.test(p)&&!/^\\/(?:@[A-Za-z0-9._-]{1,64}\\/live|share\\/live\\/[1-9]\\d{0,24}|live)(\\/|$)/.test(p))u=/^\\/(?:@(?:[A-Za-z0-9._-]{1,64})?\\/video\\/[1-9]\\d{0,24}|share\\/video\\/[1-9]\\d{0,24}|(?:embed(?:\\/v2)?|player\\/v1)\\/[1-9]\\d{0,24}|t\\/[A-Za-z0-9_-]{1,64})\\/?$/.test(p)?'https://www.tiktok.com'+p.replace(/\\/$/,''):h==='m.tiktok.com'&&/^\\/v\\/[1-9]\\d{0,24}(?:\\.html)?\\/?$/.test(p)?'https://m.tiktok.com'+p.replace(/\\/$/,''):''}else if(/(^|\\.)vimeo\\.com$/i.test(h)){if(!q.has('h')&&!/^\\/(?:(?:video|videos|manage\\/videos)\\/)?[1-9]\\d{0,19}\\/[0-9a-fA-F]{6,64}\\/?$/.test(p)&&!/^\\/(review|ondemand|event)(\\/|$)/.test(p)){var vm=h==='player.vimeo.com'?p.match(/^\\/video\\/([1-9]\\d{0,19})\\/?$/):p.match(/^\\/(?:(?:video|videos|manage\\/videos)\\/|channels\\/[A-Za-z0-9._-]{1,120}\\/|groups\\/[A-Za-z0-9._-]{1,120}\\/videos\\/|(?:album|showcase)\\/[1-9]\\d{0,19}\\/video\\/)?([1-9]\\d{0,19})\\/?$/);u=vm?'https://vimeo.com/'+vm[1]:''}}else if(/(^|\\.)facebook\\.com$/i.test(h)){if(p==='/watch'||p==='/watch/'||p==='/video.php'){var fv=q.getAll('v');u=fv.length===1&&/^[1-9]\\d{0,19}$/.test(fv[0])?'https://www.facebook.com/watch/?v='+fv[0]:''}else if(p==='/story.php'){var sf=q.getAll('story_fbid'),fi=q.getAll('id');u=sf.length===1&&fi.length===1&&/^[1-9]\\d{0,19}$/.test(sf[0])&&/^[1-9]\\d{0,19}$/.test(fi[0])?'https://www.facebook.com/story.php?story_fbid='+sf[0]+'&id='+fi[0]:''}else{var fm=p.match(/^\\/(?:reel|[A-Za-z0-9._-]+\\/videos)\\/([1-9]\\d{0,19})\\/?$/);u=fm?'https://www.facebook.com/watch/?v='+fm[1]:/^\\/share\\/[vr]\\/[A-Za-z0-9_-]{1,64}\\/?$/.test(p)?'https://www.facebook.com'+p:''}}else if(h==='fb.watch'){u=p.replace(/^\\/+|\\/+$/g,'')?l.href:''}else if(/(^|\\.)(douyin\\.com|iesdouyin\\.com)$/i.test(h)){var d=q.get('modal_id'),dy=p.match(/^\\/(?:share\\/)?video\\/(\\d+)/);u=d&&/^\\d+$/.test(d)?'https://www.douyin.com/video/'+d:dy?'https://www.douyin.com/video/'+dy[1]:''}else if(/(^|\\.)(xiaohongshu|rednote)\\.com$/i.test(h)){u=/^\\/(explore|discovery\\/item)\\/[0-9a-fA-F]{24}\\/?$/.test(p)?l.href:''}else if(/(^|\\.)(x|twitter)\\.com$/i.test(h)){var xm=p.match(/^\\/(?:i(?:\\/web)?\\/status|statuses|([A-Za-z0-9_]{1,15})\\/status(?:es)?)\\/([1-9]\\d{0,19})(?:\\/(video|photo)\\/([^/]*))?\\/?$/i);if(xm&&(!xm[1]||!K.test(xm[1]))&&xm[3]!=='photo'&&!(xm[3]==='video'&&!/^[1-4]$/.test(xm[4]||'')))u='https://x.com/i/status/'+xm[2]+(xm[3]==='video'&&xm[4]!=='1'?'/video/'+xm[4]:'')}else{u=l.href}}if(!u){var i=prompt('Open in Vidleaf — paste a YouTube, Bilibili, TikTok, Vimeo, Facebook, X (Twitter), Douyin, or Xiaohongshu video URL or share text:');u=C(i);if(!u)return}var r=E+encodeURIComponent(u),w=open(r,'_blank','noopener,noreferrer');if(!w)l.href=r})();";

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    openInVidleaf: openInVidleaf,
    cleanPastedInput: cleanPastedInput,
    BOOKMARKLET_URL: BOOKMARKLET_URL
  };
}
