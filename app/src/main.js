// ============================================
// 入口文件
// ============================================
import { SITES, SITES_BY_CITY, TYPE_CONFIG } from './data/sites.js';
import { LOGO_VARIANTS } from './components/logo.js';

// ============================================
// 1. Logo 渲染与切换
// ============================================
let currentLogo = 'v1-flag';

function renderLogo(variantId) {
  const variant = LOGO_VARIANTS.find(v => v.id === variantId);
  if (!variant) return;
  // 设置到 Header / Footer
  document.getElementById('headerLogo').innerHTML = variant.svg;
  document.getElementById('footerLogo').innerHTML = variant.svg;
  // 预览缩略图
  LOGO_VARIANTS.forEach(v => {
    const el = document.getElementById('preview-' + v.id.split('-')[0].slice(1));
    if (el) el.innerHTML = v.svg;
  });
  // 选中样式
  document.querySelectorAll('[data-logo]').forEach(el => {
    el.style.borderColor = el.dataset.logo === variantId ? '#C8102E' : 'transparent';
    el.style.background = el.dataset.logo === variantId ? 'rgba(200,16,46,0.05)' : 'transparent';
  });
}

window.pickLogo = function(id) {
  currentLogo = id;
  renderLogo(id);
};

renderLogo('v1-flag');

// ============================================
// 2. Hero 装饰星星
// ============================================
function createStars() {
  const container = document.getElementById('heroStars');
  for (let i = 0; i < 30; i++) {
    const star = document.createElement('div');
    star.className = 'hero-star';
    star.style.left = Math.random() * 100 + '%';
    star.style.top = Math.random() * 100 + '%';
    star.style.animationDelay = Math.random() * 4 + 's';
    star.style.animationDuration = (3 + Math.random() * 3) + 's';
    container.appendChild(star);
  }
}
createStars();

// ============================================
// 3. 数字滚动动画
// ============================================
function animateNumbers() {
  const els = document.querySelectorAll('.hero-stat-num, .stat-num');
  els.forEach(el => {
    const target = parseInt(el.textContent);
    const suffix = el.dataset.suffix || '';
    if (isNaN(target)) return;
    let current = 0;
    const duration = 1500;
    const start = performance.now();
    const step = (now) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const ease = 1 - Math.pow(1 - progress, 3);
      current = Math.floor(target * ease);
      el.textContent = current + suffix;
      if (progress < 1) requestAnimationFrame(step);
      else el.textContent = target + suffix;
    };
    requestAnimationFrame(step);
  });
}

// IntersectionObserver 触发
const heroObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      animateNumbers();
      heroObserver.unobserve(entry.target);
    }
  });
});
const heroEl = document.querySelector('.hero-stats');
if (heroEl) heroObserver.observe(heroEl);

// ============================================
// 4. 头部滚动效果
// ============================================
let lastScroll = 0;
window.addEventListener('scroll', () => {
  const header = document.getElementById('siteHeader');
  const cur = window.scrollY;
  if (cur > 50) header.classList.add('scrolled');
  else header.classList.remove('scrolled');
  lastScroll = cur;
});

// ============================================
// 5. 平滑滚动 + 导航激活
// ============================================
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const id = a.getAttribute('href');
    if (id === '#') return;
    const target = document.querySelector(id);
    if (target) {
      e.preventDefault();
      const offset = 80;
      const y = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  });
});

// 滚动监听激活 nav
const navLinks = document.querySelectorAll('.nav-menu a');
const sectionMap = {
  '#hero': '#hero',
  '#map': '#map',
  '#stories': '#stories',
  '#research': '#research',
  '#gallery': '#gallery',
  '#team': '#team',
  '#join': '#join'
};
window.addEventListener('scroll', () => {
  let active = '#hero';
  for (const [id, sel] of Object.entries(sectionMap)) {
    const el = document.querySelector(sel);
    if (el && el.getBoundingClientRect().top <= 100) active = id;
  }
  navLinks.forEach(a => {
    a.classList.toggle('active', a.getAttribute('href') === active);
  });
});

// ============================================
// 6. 红色图谱 - 地图渲染
// ============================================
let mapChart = null;
let currentMapData = null;
let currentLevel = 'henan';

function initMap() {
  mapChart = echarts.init(document.getElementById('mapChart'));
  renderHenanMap();
  renderCityList();
  renderSiteList();
  window.addEventListener('resize', () => mapChart.resize());
}

function renderHenanMap() {
  if (typeof henanJson === 'undefined') {
    document.getElementById('mapChart').innerHTML =
      '<div style="display:flex;align-items:center;justify-content:center;height:600px;color:#888;flex-direction:column;gap:12px;">' +
      '<div style="font-size:14px;">地图数据加载中...</div>' +
      '<div style="font-size:12px;opacity:0.6;">如未显示，请检查网络（需访问 datav.aliyun.com）</div>' +
      '</div>';
    return;
  }
  echarts.registerMap('henan', henanJson);
  currentMapData = henanJson;

  // 按城市聚合景点数量
  const cityData = {};
  SITES.forEach(site => {
    const key = site.city.replace(/[市县区]+$/, '');
    cityData[key] = (cityData[key] || 0) + 1;
  });

  const option = {
    backgroundColor: 'transparent',
    tooltip: {
      trigger: 'item',
      backgroundColor: 'rgba(26,26,26,0.95)',
      borderColor: '#D4A24C',
      borderWidth: 1,
      textStyle: { color: '#fff', fontSize: 13 },
      formatter: function(p) {
        if (p.seriesType === 'scatter') {
          const site = SITES.find(s => s.lng === p.value[0] && s.lat === p.value[1]);
          if (site) {
            return `<div style="padding:4px 8px;min-width:180px;">
              <div style="color:#D4A24C;font-weight:700;font-size:14px;margin-bottom:6px;">★ ${site.name}</div>
              <div style="font-size:12px;opacity:0.8;margin-bottom:4px;">${site.city}</div>
              <div style="font-size:12px;line-height:1.5;">${site.summary}</div>
              <div style="margin-top:8px;padding-top:6px;border-top:1px solid rgba(212,162,76,0.3);font-size:11px;color:#D4A24C;">
                ${TYPE_CONFIG[site.type].name} · ${site.visited ? '✓ 已走访' : '未走访'}
              </div>
            </div>`;
          }
        }
        if (p.name) {
          const count = cityData[p.name] || 0;
          return `<div style="padding:4px 8px;">
            <div style="font-weight:700;color:#D4A24C;margin-bottom:4px;">${p.name}</div>
            <div style="font-size:12px;">${count > 0 ? count + ' 处实践遗址' : '暂无遗址数据'}</div>
          </div>`;
        }
        return p.name;
      }
    },
    geo: {
      map: 'henan',
      roam: false,
      zoom: 1.2,
      label: {
        show: true,
        color: 'rgba(255,255,255,0.7)',
        fontSize: 11
      },
      itemStyle: {
        areaColor: {
          type: 'linear', x: 0, y: 0, x2: 0, y2: 1,
          colorStops: [
            { offset: 0, color: '#3a1a1a' },
            { offset: 1, color: '#2a0f0f' }
          ]
        },
        borderColor: 'rgba(212,162,76,0.4)',
        borderWidth: 1,
        shadowColor: 'rgba(200,16,46,0.3)',
        shadowBlur: 10
      },
      emphasis: {
        disabled: false,
        itemStyle: {
          areaColor: '#C8102E',
          borderColor: '#FFD700',
          borderWidth: 2,
          shadowBlur: 20,
          shadowColor: 'rgba(200,16,46,0.6)'
        },
        label: { color: '#FFD700', fontSize: 13, fontWeight: 700 }
      }
    },
    series: [
      {
        name: '遗址',
        type: 'scatter',
        coordinateSystem: 'geo',
        data: SITES.map(s => ({
          name: s.name,
          value: [s.lng, s.lat, s.type],
          visited: s.visited
        })),
        symbolSize: function(val) {
          return val[2] === 'departure' ? 22 : 16;
        },
        symbol: 'image://data:image/svg+xml;utf8,' + encodeURIComponent(`
          <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40">
            <circle cx="20" cy="20" r="14" fill="rgba(200,16,46,0.3)">
              <animate attributeName="r" values="10;18;10" dur="1.5s" repeatCount="indefinite"/>
              <animate attributeName="opacity" values="0.6;0;0.6" dur="1.5s" repeatCount="indefinite"/>
            </circle>
            <path d="M20 8 L23 16 L31 16 L25 21 L27 29 L20 24 L13 29 L15 21 L9 16 L17 16 Z" fill="#C8102E" stroke="#FFD700" stroke-width="1.5"/>
          </svg>
        `),
        label: {
          show: true,
          position: 'top',
          formatter: '{b}',
          color: '#FFD700',
          fontSize: 11,
          fontWeight: 600,
          textShadowColor: 'rgba(0,0,0,0.8)',
          textShadowBlur: 4
        },
        emphasis: {
          scale: 1.4
        },
        zlevel: 2
      }
    ]
  };

  mapChart.setOption(option);

  // 点击景点
  mapChart.on('click', params => {
    if (params.seriesType === 'scatter') {
      const site = SITES.find(s => s.name === params.name);
      if (site) showSiteDetail(site);
    }
  });
}

function renderCityList() {
  const cities = Object.keys(SITES_BY_CITY);
  const list = document.getElementById('mapCityList');
  list.innerHTML = '<div class="map-side-title">遗址城市</div>' +
    cities.map(city => {
      const sites = SITES_BY_CITY[city];
      const visited = sites.filter(s => s.visited).length;
      return `<div class="map-city" data-city="${city}">
        <div class="map-city-name">${city.split(/[市县]/)[0] || city}</div>
        <div class="map-city-meta">
          <span>📍 ${sites.length}处</span>
          <span>✓ ${visited}已访</span>
        </div>
      </div>`;
    }).join('');
}

function renderSiteList() {
  const list = document.getElementById('mapSiteList');
  list.innerHTML = `<div class="map-side-title">全部遗址（${SITES.length}）</div>` +
    SITES.map(site => {
      const cfg = TYPE_CONFIG[site.type];
      return `<div class="map-city" data-site="${site.id}" style="border-left:3px solid ${cfg.color};">
        <div class="map-city-name" style="display:flex;align-items:center;gap:6px;">
          <span style="color:${cfg.color};">${cfg.icon}</span>
          <span>${site.name}</span>
        </div>
        <div class="map-city-meta">
          <span>${site.typeName}</span>
          <span>${site.visited ? '✓ 已访' : '○ 未访'}</span>
        </div>
      </div>`;
    }).join('');

  // 绑定点击
  list.querySelectorAll('[data-site]').forEach(el => {
    el.addEventListener('click', () => {
      const site = SITES.find(s => s.id === el.dataset.site);
      if (site) showSiteDetail(site);
    });
  });
}

function showSiteDetail(site) {
  const cfg = TYPE_CONFIG[site.type];
  alert(`【${site.name}】\n\n📍 ${site.city}\n🏷 ${site.typeName}（${site.level === 'national' ? '国家级' : '省级'}）\n\n${site.detail}\n\n${site.visited ? '✓ 实践团已于 ' + site.visitDate + ' 走访' : '○ 暂未走访'}\n\n标签：${site.tags.join(' · ')}`);
}

window.resetMap = function() {
  currentLevel = 'henan';
  document.getElementById('mapBreadcrumb').innerHTML =
    '<a href="#" onclick="resetMap()">中国</a><span class="sep">/</span><span class="current">河南省</span>';
  renderHenanMap();
};

// 初始化地图
setTimeout(initMap, 100);

// ============================================
// 7. 通用：fade-in 动画
// ============================================
const fadeObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('in-view');
      fadeObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.1 });

document.querySelectorAll('.news-card, .stat-card, .map-city').forEach(el => {
  el.classList.add('fade-up');
  fadeObserver.observe(el);
});

console.log('🌟 重走长征路·先锋踏红途 网站已加载');
console.log('📍 共加载 ' + SITES.length + ' 处红25军长征遗址');
