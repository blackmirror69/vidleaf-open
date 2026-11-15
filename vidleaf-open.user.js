// ==UserScript==
// @name         Open in Vidleaf — YouTube & Bilibili Transcript Reader
// @name:zh-CN   在 Vidleaf 打开 — YouTube 与 B 站字幕提取阅读快捷按钮
// @namespace    https://vidleaf.app/
// @version      1.0.0
// @description  Adds a clean "Open in Vidleaf" button and Alt+V shortcut on YouTube, Bilibili, Douyin, and Xiaohongshu to read, phrase-search, and export video transcripts (SRT/TXT/Markdown) with no login.
// @description:zh-CN 在 YouTube、B 站、抖音与小红书视频页添加「在 Vidleaf 读字幕」按钮与 Alt+V 快捷键，免登录提取检索字幕并导出带时间戳的 SRT、TXT 或 Markdown 笔记。
// @author       Vidleaf
// @homepageURL  https://github.com/blackmirror69/vidleaf-open
// @supportURL   https://vidleaf.app/en/youtube-transcript
// @downloadURL  https://raw.githubusercontent.com/blackmirror69/vidleaf-open/main/vidleaf-open.user.js
// @updateURL    https://raw.githubusercontent.com/blackmirror69/vidleaf-open/main/vidleaf-open.user.js
// @license      MIT
// @match        *://*.youtube.com/*
// @match        *://*.bilibili.com/*
// @match        *://*.douyin.com/*
// @match        *://*.xiaohongshu.com/*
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
  var isChinese = /^zh\b/i.test((typeof navigator !== 'undefined' && navigator.language) || '');
  var LABEL_TEXT = isChinese ? '在 Vidleaf 读字幕' : 'Open in Vidleaf';
  var TOOLTIP_TEXT = isChinese
    ? '免登录提取字幕、搜原话并导出 SRT/TXT/Markdown (Alt+V)'
    : 'Read, search & export captions as SRT/TXT/Markdown in Vidleaf (Alt+V)';

  var dismissedForSession = false;

  /**
   * Normalizes a supported video page URL. Returns empty string on non-video pages
   * (such as home feeds or search result listings) so no button is shown unnecessarily.
   */
  function resolveVideoUrl(loc) {
    var host = (loc.hostname || '').toLowerCase();
    var path = loc.pathname || '/';
    var params = new URLSearchParams(loc.search || '');

    if (/(^|\.)youtube\.com$/i.test(host)) {
      if (path === '/watch' && params.get('v')) {
        return 'https://www.youtube.com/watch?v=' + encodeURIComponent(params.get('v'));
      }
      if (/^\/(shorts|live)\/[A-Za-z0-9_-]+/.test(path)) {
        return 'https://www.youtube.com' + path;
      }
      return '';
    }

    if (/(^|\.)bilibili\.com$/i.test(host)) {
      var bvMatch = path.match(/^\/video\/(BV[A-Za-z0-9]+|av\d+)/i);
      if (bvMatch) {
        var ep = params.get('p');
        var suffix = ep && ep !== '1' ? '?p=' + encodeURIComponent(ep) : '';
        return 'https://www.bilibili.com/video/' + bvMatch[1] + suffix;
      }
      return '';
    }

    if (/(^|\.)douyin\.com$/i.test(host)) {
      var modalId = params.get('modal_id');
      if (modalId && /^\d+$/.test(modalId)) {
        return 'https://www.douyin.com/video/' + modalId;
      }
      if (/^\/video\/\d+/.test(path)) {
        return 'https://www.douyin.com' + path;
      }
      return '';
    }

    if (/(^|\.)xiaohongshu\.com$/i.test(host)) {
      if (/^\/(explore|discovery\/item)\/[A-Za-z0-9]+/.test(path)) {
        return loc.href;
      }
      return '';
    }

    return '';
  }

  function buildVidleafHref(videoUrl) {
    return VIDLEAF_OPEN_ENDPOINT + encodeURIComponent(videoUrl);
  }

  function launchVidleaf(videoUrl) {
    if (!videoUrl) return;
    var target = buildVidleafHref(videoUrl);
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
    if (/(^|\.)youtube\.com$/i.test(host) && path === '/watch') {
      return (
        document.querySelector('ytd-watch-metadata #top-level-buttons-computed') ||
        document.querySelector('#above-the-fold #top-level-buttons-computed')
      );
    }
    if (/(^|\.)bilibili\.com$/i.test(host) && /^\/video\//i.test(path)) {
      return (
        document.querySelector('.video-toolbar-left') ||
        document.querySelector('#arc_toolbar_report .video-toolbar-left-main')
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

    // Fallback floating pill for YouTube Shorts, Douyin, Xiaohongshu, or delayed toolbar loads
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
      closeBtn.title = isChinese ? '本次会话隐藏' : 'Hide for this tab';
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
        launchVidleaf(url);
      });
    }

    window.addEventListener('keydown', function (ev) {
      if (ev.altKey && !ev.ctrlKey && !ev.metaKey && !ev.shiftKey && ev.code === 'KeyV') {
        if (isEditableTarget(document.activeElement)) return;
        var videoUrl = resolveVideoUrl(window.location);
        if (videoUrl) {
          ev.preventDefault();
          launchVidleaf(videoUrl);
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
    module.exports = { resolveVideoUrl: resolveVideoUrl, buildVidleafHref: buildVidleafHref };
  }
})();
