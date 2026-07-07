# 后台文章发送规范

> 本文档是前端与后台开发者的接口约定，后台只需按规范发送文章，前端各展示位自动关联。

---

## 分类体系（必填）

| category 值 | 中文名 | 前端展示位置 |
|---|---|---|
| `shijian-jishi` | 实践纪实 | 长征故事页（实践纪实 Tab） |
| `meiti-baodao` | 媒体报道 | 首页媒体报道区域 |
| `geju-zhanyan` | 歌剧展演 | 红色文艺页（歌剧 Tab） |
| `diaoyan-baogao` | 调研报告 | 调研成果页（调研报告区 + 报告下载上方） |
| `yingxiong-renwu` | 英雄人物 | 长征故事页（英雄人物 Tab） |
| `xuanjiang-huodong` | 宣讲活动 | 红色文艺页（宣讲活动 Tab） |

> **团队动态**：首页团队动态按所有分类的 `publishDate` 倒序取前 6 条，无需单独发送。

---

## 文章字段规范

### 必填字段

| 字段名 | 类型 | 说明 | 示例 |
|---|---|---|---|
| `id` | string | 唯一标识，建议用日期编号 | `"art-2026-07-15-001"` |
| `category` | string | 六类之一（见上表） | `"shijian-jishi"` |
| `title` | string | 文章标题 | `"何家冲：站在红25军出发地的那一刻"` |
| `excerpt` | string | 列表摘要（100-200字） | `"2980余名红军将士..."` |
| `publishDate` | string | 发布日期（YYYY-MM-DD） | `"2026-07-15"` |

### 选填字段

| 字段名 | 类型 | 说明 | 示例 |
|---|---|---|---|
| `content` | string | 文章正文（HTML 或纯文本） | `"<p>正文内容...</p>"` |
| `cover` | string | 封面图 URL（相对路径或绝对 URL） | `"/uploads/cover/001.jpg"` |
| `coverColor` | string | 封面兜底渐变（无封面图时使用） | `"linear-gradient(135deg,#C8102E,#8B0000)"` |
| `icon` | string | 兜底 emoji（无封面图时显示） | `"📸"` |
| `location` | string | 地点/来源地 | `"信阳市罗山县"` |
| `source` | string | 媒体来源（媒体报道类必填） | `"中国青年报"` |
| `author` | string | 作者 | `"实践团"` |
| `views` | number | 初始浏览量（后台统计真实 PV） | `1234` |
| `tags` | string[] | 标签数组 | `["何家冲","长征出发"]` |
| `linkedSiteId` | string/null | 关联遗址 ID（sites.json 中的 id） | `"hejiachong"` |
| `linkedFigureId` | string/null | 关联英雄人物 ID（stories 中 figures 的 name） | `"cheng-zihua"` |
| `isTop` | boolean | 是否置顶（头条文章） | `true` |
| `isRecommend` | boolean | 是否推荐 | `true` |

---

## 示例 JSON

```json
[
  {
    "id": "art-2026-07-15-001",
    "category": "shijian-jishi",
    "title": "何家冲：站在红25军出发地的那一刻",
    "excerpt": "2980余名红军将士的出发地，80多年后我们踏上了同一片土地。站在何氏祠前，聆听历史的回响...",
    "content": "<p>1934年11月16日，红25军2980余名将士从何家冲何氏祠出发，开始长征...</p>",
    "cover": "/uploads/cover/2026-07-15-001.jpg",
    "coverColor": "linear-gradient(135deg,#C8102E,#8B0000)",
    "icon": "📸",
    "location": "信阳市罗山县",
    "publishDate": "2026-07-15",
    "source": "",
    "author": "实践团",
    "views": 1234,
    "tags": ["何家冲", "长征出发"],
    "linkedSiteId": "hejiachong",
    "linkedFigureId": null,
    "isTop": false,
    "isRecommend": true
  },
  {
    "id": "art-2026-07-14-001",
    "category": "meiti-baodao",
    "title": "中国青年报：高校学子重走长征路 赓续红色血脉",
    "excerpt": "7月14日，中国青年报以"重走长征路·先锋踏红途"为题，专题报道...",
    "cover": "/uploads/media/2026-07-14-001.jpg",
    "coverColor": "linear-gradient(135deg,#E63946,#8B0000)",
    "icon": "📻",
    "location": "全国",
    "publishDate": "2026-07-14",
    "source": "中国青年报",
    "author": "",
    "views": 3891,
    "tags": ["中国青年报", "媒体报道"],
    "linkedSiteId": null,
    "linkedFigureId": null,
    "isTop": true,
    "isRecommend": true
  }
]
```

---

## 前端数据文件位置

- **生产数据**：`vue-app/public/data/news.json`
  - 部署时替换此文件即可更新全站新闻
  - JSON 格式与上述完全一致
- **开发兜底**：内嵌在 `src/composables/useNews.js` 的 `EMBEDDED_ARTICLES` 中

---

## 关联逻辑说明

- `linkedSiteId`：填 sites.json 中的遗址 id，文章列表中会显示关联提示
- `linkedFigureId`：填英雄人物 name（如 `"程子华"`），StoriesView 英雄人物卡片点击后可跳转对应文章
- 封面图（`cover`）优先显示；无封面图时显示 `coverColor` 渐变 + `icon`

---

## 封面渐变色推荐值

| 分类 | coverColor |
|---|---|
| 实践纪实 | `linear-gradient(135deg,#C8102E,#8B0000)` |
| 媒体报道 | `linear-gradient(135deg,#E63946,#8B0000)` |
| 歌剧展演 | `linear-gradient(135deg,#A87C2A,#8B0000)` |
| 调研报告 | `linear-gradient(135deg,#D4A24C,#C8102E)` |
| 英雄人物 | `linear-gradient(135deg,#C8102E,#6B4423)` |
| 宣讲活动 | `linear-gradient(135deg,#8B0000,#D4A24C)` |
