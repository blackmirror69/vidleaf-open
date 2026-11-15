/**
 * Vidleaf Quick-Open Bookmarklet (Readable Source + Minified Bookmark URL)
 * Homepage: https://vidleaf.app/
 * YouTube Transcript Tool (EN): https://vidleaf.app/en/youtube-transcript
 * YouTube Transcript Tool (ZH): https://vidleaf.app/zh/youtube-transcript
 * Repository: https://github.com/blackmirror69/vidleaf-open
 * License: MIT
 *
 * Behavior:
 * 1. If the user highlighted a URL on any page, opens that URL in Vidleaf.
 * 2. If the current tab is a video page on YouTube, Bilibili, Douyin, or Xiaohongshu,
 *    normalizes the video URL and opens it via https://vidleaf.app/open?url=...
 * 3. Otherwise prompts for a video link so the bookmarklet works from any tab.
 */

function openInVidleaf(win, doc) {
  var ENDPOINT = 'https://vidleaf.app/open?url=';
  var HOST_RE = /(^|\.)(youtube\.com|youtu\.be|youtube-nocookie\.com|bilibili\.com|b23\.tv|douyin\.com|iesdouyin\.com|xiaohongshu\.com|xhslink\.com)$/i;

  function extractSelectedUrl() {
    try {
      var sel = win.getSelection ? String(win.getSelection()).trim() : '';
      if (!sel) return '';
      var match = sel.match(/https?:\/\/[^\s"'<>]+/i);
      return match ? match[0] : '';
    } catch (_) {
      return '';
    }
  }

  function resolvePageVideoUrl(loc) {
    var host = (loc.hostname || '').toLowerCase();
    if (!HOST_RE.test(host)) return '';

    var path = loc.pathname || '/';
    var params = new URLSearchParams(loc.search || '');

    // YouTube: require an actual video path (/watch?v=..., /shorts/..., /live/..., /embed/...)
    if (/(^|\.)(youtube\.com|youtube-nocookie\.com)$/i.test(host)) {
      if (path === '/watch' && params.get('v')) {
        return 'https://www.youtube.com/watch?v=' + encodeURIComponent(params.get('v'));
      }
      if (/^\/(shorts|live|embed)\/[A-Za-z0-9_-]+/.test(path)) {
        return 'https://www.youtube.com' + path;
      }
      return '';
    }

    if (host === 'youtu.be') {
      return path.length > 1 ? 'https://youtu.be' + path : '';
    }

    // Bilibili: preserve multi-part ?p= episode index when present
    if (/(^|\.)bilibili\.com$/i.test(host)) {
      var bvMatch = path.match(/^\/video\/(BV[A-Za-z0-9]+|av\d+)/i);
      if (bvMatch) {
        var p = params.get('p');
        var suffix = p && p !== '1' ? '?p=' + encodeURIComponent(p) : '';
        return 'https://www.bilibili.com/video/' + bvMatch[1] + suffix;
      }
      return '';
    }

    // Douyin: support both /video/<id> and feed modal ?modal_id=<id>
    if (/(^|\.)(douyin\.com|iesdouyin\.com)$/i.test(host)) {
      var modalId = params.get('modal_id');
      if (modalId && /^\d+$/.test(modalId)) {
        return 'https://www.douyin.com/video/' + modalId;
      }
      if (/^\/video\/\d+/.test(path)) {
        return 'https://www.douyin.com' + path;
      }
      return '';
    }

    // Xiaohongshu & short links (b23.tv, xhslink.com): preserve full URL including tokens
    if (/(^|\.)xiaohongshu\.com$/i.test(host)) {
      return /^\/(explore|discovery\/item)\/[A-Za-z0-9]+/.test(path) ? loc.href : '';
    }

    return loc.href;
  }

  var targetUrl = extractSelectedUrl() || resolvePageVideoUrl(win.location);
  if (!targetUrl) {
    var input = win.prompt('Open in Vidleaf — paste a YouTube, Bilibili, Douyin, or Xiaohongshu video URL:');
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
var BOOKMARKLET_URL = "javascript:(function(){var E='https://vidleaf.app/open?url=',H=/(^|\\.)(youtube\\.com|youtu\\.be|youtube-nocookie\\.com|bilibili\\.com|b23\\.tv|douyin\\.com|iesdouyin\\.com|xiaohongshu\\.com|xhslink\\.com)$/i,s='',u='',l=location,h=(l.hostname||'').toLowerCase(),p=l.pathname||'/',q=new URLSearchParams(l.search||'');try{var m=String(getSelection()).trim().match(/https?:\\/\\/[^\\s\"'<>]+/i);if(m)s=m[0]}catch(e){}if(s){u=s}else if(H.test(h)){if(/(^|\\.)(youtube\\.com|youtube-nocookie\\.com)$/i.test(h)){u=p==='/watch'&&q.get('v')?'https://www.youtube.com/watch?v='+encodeURIComponent(q.get('v')):/^\\/(shorts|live|embed)\\/[A-Za-z0-9_-]+/.test(p)?'https://www.youtube.com'+p:''}else if(h==='youtu.be'){u=p.length>1?'https://youtu.be'+p:''}else if(/(^|\\.)bilibili\\.com$/i.test(h)){var b=p.match(/^\\/video\\/(BV[A-Za-z0-9]+|av\\d+)/i);if(b){var ep=q.get('p');u='https://www.bilibili.com/video/'+b[1]+(ep&&ep!=='1'?'?p='+encodeURIComponent(ep):'')}}else if(/(^|\\.)(douyin\\.com|iesdouyin\\.com)$/i.test(h)){var d=q.get('modal_id');u=d&&/^\\d+$/.test(d)?'https://www.douyin.com/video/'+d:/^\\/video\\/\\d+/.test(p)?'https://www.douyin.com'+p:''}else if(/(^|\\.)xiaohongshu\\.com$/i.test(h)){u=/^\\/(explore|discovery\\/item)\\/[A-Za-z0-9]+/.test(p)?l.href:''}else{u=l.href}}if(!u){var i=prompt('Open in Vidleaf — paste a YouTube, Bilibili, Douyin, or Xiaohongshu video URL:');if(!i||!i.trim())return;u=i.trim()}var t=E+encodeURIComponent(u),w=open(t,'_blank','noopener,noreferrer');if(!w)l.href=t})();";

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { openInVidleaf: openInVidleaf, BOOKMARKLET_URL: BOOKMARKLET_URL };
}
