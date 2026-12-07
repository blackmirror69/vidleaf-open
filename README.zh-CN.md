# Open in Vidleaf — 视频字幕一键提取书签脚本、油猴脚本与 Obsidian 引文模板

[English](./README.md) | **简体中文** | [更新日志](./CHANGELOG.md)

轻量、零后台权限的浏览器快捷脚本与 Obsidian 视频引文笔记模板，支持在观看 **YouTube**、**B 站（Bilibili）**、**TikTok**、**Vimeo**、**Facebook（视频与 Reels）**、**X（Twitter）**、**抖音** 与 **小红书（RedNote）** 等 **8 大平台**视频时，一键跳转至 **[Vidleaf 视频字幕阅读工作台](https://vidleaf.app/)**（[English](https://vidleaf.app/en/) · [Español](https://vidleaf.app/es/) · [繁體中文](https://vidleaf.app/zh-Hant/) · [日本語](https://vidleaf.app/ja/) · [Português](https://vidleaf.app/pt-BR/)）。

- **YouTube 字幕提取与时间戳导出专页（中文）**：[https://vidleaf.app/zh/youtube-transcript](https://vidleaf.app/zh/youtube-transcript)
- **Free YouTube Transcript & Subtitle Extractor (English)**：[https://vidleaf.app/en/youtube-transcript](https://vidleaf.app/en/youtube-transcript)
- **Extractor de Subtítulos de YouTube (Español)**：[https://vidleaf.app/es/youtube-transcript](https://vidleaf.app/es/youtube-transcript)

对于带有现成字幕的视频，**无需登录、无需安装浏览器常驻扩展、不设每日读取次数上限**即可秒速读取全文字幕，支持英文双引号精确短语检索（如 `"fair use"`）、自动携带 `?t=` 时间点跳转定位、双语对照与简繁切换，并可导出全轨或勾选相邻多行字幕一键导出为干净的 **SRT**、**TXT** 或带来源链接与时间范围的 **Markdown 引用笔记**（支持 6 种界面语言标签，适配 Obsidian、Notion 与学术文献整理）。遇到**无字幕或创作者关闭字幕**的视频时，会先清晰展示视频时长与额度说明，经确认后再按需启动语音转写与说话人区分。

## 为什么做这套轻量周边工具？

市面上的多数“YouTube / B 站字幕提取”浏览器插件需要常驻后台并申请“读取和更改您在所有网站上的数据”权限，不仅拖慢页面，平台播放器 DOM 一旦改版还经常失效。

本仓库提供四种零冗余浏览器直达方式（另附官方 AI 客户端 MCP / CLI 仓库），按日常习惯任选其一或组合使用：

| 使用方式 | 安装门槛 | 适用场景 |
| :--- | :--- | :--- |
| **1. 地址栏域名替换** | 零安装 | 电脑与手机浏览器通用：直接把视频网址里的 `youtube.com`、`bilibili.com` 或 `x.com`（`twitter.com`）改成 `vidleaf.app` 回车 |
| **2. 单行书签脚本**（[`bookmarklet.js`](./bookmarklet.js)） | 添加 1 个浏览器书签 | 适合 Chrome、Edge、Firefox、Arc、Safari，覆盖全部 8 大平台，仅在点击时本地执行，零后台内存占用 |
| **3. 油猴用户脚本**（[`vidleaf-open.user.js`](./vidleaf-open.user.js)） | Tampermonkey / 暴力猴 | 在 YouTube 与 B 站操作栏旁嵌入原生风「在 Vidleaf 读字幕」胶囊按钮（TikTok、Vimeo、Facebook、X、Shorts、抖音、小红书提供可关闭悬浮胶囊），支持 `Alt + V`（读字幕）与 `Alt + Shift + V`（生成总结） |
| **4. Obsidian 引文模板**（[`obsidian/`](./obsidian)） | 复制 `.md` 到模板夹 | 将原片逐字引文、机器译文标注与个人思考严格分区，保留可点击核对的时间范围与出处 |
| **5. AI 客户端 MCP / CLI**（[`vidleaf-mcp`](https://github.com/blackmirror69/vidleaf-mcp)） | `uvx vidleaf-mcp` / `npx` / `.mcpb` | 面向 Claude Desktop、Cursor、Cherry Studio、Windsurf 与终端，在对话内直接读取带时间戳字幕或检索原话（[PyPI](https://pypi.org/project/vidleaf-mcp/)） |

---

## 方式一：地址栏替换域名（零安装最快用法）

观看任意公开的 YouTube、B 站或 X（Twitter）视频时，直接在浏览器地址栏把 `youtube.com`、`bilibili.com` 或 `x.com` 替换为 `vidleaf.app` 并按回车：

```text
YouTube 视频（自动保留 ?t= 起始时间点；同样支持 /shorts/、/live/、/embed/）：
  替换前：https://www.youtube.com/watch?v=zxRgfBXn6Mg&t=120s
  替换后：https://www.vidleaf.app/watch?v=zxRgfBXn6Mg&t=120s

B 站视频（支持多 P 分集 ?p=、?t=、番剧 /bangumi/play/ep... 及合集列表 ?bvid=）：
  替换前：https://www.bilibili.com/video/BV1GJ411x7h7?p=2
  替换后：https://www.vidleaf.app/video/BV1GJ411x7h7?p=2

X / Twitter 视频推文（支持 x.com 与 twitter.com）：
  替换前：https://x.com/OpenAI/status/1790066875705471001
  替换后：https://vidleaf.app/OpenAI/status/1790066875705471001
```

---

## 方式二：浏览器书签脚本（Bookmarklet，免装扩展）

1. 在浏览器收藏夹栏新建一个书签，名称填 **`在 Vidleaf 读字幕`**。
2. 将下方整行 `javascript:...` 代码完整复制并粘贴到书签的 **网址（URL）** 一栏保存：

```javascript
javascript:(function(){var E='https://vidleaf.app/open?url=',H=/(^|\.)(youtube\.com|youtu\.be|youtube-nocookie\.com|bilibili\.com|bilibili\.tv|biliintl\.com|b23\.tv|bili\.im|bili2233\.cn|tiktok\.com|vm\.tiktok\.com|vt\.tiktok\.com|vimeo\.com|facebook\.com|fb\.watch|fb\.com|douyin\.com|iesdouyin\.com|xiaohongshu\.com|rednote\.com|xhslink\.com|xhslink\.cn|x\.com|twitter\.com|t\.co)$/i,K=/^(i|home|explore|search|notifications|messages|settings|compose|hashtag|tos|privacy|intent|share|safety|login|logout|signup)$/i,T=/[.,;:!?]+$/;function P(v){var n=v&&/^[1-9]\d{0,3}$/.test(v)?Number(v):0;return n>=2&&n<=1000?String(n):''}function C(x){var s=String(x||'').trim();if(!s)return'';var dm=s.match(/bilibili:\/\/video\/(BV[0-9A-Za-z]{10}|av[1-9]\d{0,19}|[1-9]\d{0,19})(?:[/?#]([A-Za-z0-9\-._~:/?#@!$&*+,;=%]*))?/i);if(dm){var lw=dm[1].toLowerCase(),vd=lw.indexOf('bv')===0?'BV'+dm[1].slice(2):lw.indexOf('av')===0?'av'+dm[1].slice(2):'av'+dm[1],qs=dm[2]?dm[2].replace(T,'').split('#')[0].replace(/^[/?]+/,''):'',dq=new URLSearchParams(qs),ep=P(dq.get('p'));if(!ep&&dq.get('h5awaken')&&typeof atob==='function'){try{var aw=dq.get('h5awaken');if(aw.indexOf('%')>=0)aw=decodeURIComponent(aw);var b6=aw.trim().replace(/ /g,'+').replace(/-/g,'+').replace(/_/g,'/'),dc=atob(b6+'==='.slice((b6.length+3)%4)),ou=dc.charAt(0)==='{'?(JSON.parse(dc).open_app_url||''):(new URLSearchParams(dc.replace(/^\?/,'')).get('open_app_url')||'');if(/^https?%3a/i.test(ou))ou=decodeURIComponent(ou);if(ou)ep=P(new URL(ou).searchParams.get('p'))}catch(e){}}return'https://www.bilibili.com/video/'+vd+(ep?'?p='+ep:'')}var hm=s.match(/https?:\/\/[A-Za-z0-9\-._~:/?#@!$&*+,;=%]+/gi);if(hm){var f='';for(var j=0;j<hm.length;j++){var c=hm[j].replace(T,'');if(!f)f=c;try{if(H.test(new URL(c).hostname.toLowerCase()))return c}catch(e){}}return f}var bm=s.match(/(?:^|[^A-Za-z0-9@:/\\.-])(?:\/\/)?((?:(?:www|m|mobile|music|player|vm|vt|web|v)\.)?(?:youtube\.com|youtu\.be|youtube-nocookie\.com|bilibili\.com|bilibili\.tv|biliintl\.com|b23\.tv|bili\.im|bili2233\.cn|tiktok\.com|vimeo\.com|facebook\.com|fb\.watch|fb\.com|douyin\.com|iesdouyin\.com|xiaohongshu\.com|rednote\.com|xhslink\.com|xhslink\.cn|x\.com|twitter\.com|t\.co)\/[A-Za-z0-9\-._~:/?#@!$&*+,;=%]+)/i);if(bm)return'https://'+bm[1].replace(T,'');var bv=s.match(/(?:^|[^A-Za-z0-9])(BV[0-9A-Za-z]{10})(?:(?:\/p=|[?&]p=)([1-9]\d{0,3}))?(?![A-Za-z0-9])/);if(bv){var bp=P(bv[2]);return'https://www.bilibili.com/video/'+bv[1]+(bp?'?p='+bp:'')}var av=s.match(/(?:^|[^A-Za-z0-9])av([1-9]\d{0,19})(?:(?:\/p=|[?&]p=)([1-9]\d{0,3}))?(?![A-Za-z0-9])/i);if(av){var ap=P(av[2]);return'https://www.bilibili.com/video/av'+av[1]+(ap?'?p='+ap:'')}return s}var s='',u='',l=location,h=(l.hostname||'').toLowerCase(),p=l.pathname||'/',q=new URLSearchParams(l.search||''),t=q.get('t'),tp=t&&/^[0-9hms.]+$/i.test(t)?t:'';try{var g=String(getSelection()).trim();if(/bilibili:\/\/video\/|https?:\/\//i.test(g))s=C(g)}catch(e){}if(s){u=s}else if(H.test(h)){if(/(^|\.)(youtube\.com|youtube-nocookie\.com)$/i.test(h)){u=p==='/watch'&&q.get('v')?'https://www.youtube.com/watch?v='+encodeURIComponent(q.get('v'))+(tp?'&t='+encodeURIComponent(tp):''):/^\/(shorts|live|embed)\/[A-Za-z0-9_-]{11}\/?$/.test(p)?'https://www.youtube.com'+p.replace(/\/$/,''):''}else if(h==='youtu.be'){var y=p.replace(/^\/+|\/+$/g,'');u=/^[A-Za-z0-9_-]{11}$/.test(y)?'https://youtu.be/'+y+(tp?'?t='+encodeURIComponent(tp):''):''}else if(/(^|\.)bilibili\.com$/i.test(h)){if(/^\/(bangumi\/play\/(ep|ss)|cheese\/play\/ep)[1-9]\d*\/?$/i.test(p)){u='https://www.bilibili.com'+p.replace(/\/$/,'')}else{var b=p.match(/^\/video\/(BV[A-Za-z0-9]{10}|av\d+)/i),bv2=b?b[1]:/^\/(festival|list|medialist|blackboard)\//i.test(p)&&/^BV[A-Za-z0-9]{10}$/.test(q.get('bvid')||'')?q.get('bvid'):'';if(bv2){var ep2=q.get('p'),qp=[];if(ep2&&ep2!=='1'&&/^\d+$/.test(ep2))qp.push('p='+encodeURIComponent(ep2));if(tp)qp.push('t='+encodeURIComponent(tp));u='https://www.bilibili.com/video/'+bv2+(qp.length?'?'+qp.join('&'):'')}}}else if(/(^|\.)(bilibili\.tv|biliintl\.com)$/i.test(h)){var bi=p.match(/\/video\/([1-9]\d{0,19})\/?$/);u=bi?'https://www.bilibili.tv/en/video/'+bi[1]:''}else if(h==='vm.tiktok.com'||h==='vt.tiktok.com'){u=p.replace(/^\/+|\/+$/g,'')?l.href:''}else if(/(^|\.)tiktok\.com$/i.test(h)){if(!/^\/(?:@(?:[A-Za-z0-9._-]{1,64})?\/)?photo\/[1-9]\d{0,24}\/?$/.test(p)&&!/^\/(?:@[A-Za-z0-9._-]{1,64}\/live|share\/live\/[1-9]\d{0,24}|live)(\/|$)/.test(p))u=/^\/(?:@(?:[A-Za-z0-9._-]{1,64})?\/video\/[1-9]\d{0,24}|share\/video\/[1-9]\d{0,24}|(?:embed(?:\/v2)?|player\/v1)\/[1-9]\d{0,24}|t\/[A-Za-z0-9_-]{1,64})\/?$/.test(p)?'https://www.tiktok.com'+p.replace(/\/$/,''):h==='m.tiktok.com'&&/^\/v\/[1-9]\d{0,24}(?:\.html)?\/?$/.test(p)?'https://m.tiktok.com'+p.replace(/\/$/,''):''}else if(/(^|\.)vimeo\.com$/i.test(h)){if(!q.has('h')&&!/^\/(?:(?:video|videos|manage\/videos)\/)?[1-9]\d{0,19}\/[0-9a-fA-F]{6,64}\/?$/.test(p)&&!/^\/(review|ondemand|event)(\/|$)/.test(p)){var vm=h==='player.vimeo.com'?p.match(/^\/video\/([1-9]\d{0,19})\/?$/):p.match(/^\/(?:(?:video|videos|manage\/videos)\/|channels\/[A-Za-z0-9._-]{1,120}\/|groups\/[A-Za-z0-9._-]{1,120}\/videos\/|(?:album|showcase)\/[1-9]\d{0,19}\/video\/)?([1-9]\d{0,19})\/?$/);u=vm?'https://vimeo.com/'+vm[1]:''}}else if(/(^|\.)facebook\.com$/i.test(h)){if(p==='/watch'||p==='/watch/'||p==='/video.php'){var fv=q.getAll('v');u=fv.length===1&&/^[1-9]\d{0,19}$/.test(fv[0])?'https://www.facebook.com/watch/?v='+fv[0]:''}else if(p==='/story.php'){var sf=q.getAll('story_fbid'),fi=q.getAll('id');u=sf.length===1&&fi.length===1&&/^[1-9]\d{0,19}$/.test(sf[0])&&/^[1-9]\d{0,19}$/.test(fi[0])?'https://www.facebook.com/story.php?story_fbid='+sf[0]+'&id='+fi[0]:''}else{var fm=p.match(/^\/(?:reel|[A-Za-z0-9._-]+\/videos)\/([1-9]\d{0,19})\/?$/);u=fm?'https://www.facebook.com/watch/?v='+fm[1]:/^\/share\/[vr]\/[A-Za-z0-9_-]{1,64}\/?$/.test(p)?'https://www.facebook.com'+p:''}}else if(h==='fb.watch'){u=p.replace(/^\/+|\/+$/g,'')?l.href:''}else if(/(^|\.)(douyin\.com|iesdouyin\.com)$/i.test(h)){var d=q.get('modal_id'),dy=p.match(/^\/(?:share\/)?video\/(\d+)/);u=d&&/^\d+$/.test(d)?'https://www.douyin.com/video/'+d:dy?'https://www.douyin.com/video/'+dy[1]:''}else if(/(^|\.)(xiaohongshu|rednote)\.com$/i.test(h)){u=/^\/(explore|discovery\/item)\/[0-9a-fA-F]{24}\/?$/.test(p)?l.href:''}else if(/(^|\.)(x|twitter)\.com$/i.test(h)){var xm=p.match(/^\/(?:i(?:\/web)?\/status|statuses|([A-Za-z0-9_]{1,15})\/status(?:es)?)\/([1-9]\d{0,19})(?:\/(video|photo)\/([^/]*))?\/?$/i);if(xm&&(!xm[1]||!K.test(xm[1]))&&xm[3]!=='photo'&&!(xm[3]==='video'&&!/^[1-4]$/.test(xm[4]||'')))u='https://x.com/i/status/'+xm[2]+(xm[3]==='video'&&xm[4]!=='1'?'/video/'+xm[4]:'')}else{u=l.href}}if(!u){var i=prompt('Open in Vidleaf — paste a YouTube, Bilibili, TikTok, Vimeo, Facebook, X (Twitter), Douyin, or Xiaohongshu video URL or share text:');u=C(i);if(!u)return}var r=E+encodeURIComponent(u),w=open(r,'_blank','noopener,noreferrer');if(!w)l.href=r})();
```

### 书签脚本细节特性

- **八大平台与时间戳直达**：支持 YouTube（常规视频、Shorts、直播回放、`/embed/`、`music.youtube.com`、`youtu.be`，自动保留 `?t=` 时间点）、B 站（保留多 P `?p=` 与 `?t=`、番剧 `/bangumi/play/ep|ss`、课堂 `/cheese/play/`、合集 `?bvid=` 及国际版 `bilibili.tv`）、TikTok（`/@user/video/`、`/t/`、`vm.tiktok.com`、`vt.tiktok.com`）、公开 Vimeo 视频（`vimeo.com/<id>`、`player.vimeo.com/video/<id>` 及频道/专辑页）、Facebook（公开视频 `/watch/?v=`、`/video.php?v=`、`/<主页>/videos/<id>`、Reels `/reel/<id>`、`/story.php`、分享链 `/share/v|r/` 及 `fb.watch`）、X / Twitter（`x.com` / `twitter.com` 视频推文及多视频 `/video/1..4`）、抖音（详情页与推荐流 `?modal_id=`）及小红书 / RedNote。
- **支持划词跳转、粘连分享文案清洗与外链跳转页解包**：在知乎、掘金、CSDN、Reddit 或文档里用鼠标选中一段视频链接或整段分享口令（自动在空格、引号、括号、全角标点、中日韩文字与 Emoji 处干净截断，不混入尾部“复制此链接”等中文，兼容 `link.zhihu.com`、`link.juejin.cn`、`l.facebook.com`、`youtube.com/redirect` 等中间跳转页），再点一下书签栏即可直接读取。
- **智能兜底输入框（兼容 `bilibili://`、无协议链接与中文粘连 `BV`/`av` 号）**：在空白页或非视频页点击书签，可直接粘贴整段抖音/小红书/TikTok/B站手机分享文案、`bilibili://video/...` 客户端深链（自动保留 `?p=` 分 P）、省略 `https://` 的无协议链接（如 `bilibili.com/video/BV...`、`youtu.be/...`、`b23.tv/...`、`v.douyin.com/...`、`vm.tiktok.com/...`、`vimeo.com/...`、`xhslink.com/...`）或 `看BV1GJ411x7h7?p=2` 等裸/粘连 `BV`/`av` 号。

---

## 方式三：Tampermonkey / Violentmonkey 油猴脚本

如果你使用 [Violentmonkey（暴力猴）](https://violentmonkey.github.io/) 或 [Tampermonkey（篡改猴）](https://www.tampermonkey.net/)：

1. **[点此一键触发 Raw 安装（`vidleaf-open.user.js` v1.4.0）](https://raw.githubusercontent.com/blackmirror69/vidleaf-open/main/vidleaf-open.user.js)**（或在 GitHub 打开 [`vidleaf-open.user.js`](./vidleaf-open.user.js) 点击右上角 **Raw** 按钮）。
2. 打开任意 YouTube、B 站、TikTok、Vimeo、Facebook、X（Twitter）、抖音或小红书视频页：
   - 视频下方操作栏会自动出现适配深浅色模式及 **6 种界面语言**（简中 / 繁中 / 英文 / 西语 / 日文 / 葡语）的 **「在 Vidleaf 读字幕」** 胶囊按钮（在 TikTok、Vimeo、Facebook 视频与 Reels、X 视频推文、抖音、小红书及 YouTube Shorts 页面则展示在右下角可关闭悬浮胶囊中）。
   - 支持键盘快捷键 **`Alt + V`** 直达字幕检索，或按 **`Alt + Shift + V`**（也可在油猴菜单中点击）直达带时间戳的 AI 章节总结模式（`&goal=summary`），焦点在输入框时自动避让。

---

## 方式四：Obsidian 视频引文笔记模板

将 [`obsidian/`](./obsidian) 目录下的对应 `.md` 文件放入你的 Obsidian 模板文件夹即可使用：

- [`obsidian/video-citation-note.zh-CN.md`](./obsidian/video-citation-note.zh-CN.md) — 适配 Obsidian 官方核心 **Templates（模板）** 插件（简体中文，零第三方插件依赖）。
- [`obsidian/video-citation-note.md`](./obsidian/video-citation-note.md) — 适配 Obsidian 官方核心 **Templates** 插件（英文版）。
- [`obsidian/templater-vidleaf-note.md`](./obsidian/templater-vidleaf-note.md) — 适配 **Templater** 插件：新建笔记时弹出视频链接输入框（支持全部 8 大平台，可直接粘贴抖音/小红书/B站整段分享文案、`bilibili://video/...` 深链、无协议链接或 `BV`/`av` 号并自动清洗），自动填入干净的 YAML 属性（`source_url`、`vidleaf_reader`）并生成一键阅读字幕链接、章节总结链接与域名替换直达链接。

### 配合 Vidleaf 的 Markdown 引用导出格式

在 Vidleaf 阅读页勾选需要引用的句子（可将跨行碎句一并勾选），点击 **导出 → Markdown**，即可得到如下标准结构（支持简中、繁中、英、西、日、葡 6 语种标签）并直接粘贴进 Obsidian 笔记中，保持「原片原话 / 机器翻译标注 / 个人批注」清晰分离：

```markdown
# 哈佛大学公开课：公正（第 1 集）

来源：<https://www.youtube.com/watch?v=kBdfcR-8hEY>

字幕来源：平台人工字幕

导出时间：2026-12-05T08:00:00+00:00 · Vidleaf

## 00:01:02–00:01:12 · Michael Sandel

> 原文：Suppose you're the driver of a trolley car, and your trolley car is hurtling down the track at sixty miles an hour.
>
> 译文：假设你是一辆有轨电车的司机，电车正以每小时六十英里的速度沿着轨道疾驰。〔机器翻译〕
```

---

## 方式五：在 Claude / Cursor / Cherry Studio 中直接读视频（`vidleaf-mcp`）

如果你在 **Claude Desktop、Cursor、Cherry Studio、Windsurf 或终端** 中使用大模型，可配合我们的零依赖开源 MCP Server 与 CLI 仓库 **[`blackmirror69/vidleaf-mcp`](https://github.com/blackmirror69/vidleaf-mcp)**：推荐直接使用 [PyPI 官方短包名](https://pypi.org/project/vidleaf-mcp/)命令 **`uvx vidleaf-mcp`** 免预装启动（同时支持 `npx -y github:blackmirror69/vidleaf-mcp` 与 Claude Desktop `.mcpb` 一键扩展包），在 AI 对话内直接拉取 8 大平台带时间戳字幕与原话检索结果。

---

## 相关工具专页与实用指南（六语种直达）

- **YouTube 与 YouTube Shorts 字幕提取专页**：[简体中文 (`/zh/youtube-transcript`)](https://vidleaf.app/zh/youtube-transcript) · [English (`/en/youtube-transcript`)](https://vidleaf.app/en/youtube-transcript) · [Español (`/es/youtube-transcript`)](https://vidleaf.app/es/youtube-transcript) · [繁體中文 (`/zh-Hant/youtube-transcript`)](https://vidleaf.app/zh-Hant/youtube-transcript) · [日本語 (`/ja/youtube-transcript`)](https://vidleaf.app/ja/youtube-transcript) · [Português (`/pt-BR/youtube-transcript`)](https://vidleaf.app/pt-BR/youtube-transcript) · [YouTube Shorts 字幕提取 (ZH)](https://vidleaf.app/zh/youtube-shorts-transcript) · [YouTube Shorts (EN)](https://vidleaf.app/en/youtube-shorts-transcript)
- **TikTok 与 Vimeo 视频字幕提取专页**：[TikTok 视频转文字 (`/zh/tiktok-video-transcript`)](https://vidleaf.app/zh/tiktok-video-transcript) · [TikTok (EN)](https://vidleaf.app/en/tiktok-video-transcript) · [TikTok (ES)](https://vidleaf.app/es/tiktok-video-transcript) · [Vimeo 字幕提取 (`/zh/vimeo-video-transcript`)](https://vidleaf.app/zh/vimeo-video-transcript) · [Vimeo (EN)](https://vidleaf.app/en/vimeo-video-transcript) · [Vimeo (ES)](https://vidleaf.app/es/vimeo-video-transcript)
- **B 站、抖音、小红书、Facebook 与 X 视频转文字专页**：[B 站字幕提取 (`/zh/bilibili-transcript`)](https://vidleaf.app/zh/bilibili-transcript) · [Bilibili (EN)](https://vidleaf.app/en/bilibili-transcript) · [Bilibili (ES)](https://vidleaf.app/es/bilibili-transcript) · [抖音视频转文字 (`/zh/douyin-transcript`)](https://vidleaf.app/zh/douyin-transcript) · [Douyin (EN)](https://vidleaf.app/en/douyin-transcript) · [小红书视频转文字 (`/zh/xiaohongshu-transcript`)](https://vidleaf.app/zh/xiaohongshu-transcript) · [RedNote / Xiaohongshu (EN)](https://vidleaf.app/en/xiaohongshu-transcript) · [Facebook 视频转文字 (`/zh/facebook-video-transcript`)](https://vidleaf.app/zh/facebook-video-transcript) · [X 视频字幕提取 (`/zh/x-video-transcript`)](https://vidleaf.app/zh/x-video-transcript)
- **YouTube 与 B 站视频总结及重点回看**：[YouTube 总结 (`/zh/youtube-summary`)](https://vidleaf.app/zh/youtube-summary) · [YouTube Summary (EN)](https://vidleaf.app/en/youtube-summary) · [Español (`/es/youtube-summary`)](https://vidleaf.app/es/youtube-summary) · [B站视频总结 (`/zh/bilibili-summary`)](https://vidleaf.app/zh/bilibili-summary) · [Bilibili Video Summarizer (EN)](https://vidleaf.app/en/bilibili-summary)
- **视频字幕翻译、本地 MP4/录音转文字与 SRT 格式转换**：[视频字幕翻译 (`/zh/video-subtitle-translator`)](https://vidleaf.app/zh/video-subtitle-translator) · [Video Subtitle Translator (EN)](https://vidleaf.app/en/video-subtitle-translator) · [MP4 视频转文字 (`/zh/mp4-to-text`)](https://vidleaf.app/zh/mp4-to-text) · [会议录音转纪要 (`/zh/meeting-recording-transcript`)](https://vidleaf.app/zh/meeting-recording-transcript) · [免费本地 SRT/VTT 格式转换 (`/zh/srt-converter`)](https://vidleaf.app/zh/srt-converter) · [音频转文字 (`/zh/audio-to-text`)](https://vidleaf.app/zh/audio-to-text) · [MP4 to Text (EN)](https://vidleaf.app/en/mp4-to-text) · [SRT Converter (EN)](https://vidleaf.app/en/srt-converter)
- **主流工具 1v1 选型对比（全 6 语种覆盖）**：[DownSub 对比 (`/zh/alternatives/downsub`)](https://vidleaf.app/zh/alternatives/downsub) · [NoteGPT 对比 (`/zh/alternatives/notegpt`)](https://vidleaf.app/zh/alternatives/notegpt) · [Tactiq 对比 (`/zh/alternatives/tactiq`)](https://vidleaf.app/zh/alternatives/tactiq) · [Filmot 对比 (`/zh/alternatives/filmot`)](https://vidleaf.app/zh/alternatives/filmot)（均已提供简中、英、西、日、葡、繁中全 6 语版本）
- **B 站 SRT 下载、播客说话人区分、无字幕兜底与研究笔记指南**：[B站 SRT 字幕下载指南 (`/zh/guides/bilibili-srt`)](https://vidleaf.app/zh/guides/bilibili-srt) · [Bilibili SRT Guide (EN)](https://vidleaf.app/en/guides/bilibili-srt) · [中文播客指南](https://vidleaf.app/zh/guides/youtube-podcast-transcription) · [无字幕转写 (ZH)](https://vidleaf.app/zh/guides/youtube-transcript-without-captions) · [搜原话指南 (ZH)](https://vidleaf.app/zh/guides/search-youtube-transcript) · [工具对比 (ZH)](https://vidleaf.app/zh/guides/youtube-transcript-tools-comparison) · [研究笔记 (ZH)](https://vidleaf.app/zh/guides/youtube-transcript-to-research-notes) · [双语笔记 (ZH)](https://vidleaf.app/zh/guides/bilingual-notes)
- **公开讲座与访谈逐字稿文库（100 篇公开课，全 6 语 600 页）**：[中文文库 (`/zh/transcripts/`)](https://vidleaf.app/zh/transcripts/) · [English Library (`/en/transcripts/`)](https://vidleaf.app/en/transcripts/) · [Biblioteca en Español (`/es/transcripts/`)](https://vidleaf.app/es/transcripts/)

## 隐私与安全说明

- **零统计、零静默请求**：书签脚本与油猴脚本均完全在本地浏览器运行，不收集任何浏览记录；仅在你主动点击按钮或按下 `Alt + V` / `Alt + Shift + V` 时才会打开 `https://vidleaf.app/open?url=...`。
- **已有字幕优先、无字幕透明确认**：读取、检索和导出平台已有字幕免登录且不限每日次数；仅在视频无现成字幕且你查看时长并主动确认后才会使用转写与说话人识别额度。

## 开源许可

本项目采用 [MIT License](./LICENSE) 开源。
