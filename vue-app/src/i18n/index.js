import { createI18n } from 'vue-i18n'

const messages = {
  'zh-CN': {
    nav: {
      home: '首页',
      map: '红色图谱',
      stories: '长征故事',
      research: '调研成果',
      redArticles: '红色文艺',
      gallery: '图库',
      about: '关于我们',
      join: '资源共建',
      search: '搜索',
      lang: 'EN'
    },
    brand: {
      logoText: '重走长征路·先锋踏红途',
      logoSub: ''
    },
    hero: {
      badge: '2026 暑期三下乡社会实践',
      title: '重走长征路',
      subtitle: '先 锋 踏 红 途',
      tagline: '传承红色基因 · 助力乡村振兴 · 赓续红色血脉',
      ctaMap: '探索红色图谱',
      ctaVideo: '观看出征视频',
      scroll: 'SCROLL',
      stats: {
        sites: '走访遗址',
        talks: '宣讲场次',
        research: '调研点位',
        media: '媒体报道',
        days: '实践时长'
      }
    },
    sections: {
      redAtlasTag: 'RED ATLAS',
      redAtlasTitle: '红色图谱 · 数字地图',
      redAtlasSub: '河南省 · 红25军长征重要遗址分布',
      storiesTag: 'LONG MARCH STORIES',
      storiesTitle: '长征故事 · 薪火相传',
      storiesSub: '听老兵口述 · 读历史档案 · 传红色基因',
      researchTag: 'RESEARCH OUTPUT',
      researchTitle: '调研成果 · 数据呈现',
      researchSub: '问卷 · 访谈 · 田野调查',
      galleryTag: 'PHOTO GALLERY',
      galleryTitle: '图库 · 光影记录',
      gallerySub: '镜头里的红色记忆',
      teamTag: 'OUR TEAM',
      teamTitle: '团队风采 · 同心同行',
      teamSub: '指导老师 · 实践队员 · 协作单位',
      joinTag: 'CO-BUILD',
      joinTitle: '资源共建 · 携手同行',
      joinSub: '诚邀各界共建红色教育资源'
    },
    map: {
      cityCol: '遗址城市',
      siteCol: '全部遗址',
      legend: '图例',
      legendRoute: '长征路线',
      breadcrumb: '河南省',
      back: '返回河南省',
      phaseAll: '全部阶段',
      phases: ['豫南出发决策段', '豫西南转战段', '豫西入陕段'],
      countSuffix: '处',
      visitedSuffix: '已访',
      noData: '暂无遗址数据',
      searchPlaceholder: '搜索遗址、城市、阶段…',
      flagDeparture: '出发地',
      flagBattle: '关键战役',
      flagExit: '出陕关口',
      viewDetail: '查看详情'
    },
    ticker: {
      label: '实践动态'
    },
    search: {
      placeholder: '搜索内容…',
      empty: '无匹配结果',
      close: '关闭'
    },
    common: {
      viewMore: '查看更多',
      close: '关闭'
    }
  },
  'en-US': {
    nav: {
      home: 'Home',
      map: 'Red Atlas',
      stories: 'Stories',
      research: 'Research',
      redArticles: 'Red Arts',
      gallery: 'Gallery',
      about: 'About',
      join: 'Co-build',
      search: 'Search',
      lang: '中'
    },
    brand: {
      logoText: 'Long March · Red Trail',
      logoSub: ''
    },
    hero: {
      badge: '2026 Summer Social Practice',
      title: 'Retrace the Long March',
      subtitle: 'Pioneers on the Red Trail',
      tagline: 'Inherit Red Genes · Empower Rural Vitalization',
      ctaMap: 'Explore Red Atlas',
      ctaVideo: 'Watch March Video',
      scroll: 'SCROLL',
      stats: {
        sites: 'Sites',
        talks: 'Talks',
        research: 'Research',
        media: 'Media',
        days: 'Days'
      }
    },
    sections: {
      redAtlasTag: 'RED ATLAS',
      redAtlasTitle: 'Red Atlas · Digital Map',
      redAtlasSub: 'Henan · Red 25th Army Long March Sites',
      storiesTag: 'LONG MARCH STORIES',
      storiesTitle: 'Stories · Pass the Torch',
      storiesSub: 'Veterans · Archives · Heritage',
      researchTag: 'RESEARCH OUTPUT',
      researchTitle: 'Research · Data Insights',
      researchSub: 'Surveys · Interviews · Fieldwork',
      galleryTag: 'PHOTO GALLERY',
      galleryTitle: 'Gallery · Moments',
      gallerySub: 'Red Memories in Frames',
      teamTag: 'OUR TEAM',
      teamTitle: 'Team · Walking Together',
      teamSub: 'Advisors · Members · Partners',
      joinTag: 'CO-BUILD',
      joinTitle: 'Co-build · Join Hands',
      joinSub: 'Build Red Education Resources Together'
    },
    map: {
      cityCol: 'Cities',
      siteCol: 'All Sites',
      legend: 'Legend',
      legendRoute: 'Long March Route',
      breadcrumb: 'Henan',
      back: 'Back to Henan',
      phaseAll: 'All Phases',
      phases: ['Decision Phase', 'Turning Phase', 'Crossing Phase'],
      countSuffix: '',
      visitedSuffix: 'visited',
      noData: 'No site data',
      searchPlaceholder: 'Search site, city, phase…',
      flagDeparture: 'Departure',
      flagBattle: 'Key Battle',
      flagExit: 'Exit to Shaanxi',
      viewDetail: 'View Details'
    },
    ticker: {
      label: 'Updates'
    },
    search: {
      placeholder: 'Search…',
      empty: 'No matches',
      close: 'Close'
    },
    common: {
      viewMore: 'View More',
      close: 'Close'
    }
  }
}

export const i18n = createI18n({
  legacy: false,
  locale: 'zh-CN',
  fallbackLocale: 'en-US',
  messages
})

export function toggleLocale() {
  i18n.global.locale.value = i18n.global.locale.value === 'zh-CN' ? 'en-US' : 'zh-CN'
  document.documentElement.lang = i18n.global.locale.value
}