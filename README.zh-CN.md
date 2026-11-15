# Open in Vidleaf — 视频字幕一键提取书签脚本、油猴脚本与 Obsidian 引文模板

[English](./README.md) | **简体中文**

轻量、零后台权限的浏览器快捷脚本与 Obsidian 视频引文笔记模板，支持在观看 **YouTube**、**B 站（Bilibili）**、**抖音** 与 **小红书** 视频时，一键跳转至 **[Vidleaf 视频字幕阅读工作台](https://vidleaf.app/)**（[English Workbench](https://vidleaf.app/en/)）。

- **YouTube 字幕提取与时间戳导出专页（中文）**：[https://vidleaf.app/zh/youtube-transcript](https://vidleaf.app/zh/youtube-transcript)
- **Free YouTube Transcript & Subtitle Extractor (English)**：[https://vidleaf.app/en/youtube-transcript](https://vidleaf.app/en/youtube-transcript)

对于带有现成字幕的视频，**无需登录、无需安装浏览器常驻扩展**即可秒速读取全文字幕，支持英文双引号精确短语检索（如 `"fair use"`）、中英双语对照、简繁切换，并可导出全轨或勾选相邻多行字幕一键导出为干净的 **SRT**、**TXT** 或带来源链接与时间范围的 **Markdown 引用笔记**（适配 Obsidian、Notion 与学术文献整理）。遇到**无字幕或创作者关闭字幕**的视频时，会先清晰展示视频时长与额度说明，经你确认后再按需启动语音转写与说话人区分。

## 为什么做这套轻量周边工具？

市面上的多数“YouTube / B 站字幕提取”浏览器插件需要常驻后台并申请“读取和更改您在所有网站上的数据”权限，不仅拖慢页面，平台播放器 DOM 一旦改版还经常失效。

本仓库提供四种零冗余直达方式，按日常习惯任选其一或组合使用：

| 使用方式 | 安装门槛 | 适用场景 |
| :--- | :--- | :--- |
| **1. 地址栏域名替换** | 零安装 | 电脑与手机浏览器通用：直接把视频网址里的 `youtube.com` 或 `bilibili.com` 改成 `vidleaf.app` 回车 |
| **2. 单行书签脚本**（[`bookmarklet.js`](./bookmarklet.js)） | 添加 1 个浏览器书签 | 适合 Chrome、Edge、Firefox、Arc、Safari，仅在点击时本地执行，零后台内存占用 |
| **3. 油猴用户脚本**（[`vidleaf-open.user.js`](./vidleaf-open.user.js)） | Tampermonkey / 暴力猴 | 在 YouTube 与 B 站操作栏旁嵌入原生风「在 Vidleaf 读字幕」胶囊按钮，并支持 `Alt + V` 快捷键 |
| **4. Obsidian 引文模板**（[`obsidian/`](./obsidian)） | 复制 `.md` 到模板夹 | 将原片逐字引文、机器译文标注与个人思考严格分区，保留可点击核对的时间范围与出处 |

---

## 方式一：地址栏替换域名（零安装最快用法）

观看任意公开的 YouTube 或 B 站视频时，直接在浏览器地址栏把 `youtube.com` 或 `bilibili.com` 替换为 `vidleaf.app` 并按回车：

```text
YouTube 视频：
  替换前：https://www.youtube.com/watch?v=zxRgfBXn6Mg
  替换后：https://www.vidleaf.app/watch?v=zxRgfBXn6Mg

B 站视频（自动保留多 P 分集参数 ?p=）：
  替换前：https://www.bilibili.com/video/BV1GJ411x7h7?p=2
  替换后：https://www.vidleaf.app/video/BV1GJ411x7h7?p=2
```

YouTube 的 `/shorts/<id>` 与 `/live/<id>` 链接同样支持直接将域名替换为 `vidleaf.app`。

---

## 方式二：浏览器书签脚本（Bookmarklet，免装扩展）

1. 在浏览器收藏夹栏新建一个书签，名称填 **`在 Vidleaf 读字幕`**。
2. 将下方整行 `javascript:...` 代码完整复制并粘贴到书签的 **网址（URL）** 一栏保存：

```javascript
javascript:(function(){var E='https://vidleaf.app/open?url=',H=/(^|\.)(youtube\.com|youtu\.be|youtube-nocookie\.com|bilibili\.com|b23\.tv|douyin\.com|iesdouyin\.com|xiaohongshu\.com|xhslink\.com)$/i,s='',u='',l=location,h=(l.hostname||'').toLowerCase(),p=l.pathname||'/',q=new URLSearchParams(l.search||'');try{var m=String(getSelection()).trim().match(/https?:\/\/[^\s"'<>]+/i);if(m)s=m[0]}catch(e){}if(s){u=s}else if(H.test(h)){if(/(^|\.)(youtube\.com|youtube-nocookie\.com)$/i.test(h)){u=p==='/watch'&&q.get('v')?'https://www.youtube.com/watch?v='+encodeURIComponent(q.get('v')):/^\/(shorts|live|embed)\/[A-Za-z0-9_-]+/.test(p)?'https://www.youtube.com'+p:''}else if(h==='youtu.be'){u=p.length>1?'https://youtu.be'+p:''}else if(/(^|\.)bilibili\.com$/i.test(h)){var b=p.match(/^\/video\/(BV[A-Za-z0-9]+|av\d+)/i);if(b){var ep=q.get('p');u='https://www.bilibili.com/video/'+b[1]+(ep&&ep!=='1'?'?p='+encodeURIComponent(ep):'')}}else if(/(^|\.)(douyin\.com|iesdouyin\.com)$/i.test(h)){var d=q.get('modal_id');u=d&&/^\d+$/.test(d)?'https://www.douyin.com/video/'+d:/^\/video\/\d+/.test(p)?'https://www.douyin.com'+p:''}else if(/(^|\.)xiaohongshu\.com$/i.test(h)){u=/^\/(explore|discovery\/item)\/[A-Za-z0-9]+/.test(p)?l.href:''}else{u=l.href}}if(!u){var i=prompt('Open in Vidleaf — paste a YouTube, Bilibili, Douyin, or Xiaohongshu video URL:');if(!i||!i.trim())return;u=i.trim()}var t=E+encodeURIComponent(u),w=open(t,'_blank','noopener,noreferrer');if(!w)l.href=t})();
```

### 书签脚本细节特性

- **自动识别多平台与分 P 参数**：支持 YouTube（常规视频、Shorts、直播回放、`youtu.be` 短链）、B 站（自动保留多 P 视频当前的 `?p=` 分集序号）、抖音（详情页及推荐流 `?modal_id=` 弹窗）与小红书视频页，新标签页打开不打断原片播放。
- **支持划词跳转**：在知乎、掘金、Reddit 或文档里用鼠标选中一段视频链接文字，再点一下书签栏即可直接读取该链接字幕。
- **任意页面兜底输入框**：在空白页或非视频页点击书签，会弹出轻量输入框供直接粘贴视频链接或 `b23.tv` / `xhslink.com` 分享短链。

---

## 方式三：Tampermonkey / Violentmonkey 油猴脚本

如果你使用 [Violentmonkey（暴力猴）](https://violentmonkey.github.io/) 或 [Tampermonkey（篡改猴）](https://www.tampermonkey.net/)：

1. **[点此一键触发 Raw 安装（`vidleaf-open.user.js`）](https://raw.githubusercontent.com/blackmirror69/vidleaf-open/main/vidleaf-open.user.js)**（或在 GitHub 打开 [`vidleaf-open.user.js`](./vidleaf-open.user.js) 点击右上角 **Raw** 按钮）。
2. 打开任意 YouTube 或 B 站视频页：
   - 视频下方操作栏会自动出现适配深浅色模式的 **「在 Vidleaf 读字幕」** 胶囊按钮（支持单页应用切视频自动刷新链接；在抖音、小红书及 YouTube Shorts 页面则展示在右下角可关闭悬浮胶囊中）。
   - 支持键盘快捷键 **`Alt + V`**（焦点在评论或搜索输入框时自动避让，不冲突）。

---

## 方式四：Obsidian 视频引文笔记模板

将 [`obsidian/`](./obsidian) 目录下的对应 `.md` 文件放入你的 Obsidian 模板文件夹即可使用：

- [`obsidian/video-citation-note.zh-CN.md`](./obsidian/video-citation-note.zh-CN.md) — 适配 Obsidian 官方核心 **Templates（模板）** 插件（简体中文，零第三方插件依赖）。
- [`obsidian/video-citation-note.md`](./obsidian/video-citation-note.md) — 适配 Obsidian 官方核心 **Templates** 插件（英文版）。
- [`obsidian/templater-vidleaf-note.md`](./obsidian/templater-vidleaf-note.md) — 适配 **Templater** 插件：新建笔记时弹出视频链接输入框，自动填入 YAML 属性（`source_url`、`vidleaf_reader`）并生成一键跳转 Vidleaf 阅读链接与域名替换直达链接。

### 配合 Vidleaf 的 Markdown 引用导出格式

在 Vidleaf 阅读页勾选需要引用的句子（可将跨行碎句一并勾选），点击 **导出 → Markdown**，即可得到如下标准结构并直接粘贴进 Obsidian 笔记中，保持「原片原话 / 机器翻译标注 / 个人批注」清晰分离：

```markdown
# 哈佛大学公开课：公正（第 1 集）

来源：<https://www.youtube.com/watch?v=kBdfcR-8hEY>

字幕来源：平台人工字幕

导出时间：2026-11-15T12:00:00+00:00 · Vidleaf

## 00:01:02–00:01:12 · Michael Sandel

> 原文：Suppose you're the driver of a trolley car, and your trolley car is hurtling down the track at sixty miles an hour.
>
> 译文：假设你是一辆有轨电车的司机，电车正以每小时六十英里的速度沿着轨道疾驰。〔机器翻译〕
```

---

## 相关工具专页与使用指南（中文 / English）

- **YouTube 字幕提取与时间戳导出**：[简体中文 (`/zh/youtube-transcript`)](https://vidleaf.app/zh/youtube-transcript) · [English (`/en/youtube-transcript`)](https://vidleaf.app/en/youtube-transcript) — 免登录提取 YouTube 原生字幕轨，支持双引号精确短语检索与勾选导出 TXT、SRT、Markdown；无字幕视频先核对时长与额度再按需转写。
- **B 站字幕提取：在线导出 TXT、SRT**：[简体中文 (`/zh/bilibili-transcript`)](https://vidleaf.app/zh/bilibili-transcript) · [English (`/en/bilibili-transcript`)](https://vidleaf.app/en/bilibili-transcript) — 支持 BV 号、`b23.tv` 短链与多 P 视频字幕在线阅读与导出。
- **YouTube 视频总结与重点回看**：[简体中文 (`/zh/youtube-summary`)](https://vidleaf.app/zh/youtube-summary) · [English (`/en/youtube-summary`)](https://vidleaf.app/en/youtube-summary) — 生成附带章节与出处时间戳的视频要点大纲。
- **字幕节选导出与研究笔记指南**：[中文指南](https://vidleaf.app/zh/guides/youtube-transcript-to-research-notes) · [English Guide](https://vidleaf.app/en/guides/youtube-transcript-to-research-notes) — 如何处理自动字幕跨行碎句并在 Obsidian / Notion 中保留规范出处引用。
- **英文公开课双语学习笔记指南**：[中文指南](https://vidleaf.app/zh/guides/bilingual-notes) · [English Guide](https://vidleaf.app/en/guides/youtube-bilingual-notes) — 将英文原文、机器译文标注与个人笔记清楚分开。
- **YouTube 公开讲座与访谈转录文库**：[中文文库 (`/zh/transcripts/`)](https://vidleaf.app/zh/transcripts/) · [English Library (`/en/transcripts/`)](https://vidleaf.app/en/transcripts/) — 收录创作者以 CC BY 许可发布的完整公开课逐字稿。

## 隐私与安全说明

- **零统计、零静默请求**：书签脚本与油猴脚本均完全在本地浏览器运行，不收集任何浏览记录；仅在你主动点击按钮或按下 `Alt + V` 时才会打开 `https://vidleaf.app/open?url=...`。
- **已有字幕优先、无字幕透明确认**：读取、检索和导出平台已有字幕免费开放；仅在视频无现成字幕且你查看时长并主动确认后才会使用转写与说话人识别额度。

## 开源许可

本项目采用 [MIT License](./LICENSE) 开源。
