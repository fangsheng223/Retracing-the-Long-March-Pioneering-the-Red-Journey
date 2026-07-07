/**
 * Logo 方案 - "红途" 标识
 * 主题：传承红色基因·赓续红色血脉
 * 3 套备选方案，结构相同仅图形差异
 */

export const LOGO_VARIANTS = [
  {
    id: 'v1-flag',
    name: '方案一 · 红旗型',
    desc: '庄严大气，党旗+红星识别度高',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
      <defs>
        <linearGradient id="g1" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#C8102E"/>
          <stop offset="1" stop-color="#8B0000"/>
        </linearGradient>
      </defs>
      <circle cx="50" cy="50" r="46" fill="url(#g1)" stroke="#D4A24C" stroke-width="2"/>
      <path d="M50 18 L58 36 L78 36 L62 48 L68 68 L50 56 L32 68 L38 48 L22 36 L42 36 Z" fill="#FFD700" stroke="#D4A24C" stroke-width="1"/>
      <text x="50" y="88" text-anchor="middle" font-size="10" fill="#D4A24C" font-family="serif" font-weight="bold" letter-spacing="2">红  途</text>
    </svg>`
  },
  {
    id: 'v2-seal',
    name: '方案二 · 印章型',
    desc: '中式印章风，传统文化感强烈',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
      <rect x="14" y="14" width="72" height="72" rx="4" fill="#C8102E" stroke="#8B0000" stroke-width="3"/>
      <rect x="22" y="22" width="56" height="56" rx="2" fill="none" stroke="#FFD700" stroke-width="1.5" stroke-dasharray="2 2"/>
      <path d="M50 28 L56 42 L72 42 L60 52 L64 68 L50 58 L36 68 L40 52 L28 42 L44 42 Z" fill="#FFD700"/>
      <text x="50" y="86" text-anchor="middle" font-size="9" fill="#FFD700" font-family="serif" font-weight="bold" letter-spacing="3">红  途</text>
    </svg>`
  },
  {
    id: 'v3-shield',
    name: '方案三 · 徽章型',
    desc: '现代徽章风，年轻化+庄重感兼具',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
      <defs>
        <linearGradient id="g3" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#E63946"/>
          <stop offset="1" stop-color="#8B0000"/>
        </linearGradient>
      </defs>
      <path d="M50 12 L82 24 L82 56 Q82 76 50 90 Q18 76 18 56 L18 24 Z" fill="url(#g3)" stroke="#D4A24C" stroke-width="2"/>
      <path d="M50 30 L56 44 L72 44 L60 54 L64 68 L50 58 L36 68 L40 54 L28 44 L44 44 Z" fill="#FFD700" stroke="#D4A24C" stroke-width="0.5"/>
      <text x="50" y="82" text-anchor="middle" font-size="11" fill="#FFD700" font-family="serif" font-weight="bold" letter-spacing="2">红途</text>
    </svg>`
  }
];
