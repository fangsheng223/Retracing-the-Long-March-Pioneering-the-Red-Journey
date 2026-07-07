# 前端数据接口文档（供后台开发参考）

> 本文档由前端开发者编写，供后台（Halo CMS）开发者参考。
>
> **重要原则**：前端通过 JSON 文件接口获取数据，**不需要感知数据来自哪个后台**。只要 JSON 格式正确，前端即可正常展示。

---

## 一、文件目录结构

```
vue-app/public/data/
├── news.json    ← 新闻文章数据（后台生成此文件）
├── quiz.json    ← 党史答题题库（后台可管理）
├── sites.json   ← 红色遗址数据（建议后台管理）
└── march-route.json ← 长征路线数据
```

**后台接入方式**：只需将 `public/data/news.json` 替换为后台动态生成的接口（如 `/api/news` 返回同样 JSON 格式）。

---

## 二、news.json 数据结构

### 完整字段说明

```json
[
  {
    "id": "art-001",
    "title": "文章标题",
    "excerpt": "文章摘要（列表页展示，限制在100字以内）",
    "content": "<p>HTML 格式的正文内容，支持<h2>、<p>、<blockquote>、<img>等标签</p>",
    "cover": "https://example.com/cover.jpg",
    "coverColor": "linear-gradient(135deg,#C8102E,#8B0000)",
    "icon": "📸",
    "category": "shijian-jishi",
    "location": "信阳市罗山县",
    "publishDate": "2026-07-15",
    "source": "中国青年报",
    "author": "实践团",
    "views": 1234,
    "tags": ["何家冲", "长征出发"],
    "linkedSiteId": "hejiachong",
    "linkedFigureId": null,
    "isTop": false,
    "isRecommend": true
  }
]
```

### 字段详解

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `id` | string | ✅ | 文章唯一标识，建议格式：`art-001`，英文+数字 |
| `title` | string | ✅ | 文章标题 |
| `excerpt` | string | ✅ | 列表页摘要，建议60-100字 |
| `content` | string | 建议填写 | 正文 HTML，详见正文规范 |
| `cover` | string | ❌ | 封面图 URL（为空时使用 `coverColor` 渐变色） |
| `coverColor` | string | ❌ | 兜底背景色，如 `linear-gradient(135deg,#C8102E,#8B0000)` |
| `icon` | string | ❌ | 兜底 emoji 图标，如 `📸` |
| `category` | string | ✅ | 文章分类，**必须为以下六种之一** |
| `location` | string | ❌ | 文章涉及地点 |
| `publishDate` | string | ✅ | 发布日期，格式 `YYYY-MM-DD`（用于排序） |
| `source` | string | ❌ | 来源媒体（如《中国青年报》《学习强国》等） |
| `author` | string | ❌ | 作者/作者团队名称 |
| `views` | number | ❌ | 阅读量（后台传入，前端会叠加少量模拟增量） |
| `tags` | array | ❌ | 标签数组，如 `["何家冲", "长征出发"]` |
| `linkedSiteId` | string | ❌ | 关联红色遗址 ID（对应 sites.json 中的 `id`） |
| `linkedFigureId` | string | ❌ | 关联英雄人物 ID |
| `isTop` | boolean | ❌ | 是否置顶（头条展示用） |
| `isRecommend` | boolean | ❌ | 是否推荐 |

### 六种分类（必须严格对应）

| category 值 | 展示位置 |
|-------------|---------|
| `shijian-jishi` | 红色图谱关联新闻 + 长征故事页英雄人物关联 |
| `meiti-baodao` | 首页媒体报道（前3篇）+ 红色文艺页面媒体报道 Tab |
| `geju-zhanyan` | 红色文艺页面歌剧展演 Tab |
| `diaoyan-baogao` | 调研成果页面 |
| `yingxiong-renwu` | 长征故事页英雄人物 |
| `xuanjiang-huodong` | 红色文艺页面宣讲活动 Tab |

### 正文 HTML 规范

文章正文以 HTML 字符串形式存储，支持以下标签：

```html
<h2>二级标题（正文小节标题）</h2>
<h3>三级标题</h3>
<p>正文段落，支持多段落</p>
<img src="图片URL" alt="描述" />
<blockquote>引用块（突出显示，如人物语录）</blockquote>
```

> 注意：`content` 字段中请勿使用 `<style>`、`<script>` 等危险标签。

---

## 三、quiz.json 题库结构

```json
[
  {
    "id": "q001",
    "category": "长征历史",
    "q": "红25军于哪一年从何家冲出发长征？",
    "hint": "与中央红军长征同年出发。",
    "options": ["1927年", "1934年", "1935年", "1936年"],
    "answer": 1
  }
]
```

| 字段 | 类型 | 说明 |
|------|------|------|
| `id` | string | 题目唯一 ID |
| `category` | string | 题目分类（用于答题时显示） |
| `q` | string | 题目内容 |
| `hint` | string | 答题提示 |
| `options` | array | 选项数组（4个选项） |
| `answer` | number | 正确答案索引（从 0 开始） |

---

## 四、数据更新机制

### 方案 A：静态 JSON 文件（推荐用于小型项目）

后台生成 `public/data/news.json`，通过 CI/CD 或手动方式部署到服务器。

### 方案 B：动态 API

后台提供 `/api/news` 接口，返回与 `news.json` 相同格式的 JSON 数组。
前端修改 `useNews.js` 中的 `loadNews()` 函数即可（见代码注释）。

---

## 五、后台开发注意事项

1. **Halo CMS 接入建议**：Halo 的自定义内容类型（SinglePage/Post）可通过主题 API 导出 JSON。建议创建一个自定义类型「新闻文章」，字段与本接口对应。

2. **发布流程**：后台发送/更新文章后，触发 CI 构建或手动替换 `public/data/news.json`。

3. **遗址联动**：如果某篇文章关联了某个红色遗址（`linkedSiteId`），则在红色图谱中该遗址的弹窗会显示「已走访」标记。

4. **题目数量**：题库建议至少 15 道以上，答题每次随机抽取 10 道。

5. **时间排序**：首页团队动态、红色文艺等模块均按 `publishDate` 倒序排列，请确保填写正确的发布日期。

---

## 六、测试验证

前端运行时，数据加载顺序：
1. 优先从 `/data/news.json` 获取
2. 加载失败 → 使用内嵌示例数据（保证页面正常预览）

因此后台未接入时，网站依然可以完整展示（使用内嵌示例数据）。
