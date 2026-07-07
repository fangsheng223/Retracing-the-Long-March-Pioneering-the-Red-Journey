/**
 * 新闻分类常量 — 五类固定分类，后台发送文章时对应此字段
 *
 * 字段约定：
 *   category    — 英文标识（机器友好，后台必填）
 *   label       — 中文标签（展示用）
 *   color       — 列表卡片渐变色（主色）
 *   colorEnd    — 渐变色末端
 *   icon        — 兜底 emoji
 *   description — 在各类别展示页副标题用
 *   pageKey     — 对应的页面路由（用于"查看更多"跳转）
 *
 * 用法：
 *   import { CATEGORIES } from '@/data/categories'
 *   CATEGORIES.shijianJishi.label  // "实践纪实"
 */
export const CATEGORIES = {
  /** ① 实践纪实 — 红色图谱点位新闻 + 长征故事英雄人物关联 */
  shijianJishi: {
    key: 'shijian-jishi',
    label: '实践纪实',
    color: '#C8102E',
    colorEnd: '#8B0000',
    icon: '📸',
    description: '记录实践足迹 · 讲述红色故事',
    pageKey: 'stories',
    pageLabel: '长征故事'
  },

  /** ② 媒体报道 — 首页媒体报道模块 */
  meitiBaodao: {
    key: 'meiti-baodao',
    label: '媒体报道',
    color: '#E63946',
    colorEnd: '#C8102E',
    icon: '📻',
    description: '权威媒体聚焦 · 传递实践声音',
    pageKey: 'home',
    pageLabel: '首页'
  },

  /** ③ 歌剧展演 — 红色文艺页面，调研成果前、长征故事后 */
  gejuZhanyan: {
    key: 'geju-zhanyan',
    label: '歌剧展演',
    color: '#A87C2A',
    colorEnd: '#8B0000',
    icon: '🎭',
    description: '原创红色歌剧 · 文艺演出记录',
    pageKey: 'red-articles',
    pageLabel: '红色文艺'
  },

  /** ④ 调研报告 — 调研成果页，报告下载上方 */
  diaoyanBaogao: {
    key: 'diaoyan-baogao',
    label: '调研报告',
    color: '#D4A24C',
    colorEnd: '#C8102E',
    icon: '📋',
    description: '田野调查成果 · 数据研究报告',
    pageKey: 'research',
    pageLabel: '调研成果'
  },

  /** ⑤ 英雄人物 — 长征故事页英雄人物（点击跳对应新闻） */
  yingxiongRenwu: {
    key: 'yingxiong-renwu',
    label: '英雄人物',
    color: '#C8102E',
    colorEnd: '#6B4423',
    icon: '⭐',
    description: '红25军将帅 · 货郎陈廷贤 · 革命先烈',
    pageKey: 'stories',
    pageLabel: '长征故事'
  },

  /** ⑥ 宣讲活动 — 红色文艺页面 */
  xuanjiangHuodong: {
    key: 'xuanjiang-huodong',
    label: '宣讲活动',
    color: '#8B0000',
    colorEnd: '#D4A24C',
    icon: '🎤',
    description: '党史宣讲进校园 · 红色故事入人心',
    pageKey: 'red-articles',
    pageLabel: '红色文艺'
  }
}

/** 全部分类数组（用于遍历） */
export const ALL_CATEGORIES = Object.values(CATEGORIES)

/**
 * 根据 categoryKey 查找分类配置，找不到返回 null
 */
export function getCategoryByKey(key) {
  return ALL_CATEGORIES.find(c => c.key === key) || null
}

/**
 * 生成卡片渐变色（与 NewsSection 样式一致）
 */
export function buildCardGradient(cat) {
  return `linear-gradient(135deg, ${cat.color}, ${cat.colorEnd})`
}
