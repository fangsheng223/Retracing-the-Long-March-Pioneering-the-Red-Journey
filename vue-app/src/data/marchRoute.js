/**
 * 红25军长征河南省内途经点位（严格按历史行军时序）
 * 数据已校对（花山寨会议 → 何家冲出发 → 突破平汉线 → 入桐柏 → 转兵韩庄 → 独树镇血战 → 伏牛山 → 卢氏入陕）
 * 经纬度为 PRC 行政区中心点（GCJ-02）；如需精确点位，可后续补列
 * 沿史实行军顺序连接相邻两点即可还原路线
 */
export const MARCH_ROUTE = [
  {
    seq: 1,
    name: '花山寨会议旧址',
    city: '光山县',
    prefecture: '信阳市',
    lng: 114.9067,
    lat: 31.9106,
    phase: 'phase-1',
    phaseName: '豫南出发决策段',
    note: '1934年11月，红25军在光山花山寨举行省委会议，决定实施战略转移，为长征出发做最后决策。'
  },
  {
    seq: 2,
    name: '何家冲 · 红25军长征出发地',
    city: '罗山县',
    prefecture: '信阳市',
    lng: 114.5317,
    lat: 32.0493,
    phase: 'phase-1',
    phaseName: '豫南出发决策段',
    note: '1934年11月16日，红25军2980余名将士从何家冲何氏祠出发西征，开始长征。全国重点文物保护单位、河南省重要的爱国主义教育基地。',
    departure: true
  },
  {
    seq: 3,
    name: '平汉铁路突破点 · 东双河/柳林',
    city: '浉河区',
    prefecture: '信阳市',
    lng: 113.8972,
    lat: 32.1234,
    phase: 'phase-1',
    phaseName: '豫南出发决策段',
    note: '1934年11月17日，红25军从浉河区东双河镇、柳林乡一带突破平汉铁路封锁线，挺进豫南。'
  },
  {
    seq: 4,
    name: '箭厂河乡 · 吴焕先故居',
    city: '新县',
    prefecture: '信阳市',
    lng: 114.8836,
    lat: 31.6439,
    phase: 'phase-1',
    phaseName: '豫南出发决策段',
    note: '红25军创始人、红25军政委吴焕先烈士故居地；新县是鄂豫皖苏区首府所在地，长征前红25军的核心整训基地之一。'
  },
  {
    seq: 5,
    name: '桐柏山 · 淮源/歇马岭/平氏',
    city: '桐柏县',
    prefecture: '南阳市',
    lng: 113.4067,
    lat: 32.3783,
    phase: 'phase-2',
    phaseName: '豫西南转战段',
    note: '红25军穿越桐柏山，进入南阳市桐柏县境内的淮源、歇马岭、平氏一带休整，途中曾发生过小规模战斗。'
  },
  {
    seq: 6,
    name: '湖阳镇韩庄 · 战略转兵点',
    city: '唐河县',
    prefecture: '南阳市',
    lng: 112.9017,
    lat: 32.7389,
    phase: 'phase-2',
    phaseName: '豫西南转战段',
    note: '红25军佯攻枣阳后急转东进，从唐河湖阳镇韩庄一带再次转向北上，巧妙甩开敌围追堵截，是长征途中关键战略转兵。'
  },
  {
    seq: 7,
    name: '马谷田/象河关 · 张星江带路',
    city: '泌阳县',
    prefecture: '驻马店市',
    lng: 113.2708,
    lat: 32.7089,
    phase: 'phase-2',
    phaseName: '豫西南转战段',
    note: '红25军绕道伏牛山东麓，由中共鄂豫边工委书记张星江做向导，穿越泌阳县马谷田、象河关抵达方城。'
  },
  {
    seq: 8,
    name: '独树镇七里岗 · 长征血战',
    city: '方城县',
    prefecture: '南阳市',
    lng: 113.1628,
    lat: 33.2845,
    phase: 'phase-2',
    phaseName: '豫西南转战段',
    note: '1934年11月26日拂晓，红25军在方城独树镇七里岗遭敌伏击，于严寒中与敌血战突围，是载入军史的关键战役。全国重点文物保护单位。',
    keyBattle: true
  },
  {
    seq: 9,
    name: '赵村镇/尧山 · 入伏牛山腹地',
    city: '鲁山县',
    prefecture: '平顶山市',
    lng: 112.7450,
    lat: 33.7372,
    phase: 'phase-3',
    phaseName: '豫西入陕段',
    note: '红25军深入伏牛山腹地，于鲁山县赵村镇、尧山一带休整，散存有红军标语、岗哨旧址等革命遗存。'
  },
  {
    seq: 10,
    name: '车村镇 · 伏牛山驻防',
    city: '嵩县',
    prefecture: '洛阳市',
    lng: 112.1286,
    lat: 33.9681,
    phase: 'phase-3',
    phaseName: '豫西入陕段',
    note: '红25军在嵩县车村镇一带驻防休整。'
  },
  {
    seq: 11,
    name: '叫河/三川/陶湾 · 西进受阻改道',
    city: '栾川县',
    prefecture: '洛阳市',
    lng: 111.6167,
    lat: 33.7858,
    phase: 'phase-3',
    phaseName: '豫西入陕段',
    note: '因敌军堵截，红25军在栾川县叫河、三川、陶湾一带改变原计划南下荆紫关的路线，转而西进卢氏。'
  },
  {
    seq: 12,
    name: '官坡兰草/铁锁关 · 出陕关口',
    city: '卢氏县',
    prefecture: '三门峡市',
    lng: 110.8917,
    lat: 33.7826,
    phase: 'phase-3',
    phaseName: '豫西入陕段',
    note: '1934年12月5—8日，卢氏县货郎陈廷贤为红25军带路，绕开敌军主力，胜利穿越豫陕交界七十二道水峪河，抵达铁锁关入陕。',
    exitPoint: true
  }
]

export const PHASES = [
  { id: 'all', name: '全部阶段', nameEn: 'All Phases' },
  { id: 'phase-1', name: '豫南出发决策段', nameEn: 'Decision Phase' },
  { id: 'phase-2', name: '豫西南转战段', nameEn: 'Turning Phase' },
  { id: 'phase-3', name: '豫西入陕段', nameEn: 'Crossing Phase' }
]

// 河南 18 个地级市 adcode（用于按市加载 GeoJSON）
// datav.aliyun.com 路径：/areas_v3/bound/{adcode}_full.json
// 各市辖区中心经纬度（WGS84 → GCJ-02 近似），用于切换市级时地图居中
export const HENAN_PREFECTURES = {
  '郑州市':   { adcode: 410100, lng: 113.6254, lat: 34.7466 },
  '开封市':   { adcode: 410200, lng: 114.3413, lat: 34.7971 },
  '洛阳市':   { adcode: 410300, lng: 112.4540, lat: 34.6197 },
  '平顶山市': { adcode: 410400, lng: 113.1844, lat: 33.7660 },
  '安阳市':   { adcode: 410500, lng: 114.3925, lat: 36.0986 },
  '鹤壁市':   { adcode: 410600, lng: 114.2974, lat: 35.7475 },
  '新乡市':   { adcode: 410700, lng: 113.9268, lat: 35.3034 },
  '焦作市':   { adcode: 410800, lng: 113.2418, lat: 35.2159 },
  '濮阳市':   { adcode: 410900, lng: 115.0292, lat: 35.7618 },
  '许昌市':   { adcode: 411000, lng: 113.8263, lat: 34.0371 },
  '漯河市':   { adcode: 411100, lng: 114.0169, lat: 33.5810 },
  '三门峡市': { adcode: 411200, lng: 111.2013, lat: 34.7726 },
  '南阳市':   { adcode: 411300, lng: 112.5288, lat: 33.0035 },
  '商丘市':   { adcode: 411400, lng: 115.6504, lat: 34.4181 },
  '信阳市':   { adcode: 411500, lng: 114.0691, lat: 32.1231 },
  '周口市':   { adcode: 411600, lng: 114.6496, lat: 33.6213 },
  '驻马店市': { adcode: 411700, lng: 114.0249, lat: 32.9802 },
  '济源市':   { adcode: 419001, lng: 112.5902, lat: 35.0900 }
}

// 河南省整体中心（用于河南省整体视图居中）
export const HENAN_CENTER = { lng: 113.5, lat: 33.9 }