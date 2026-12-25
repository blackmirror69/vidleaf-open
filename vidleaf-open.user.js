// ==UserScript==
// @name         Open in Vidleaf — YouTube, Bilibili, TikTok, Apple Podcasts & 14-Site Transcript Reader
// @name:zh-CN   在 Vidleaf 打开 — YouTube、B 站、小宇宙、喜马拉雅、播客与 14 平台字幕逐字稿阅读按钮
// @name:zh-TW   在 Vidleaf 開啟 — YouTube、Bilibili、Apple Podcasts 等 14 平台字幕與逐字稿閱讀按鈕
// @name:ja      Vidleaf で開く — YouTube・Bilibili・TikTok・Apple Podcasts 等14サイト字幕リーダー
// @name:pt-BR   Abrir no Vidleaf — Leitor de Transcrições para YouTube, Bilibili, TikTok, Podcasts e 14 Sites
// @name:es      Abrir en Vidleaf — Lector de Transcripciones para YouTube, Bilibili, TikTok, Podcasts y 14 Sitios
// @namespace    https://vidleaf.app/
// @version      1.7.0
// @description  Adds a clean "Open in Vidleaf" button and Alt+V / Alt+Shift+V shortcuts across YouTube, Bilibili, TikTok, Vimeo, Facebook, X, Douyin, Xiaohongshu, Xiaoyuzhou, Ximalaya, Apple Podcasts, Toutiao/Xigua, CCTV, and Filmot video pages to read, search, summarize, and export transcripts (SRT/TXT/Markdown).
// @description:zh-CN 在 YouTube、B 站、TikTok、Vimeo、Facebook、X、抖音、小红书、小宇宙、喜马拉雅、Apple Podcasts、今日头条/西瓜视频与央视网添加「在 Vidleaf 读字幕」按钮与 Alt+V / Alt+Shift+V 快捷键，提取检索字幕或播客逐字稿并导出 SRT、TXT、Markdown。
// @description:zh-TW 在 YouTube、Bilibili、TikTok、Vimeo、Facebook、X、抖音、小紅書、小宇宙、喜馬拉雅、Apple Podcasts、今日頭條/西瓜視頻與央視網加入「在 Vidleaf 讀字幕」按鈕與 Alt+V / Alt+Shift+V 快捷鍵，擷取檢索字幕或逐字稿並匯出 SRT、TXT、Markdown。
// @description:ja    YouTube・Bilibili・TikTok・Vimeo・Facebook・X・抖音・小紅書・小宇宙・喜馬拉雅・Apple Podcasts・今日頭条/西瓜動画・CCTVページに「Vidleaf で字幕を読む」ボタンと Alt+V / Alt+Shift+V ショートカットを追加し、字幕・文字起こしの検索・要約・SRT/TXT/Markdown出力を行えます。
// @description:pt-BR Adiciona o botão "Abrir no Vidleaf" e atalhos Alt+V / Alt+Shift+V no YouTube, Bilibili, TikTok, Vimeo, Facebook, X, Douyin, Xiaohongshu, Xiaoyuzhou, Ximalaya, Apple Podcasts, Toutiao/Xigua e CCTV para ler, pesquisar, resumir e exportar transcrições em SRT, TXT ou Markdown.
// @description:es    Añade el botón "Abrir en Vidleaf" y atajos Alt+V / Alt+Shift+V en YouTube, Bilibili, TikTok, Vimeo, Facebook, X, Douyin, Xiaohongshu, Xiaoyuzhou, Ximalaya, Apple Podcasts, Toutiao/Xigua y CCTV para leer, buscar citas, resumir y exportar transcripciones en SRT, TXT o Markdown.
// @author       Vidleaf
// @homepageURL  https://github.com/blackmirror69/vidleaf-open
// @supportURL   https://vidleaf.app/en/youtube-transcript
// @downloadURL  https://raw.githubusercontent.com/blackmirror69/vidleaf-open/main/vidleaf-open.user.js
// @updateURL    https://raw.githubusercontent.com/blackmirror69/vidleaf-open/main/vidleaf-open.user.js
// @license      MIT
// @match        *://*.youtube.com/*
// @match        *://youtube.com/*
// @match        *://filmot.com/video/*
// @match        *://www.filmot.com/video/*
// @match        *://filmot.com/sidebyside/*
// @match        *://www.filmot.com/sidebyside/*
// @match        *://*.bilibili.com/*
// @match        *://*.bilibili.tv/*
// @match        *://*.tiktok.com/*
// @match        *://*.vimeo.com/*
// @match        *://vimeo.com/*
// @match        *://*.facebook.com/*
// @match        *://*.douyin.com/*
// @match        *://jingxuan.douyin.com/m/video/*
// @match        *://*.iesdouyin.com/xg/video/*
// @match        *://iesdouyin.com/xg/video/*
// @match        *://*.xiaohongshu.com/*
// @match        *://*.rednote.com/*
// @match        *://*.x.com/*
// @match        *://*.twitter.com/*
// @match        *://*.xiaoyuzhoufm.com/*
// @match        *://*.ximalaya.com/*
// @match        *://*.ximalaya.com/gatekeeper/podcast-share/sound/*
// @match        *://podcasts.apple.com/*
// @match        *://*.toutiao.com/*
// @match        *://*.ixigua.com/*
// @match        *://*.cctv.com/*
// @match        *://*.cntv.cn/*
// @grant        GM_registerMenuCommand
// @grant        GM_openInTab
// @run-at       document-idle
// ==/UserScript==

(function () {
  'use strict';

  var VIDLEAF_OPEN_ENDPOINT = 'https://vidleaf.app/open?url=';
  var BTN_ID = 'vidleaf-quick-open-btn';
  var FLOAT_ID = 'vidleaf-quick-open-float';
  var STYLE_ID = 'vidleaf-quick-open-style';
  var SHORT_HOST_RE = /^(?:b23\.tv|bili\.im|bili2233\.cn|vm\.tiktok\.com|vt\.tiktok\.com|fb\.watch|v\.douyin\.com|t\.co|v\.ixigua\.com|r\.rednote\.com|(?:www\.)?(?:xhslink\.(?:com|cn)|xima\.tv))$/i;
  var X_SKIP_HANDLES = /^(i|home|explore|search|notifications|messages|settings|compose|hashtag|tos|privacy|intent|share|safety|login|logout|signup|account|admin|api|static)$/i;
  var XM_RESERVED_SLUGS = /^(sound|album|albums|zhubo|selfshare|channel|revision|m-revision|jt|mobile|mobile-playpage|v1|v2|v3|tracks|download|search|live|ting|my|discovery|explore)$/;

  function detectLocale(rawLang) {
    var navLang = String(rawLang || 'en').toLowerCase();
    if (/^zh-(hant|tw|hk|mo)/.test(navLang)) return 'zh-Hant';
    if (/^zh\b/.test(navLang)) return 'zh-CN';
    if (/^ja\b/.test(navLang)) return 'ja';
    if (/^pt\b/.test(navLang)) return 'pt-BR';
    if (/^es\b/.test(navLang)) return 'es';
    return 'en';
  }

  var locale = detectLocale((typeof navigator !== 'undefined' && navigator.language) || 'en');

  var COPY = {
    'zh-CN': {
      label: '在 Vidleaf 读字幕',
      summaryMenu: '在 Vidleaf 生成章节总结 (Alt+Shift+V)',
      tooltip: '免登录提取字幕、搜原话并导出 SRT/TXT/Markdown（Alt+V · 总结：Alt+Shift+V）',
      hide: '本次会话隐藏'
    },
    'zh-Hant': {
      label: '在 Vidleaf 讀字幕',
      summaryMenu: '在 Vidleaf 產生章節摘要 (Alt+Shift+V)',
      tooltip: '免登入擷取字幕、搜尋原話並匯出 SRT/TXT/Markdown（Alt+V · 摘要：Alt+Shift+V）',
      hide: '本次工作階段隱藏'
    },
    ja: {
      label: 'Vidleaf で字幕を読む',
      summaryMenu: 'Vidleaf で章立て要約を作成 (Alt+Shift+V)',
      tooltip: 'ログインなしで字幕検索・SRT/TXT/Markdown出力（Alt+V・要約：Alt+Shift+V）',
      hide: 'このタブで非表示'
    },
    'pt-BR': {
      label: 'Ler no Vidleaf',
      summaryMenu: 'Resumir no Vidleaf (Alt+Shift+V)',
      tooltip: 'Ler, pesquisar frases e exportar SRT/TXT/Markdown sem login (Alt+V · Resumo: Alt+Shift+V)',
      hide: 'Ocultar nesta aba'
    },
    es: {
      label: 'Abrir en Vidleaf',
      summaryMenu: 'Resumir en Vidleaf (Alt+Shift+V)',
      tooltip: 'Leer, buscar citas y exportar SRT/TXT/Markdown sin registro (Alt+V · Resumen: Alt+Shift+V)',
      hide: 'Ocultar en esta pestaña'
    },
    en: {
      label: 'Open in Vidleaf',
      summaryMenu: 'Summarize in Vidleaf (Alt+Shift+V)',
      tooltip: 'Read, search & export captions as SRT/TXT/Markdown in Vidleaf (Alt+V · Summary: Alt+Shift+V)',
      hide: 'Hide for this tab'
    }
  };
  var LABEL_TEXT = COPY[locale].label;
  var SUMMARY_MENU_TEXT = COPY[locale].summaryMenu;
  var TOOLTIP_TEXT = COPY[locale].tooltip;
  var HIDE_TEXT = COPY[locale].hide;

  var dismissedForSession = false;

  function parseBiliEp(p) {
    if (!p || !/^[1-9]\d{0,3}$/.test(p)) return '';
    var n = Number(p);
    return n >= 2 && n <= 1000 ? String(n) : '';
  }

  function resolveXimalayaTrack(path, params, depth) {
    var sm = path.match(/^\/(?:selfshare\/|gatekeeper\/podcast-share\/|[1-9]\d{0,19}\/)?sound\/([1-9]\d{0,19})\/?$/);
    if (sm) return 'https://www.ximalaya.com/sound/' + sm[1];
    var cm = path.match(/^\/([a-z][a-z0-9_-]{1,31})\/([1-9]\d{0,19})\/([1-9]\d{0,19})\/?$/);
    if (cm && !XM_RESERVED_SLUGS.test(cm[1])) return 'https://www.ximalaya.com/sound/' + cm[3];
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

  /**
   * Normalizes a supported video or podcast episode page URL across 13 web domains.
   * Returns empty string on non-video/show/album/live/article pages so no button is shown unnecessarily.
   */
  function resolveVideoUrl(loc) {
    var host = ((loc && loc.hostname) || '').toLowerCase();
    var path = (loc && loc.pathname) || '/';
    var search = (loc && loc.search) || '';
    var fullHref = (loc && loc.href) || ('https://' + host + path + search);
    if (SHORT_HOST_RE.test(host)) {
      return (host === 'r.rednote.com' ? /^\/o\/[A-Za-z0-9]{1,64}\/?$/.test(path) : Boolean(path.replace(/^\/+|\/+$/g, ''))) ? fullHref : '';
    }
    var params = new URLSearchParams(search);
    var t = params.get('t');
    var tParam = t && /^[0-9hms.]+$/i.test(t) ? t : '';

    if (/(^|\.)(youtube\.com|youtube-nocookie\.com)$/i.test(host)) {
      var v = params.get('v');
      if ((path === '/watch' || path === '/watch/') && v && /^[A-Za-z0-9_-]{11}$/.test(v) && !/^BV1[0-9A-Za-z]{8}$/.test(v)) {
        return 'https://www.youtube.com/watch?v=' + v + (tParam ? '&t=' + encodeURIComponent(tParam) : '');
      }
      if (/^\/(shorts|live|embed|v|e)\/[A-Za-z0-9_-]{11}\/?$/.test(path)) {
        return 'https://www.youtube.com' + path.replace(/\/$/, '');
      }
      if (/^(?:(?:www|m)\.)?youtube\.com$/i.test(host) && !params.has('v')) {
        var ybm = path.match(/^\/([A-Za-z0-9_-]{11})\/?$/);
        if (ybm && /[A-Z0-9_-]/.test(ybm[1]) && !/^BV1[0-9A-Za-z]{8}$/.test(ybm[1])) {
          return 'https://www.youtube.com/watch?v=' + ybm[1];
        }
      }
      return '';
    }

    if (/^(?:www\.)?filmot\.com$/i.test(host)) {
      if (/(?:^|\/)(?:\.\.|%2e%2e)(?:\/|$)/i.test(path)) return '';
      var fm = path.match(/^\/(?:video|sidebyside)\/([A-Za-z0-9_-]{11})(?:\/[^\\]*)?$/);
      return fm && !/^BV1[0-9A-Za-z]{8}$/.test(fm[1]) ? 'https://www.youtube.com/watch?v=' + fm[1] : '';
    }

    if (host === 'youtu.be') {
      var yid = path.replace(/^\/+|\/+$/g, '');
      return /^[A-Za-z0-9_-]{11}$/.test(yid) && !/^BV1[0-9A-Za-z]{8}$/.test(yid)
        ? 'https://youtu.be/' + yid + (tParam ? '?t=' + encodeURIComponent(tParam) : '')
        : '';
    }

    if (/(^|\.)bilibili\.com$/i.test(host)) {
      var bg = path.match(/^\/(?:[A-Za-z]{2,3}(?:-[A-Za-z0-9]{2,8}){0,2}\/)?((?:bangumi\/play\/(?:ep|ss)|cheese\/play\/ep)[1-9]\d{0,19})\/?$/i);
      if (bg) return 'https://www.bilibili.com/' + bg[1].toLowerCase();
      var bvMatch = path.match(/^\/(?:[A-Za-z]{2,3}(?:-[A-Za-z0-9]{2,8}){0,2}\/)?(?:video\/)?(BV1[0-9A-Za-z]{9}|av[1-9]\d{0,19})(?:\/p=([1-9]\d{0,3}))?\/?$/i);
      if (bvMatch && /^bv/i.test(bvMatch[1]) && bvMatch[1].slice(0, 3) !== 'BV1') bvMatch = null;
      var rawBid = bvMatch
        ? bvMatch[1]
        : (/^\/(?:[A-Za-z]{2,3}(?:-[A-Za-z0-9]{2,8}){0,2}\/)?(?:list\/watchlater|(?:festival|list|medialist|blackboard)\/)/i.test(path) && /^BV1[0-9A-Za-z]{9}$/.test(params.get('bvid') || '')
          ? params.get('bvid')
          : '');
      if (!rawBid) return '';
      var bvid = rawBid.slice(0, 2).toLowerCase() === 'bv' ? 'BV' + rawBid.slice(2) : 'av' + rawBid.slice(2);
      var pathP = bvMatch && bvMatch[2] ? bvMatch[2] : '';
      var queryP = params.get('p') || '';
      if (pathP && queryP && pathP !== queryP) return '';
      var pRaw = pathP || queryP;
      var ep = parseBiliEp(pRaw);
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
      if (/^\/(?:@(?:[A-Za-z0-9._-]{1,64})?\/video\/[1-9]\d{0,24}|share\/video\/[1-9]\d{0,24}|(?:embed(?:\/v2)?|player\/v1)\/[1-9]\d{0,24}|t\/[A-Za-z0-9_-]{1,64})\/?$/.test(path)) {
        return 'https://www.tiktok.com' + path.replace(/\/$/, '');
      }
      if (host === 'm.tiktok.com' && /^\/v\/[1-9]\d{0,24}(?:\.html)?\/?$/.test(path)) {
        return 'https://m.tiktok.com' + path.replace(/\/$/, '');
      }
      return '';
    }

    if (/^(?:(?:www|m|player)\.)?vimeo\.com$/i.test(host)) {
      if (params.has('h') || /^\/(?:(?:video|videos|manage\/videos)\/)?[1-9]\d{0,19}\/[0-9a-fA-F]{6,64}\/?$/.test(path) || /^\/(review|ondemand|event)(\/|$)/.test(path)) return '';
      if (host === 'player.vimeo.com') {
        var pv = path.match(/^\/video\/([1-9]\d{0,19})\/?$/);
        return pv ? 'https://vimeo.com/' + pv[1] : '';
      }
      var vm = path.match(/^\/(?:(?:video|videos|manage\/videos)\/|channels\/[A-Za-z0-9._-]{1,120}\/|groups\/[A-Za-z0-9._-]{1,120}\/videos\/|(?:album|showcase)\/[1-9]\d{0,19}\/video\/)?([1-9]\d{0,19})\/?$/);
      return vm ? 'https://vimeo.com/' + vm[1] : '';
    }

    if (/^(?:(?:www|m|web|mbasic)\.)?(?:facebook|fb)\.com$/i.test(host)) {
      if (path === '/watch' || path === '/watch/' || path === '/video.php') {
        var fvs = params.getAll('v');
        return fvs.length === 1 && /^[1-9]\d{0,19}$/.test(fvs[0]) ? 'https://www.facebook.com/watch/?v=' + fvs[0] : '';
      }
      if (path === '/story.php') {
        var sf = params.getAll('story_fbid'), fid = params.getAll('id');
        return sf.length === 1 && fid.length === 1 && /^[1-9]\d{0,19}$/.test(sf[0]) && /^[1-9]\d{0,19}$/.test(fid[0])
          ? 'https://www.facebook.com/story.php?story_fbid=' + sf[0] + '&id=' + fid[0]
          : '';
      }
      var fbm = path.match(/^\/(?:reels?|videos|(?:[A-Za-z0-9._~-]|%[0-9A-Fa-f]{2}){1,160}\/videos(?:\/(?:[A-Za-z0-9._~-]|%[0-9A-Fa-f]{2}){1,160})?)\/([1-9]\d{0,19})\/?$/);
      if (fbm) return 'https://www.facebook.com/watch/?v=' + fbm[1];
      if (/^\/share\/[vr]\/[A-Za-z0-9_-]{1,64}\/?$/.test(path)) return 'https://www.facebook.com' + path;
      return '';
    }

    if (host === 'jingxuan.douyin.com') {
      var jx = path.match(/^\/m\/video\/(\d{10,25})\/?$/);
      return jx ? 'https://www.douyin.com/video/' + jx[1] : '';
    }

    if (/^(?:(?:www|m)\.)?(?:douyin|iesdouyin)\.com$/i.test(host)) {
      if (/^(?:www\.)?iesdouyin\.com$/i.test(host)) {
        var xg = path.match(/^\/xg\/video\/([1-9]\d{9,24})\/?$/);
        if (xg) return 'https://www.douyin.com/video/' + xg[1];
      }
      var dy = path.match(/^\/(?:share\/)?video\/(\d{10,25})\/?$/);
      if (dy) return 'https://www.douyin.com/video/' + dy[1];
      if (/^(?:(?:www|m)\.)?douyin\.com$/i.test(host) && !/^\/(?:share\/)?(?:video|note)(\/|$)/i.test(path)) {
        var mds = params.getAll('modal_id');
        if (mds.length === 1 && /^\d{10,25}$/.test(mds[0])) return 'https://www.douyin.com/video/' + mds[0];
      }
      return '';
    }

    if (/^(?:(?:www|m)\.)?(?:xiaohongshu|rednote)\.com$/i.test(host)) {
      if (/^\/(?:explore|discovery\/item|user\/profile\/[0-9a-fA-F]{24})\/[0-9a-fA-F]{24}\/?$/.test(path)) {
        return fullHref;
      }
      return '';
    }

    if (/^(?:(?:www|m|mobile)\.)?(?:x|twitter)\.com$/i.test(host)) {
      var xm = path.match(/^\/(?:i(?:\/web)?\/status|statuses|([A-Za-z0-9_]{1,15})\/status(?:es)?)\/([1-9]\d{0,19})(?:\/mediaViewer|\/(video|photo)\/([^/]*))?\/?$/i);
      var xmKind = xm && xm[3] ? xm[3].toLowerCase() : '';
      if (!xm || (xm[1] && X_SKIP_HANDLES.test(xm[1])) || xmKind === 'photo') return '';
      if (xmKind === 'video' && !/^[1-4]$/.test(xm[4] || '')) return '';
      var vIdx = xmKind === 'video' && xm[4] !== '1' ? '/video/' + xm[4] : '';
      return 'https://x.com/i/status/' + xm[2] + vIdx;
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
      return apm && iv.length === 1 && /^[1-9]\d{5,19}$/.test(iv[0])
        ? 'https://podcasts.apple.com/' + (apm[1] || 'us').toLowerCase() + '/podcast/id' + apm[2] + '?i=' + iv[0]
        : '';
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

  function buildVidleafHref(videoUrl, goal) {
    return VIDLEAF_OPEN_ENDPOINT + encodeURIComponent(videoUrl) + (goal === 'summary' ? '&goal=summary' : '');
  }

  function launchVidleaf(videoUrl, goal) {
    if (!videoUrl) return;
    var target = buildVidleafHref(videoUrl, goal);
    if (typeof GM_openInTab === 'function') {
      GM_openInTab(target, { active: true, insert: true });
      return;
    }
    var win = window.open(target, '_blank', 'noopener,noreferrer');
    if (!win) {
      window.location.href = target;
    }
  }

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    var style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = [
      '#' + BTN_ID + ' {',
      '  display: inline-flex;',
      '  align-items: center;',
      '  gap: 6px;',
      '  height: 36px;',
      '  padding: 0 14px;',
      '  margin-left: 8px;',
      '  border-radius: 999px;',
      '  border: 1px solid rgba(127, 127, 127, 0.28);',
      '  background: rgba(255, 255, 255, 0.92);',
      '  color: #0f172a;',
      '  font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;',
      '  font-size: 13px;',
      '  font-weight: 500;',
      '  line-height: 1;',
      '  text-decoration: none;',
      '  cursor: pointer;',
      '  white-space: nowrap;',
      '  transition: background 0.15s ease, border-color 0.15s ease;',
      '}',
      'html[dark] #' + BTN_ID + ', [data-theme="dark"] #' + BTN_ID + ' {',
      '  background: rgba(255, 255, 255, 0.1);',
      '  border-color: rgba(255, 255, 255, 0.16);',
      '  color: #f1f5f9;',
      '}',
      '#' + BTN_ID + ':hover {',
      '  background: #e0f2fe;',
      '  border-color: #38bdf8;',
      '  color: #0369a1;',
      '}',
      'html[dark] #' + BTN_ID + ':hover {',
      '  background: rgba(56, 189, 248, 0.2);',
      '  border-color: #38bdf8;',
      '  color: #bae6fd;',
      '}',
      '#' + FLOAT_ID + ' {',
      '  position: fixed;',
      '  right: 20px;',
      '  bottom: 84px;',
      '  z-index: 2147483640;',
      '  display: inline-flex;',
      '  align-items: center;',
      '  gap: 4px;',
      '  padding: 4px 6px 4px 12px;',
      '  border-radius: 999px;',
      '  background: rgba(15, 23, 42, 0.88);',
      '  color: #f8fafc;',
      '  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.22);',
      '  backdrop-filter: blur(8px);',
      '  font-family: system-ui, -apple-system, sans-serif;',
      '  font-size: 13px;',
      '}',
      '#' + FLOAT_ID + ' a {',
      '  color: #f8fafc;',
      '  text-decoration: none;',
      '  font-weight: 500;',
      '  padding-right: 4px;',
      '}',
      '#' + FLOAT_ID + ' a:hover { color: #7dd3fc; }',
      '#' + FLOAT_ID + ' button {',
      '  border: none;',
      '  background: transparent;',
      '  color: #94a3b8;',
      '  cursor: pointer;',
      '  font-size: 14px;',
      '  line-height: 1;',
      '  padding: 2px 6px;',
      '  border-radius: 999px;',
      '}',
      '#' + FLOAT_ID + ' button:hover { color: #ffffff; background: rgba(255,255,255,0.14); }'
    ].join('\n');
    (document.head || document.documentElement).appendChild(style);
  }

  function createSvgIcon() {
    var svgNS = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('width', '14');
    svg.setAttribute('height', '14');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '2');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    var p1 = document.createElementNS(svgNS, 'path');
    p1.setAttribute('d', 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z');
    var p2 = document.createElementNS(svgNS, 'polyline');
    p2.setAttribute('points', '14 2 14 8 20 8');
    var p3 = document.createElementNS(svgNS, 'line');
    p3.setAttribute('x1', '8');
    p3.setAttribute('y1', '13');
    p3.setAttribute('x2', '16');
    p3.setAttribute('y2', '13');
    var p4 = document.createElementNS(svgNS, 'line');
    p4.setAttribute('x1', '8');
    p4.setAttribute('y1', '17');
    p4.setAttribute('x2', '13');
    p4.setAttribute('y2', '17');
    svg.appendChild(p1);
    svg.appendChild(p2);
    svg.appendChild(p3);
    svg.appendChild(p4);
    return svg;
  }

  function removeWidgets() {
    var inlineBtn = document.getElementById(BTN_ID);
    if (inlineBtn && inlineBtn.parentNode) inlineBtn.parentNode.removeChild(inlineBtn);
    var floatPill = document.getElementById(FLOAT_ID);
    if (floatPill && floatPill.parentNode) floatPill.parentNode.removeChild(floatPill);
  }

  function findInlineMountTarget() {
    var host = (window.location.hostname || '').toLowerCase();
    var path = window.location.pathname || '/';
    if (/(^|\.)youtube\.com$/i.test(host) && host !== 'music.youtube.com' && path === '/watch') {
      return (
        document.querySelector('ytd-watch-metadata #top-level-buttons-computed') ||
        document.querySelector('#above-the-fold #top-level-buttons-computed')
      );
    }
    if (/(^|\.)bilibili\.com$/i.test(host) && /^\/(video|bangumi\/play|cheese\/play|list|festival|medialist)\//i.test(path)) {
      return (
        document.querySelector('.video-toolbar-left') ||
        document.querySelector('#arc_toolbar_report .video-toolbar-left-main') ||
        document.querySelector('#toolbar_module .toolbar-left')
      );
    }
    return null;
  }

  function syncUi() {
    if (typeof document === 'undefined' || !document.body) return;
    var videoUrl = resolveVideoUrl(window.location);
    if (!videoUrl) {
      removeWidgets();
      return;
    }

    injectStyles();
    var targetHref = buildVidleafHref(videoUrl);
    var inlineContainer = findInlineMountTarget();

    if (inlineContainer) {
      var floatExisting = document.getElementById(FLOAT_ID);
      if (floatExisting && floatExisting.parentNode) floatExisting.parentNode.removeChild(floatExisting);

      var btn = document.getElementById(BTN_ID);
      if (!btn) {
        btn = document.createElement('a');
        btn.id = BTN_ID;
        btn.target = '_blank';
        btn.rel = 'noopener noreferrer';
        btn.title = TOOLTIP_TEXT;
        btn.appendChild(createSvgIcon());
        var span = document.createElement('span');
        span.textContent = LABEL_TEXT;
        btn.appendChild(span);
        inlineContainer.appendChild(btn);
      }
      btn.href = targetHref;
      return;
    }

    // Fallback floating pill for YouTube Shorts, X (Twitter), Douyin, Xiaohongshu, or delayed toolbar loads
    if (dismissedForSession) return;
    var pill = document.getElementById(FLOAT_ID);
    if (!pill) {
      pill = document.createElement('div');
      pill.id = FLOAT_ID;

      var link = document.createElement('a');
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.title = TOOLTIP_TEXT;
      link.textContent = LABEL_TEXT + ' ↗';

      var closeBtn = document.createElement('button');
      closeBtn.type = 'button';
      closeBtn.title = HIDE_TEXT;
      closeBtn.textContent = '×';
      closeBtn.addEventListener('click', function (ev) {
        ev.preventDefault();
        ev.stopPropagation();
        dismissedForSession = true;
        removeWidgets();
      });

      pill.appendChild(link);
      pill.appendChild(closeBtn);
      document.body.appendChild(pill);
    }
    var anchor = pill.querySelector('a');
    if (anchor) anchor.href = targetHref;
  }

  function isEditableTarget(el) {
    if (!el) return false;
    var tag = (el.tagName || '').toUpperCase();
    return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || Boolean(el.isContentEditable);
  }

  function initBrowserHooks() {
    if (typeof GM_registerMenuCommand === 'function') {
      GM_registerMenuCommand(LABEL_TEXT + ' (Alt+V)', function () {
        var url = resolveVideoUrl(window.location) || window.location.href;
        launchVidleaf(url, 'transcript');
      });
      GM_registerMenuCommand(SUMMARY_MENU_TEXT, function () {
        var url = resolveVideoUrl(window.location) || window.location.href;
        launchVidleaf(url, 'summary');
      });
    }

    window.addEventListener('keydown', function (ev) {
      if (ev.altKey && !ev.ctrlKey && !ev.metaKey && ev.code === 'KeyV') {
        if (isEditableTarget(document.activeElement)) return;
        var videoUrl = resolveVideoUrl(window.location);
        if (videoUrl) {
          ev.preventDefault();
          launchVidleaf(videoUrl, ev.shiftKey ? 'summary' : 'transcript');
        }
      }
    });

    window.addEventListener('yt-navigate-finish', syncUi);
    window.addEventListener('popstate', syncUi);

    var lastHref = window.location.href;
    var syncTimer = null;
    var observer = new MutationObserver(function () {
      if (window.location.href !== lastHref) {
        lastHref = window.location.href;
        dismissedForSession = false;
      }
      if (syncTimer) return;
      syncTimer = setTimeout(function () {
        syncTimer = null;
        syncUi();
      }, 350);
    });

    observer.observe(document.documentElement, { childList: true, subtree: true });
    syncUi();
  }

  if (typeof window !== 'undefined' && typeof document !== 'undefined') {
    initBrowserHooks();
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
      resolveVideoUrl: resolveVideoUrl,
      buildVidleafHref: buildVidleafHref,
      detectLocale: detectLocale,
      COPY: COPY
    };
  }
})();
