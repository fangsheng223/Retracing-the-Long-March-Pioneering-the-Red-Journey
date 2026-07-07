// 红25军长征河南段重要遗址数据
// 引用：河南省红色旅游经典线路 + 革命文物名录
export const SITES = [
  {
    id: 'hejiachong',
    name: '何家冲',
    city: '信阳市罗山县',
    adcode: 411521,
    lng: 114.5317,
    lat: 32.0493,
    type: 'departure',
    typeName: '长征出发地',
    level: 'national',
    summary: '1934年11月16日，红25军2980余名将士从何家冲何氏祠出发，开始长征。',
    detail: '何家冲是红25军长征的决策地和出发地。军部旧址为何氏祠，1986年被列为河南省重点文物保护单位，2006年被列为全国重点文物保护单位。',
    tags: ['红25军出发地', '全国重点文物保护单位'],
    visited: true,
    visitDate: '2026-07-08'
  },
  {
    id: 'dushuzhen',
    name: '独树镇七里岗',
    city: '南阳市方城县',
    adcode: 411322,
    lng: 113.1628,
    lat: 33.2845,
    type: 'battle',
    typeName: '经典战役',
    level: 'national',
    summary: '1934年11月26日，红25军在此遭遇敌伏击，血战突围，是长征关键一战。',
    detail: '独树镇战役是红25军长征途中最险恶的战役之一。红军将士在严寒中与敌血战，是载入长征史的经典战例。纪念碑现为全国重点文物保护单位。',
    tags: ['红25军战役', '全国重点文物保护单位'],
    visited: true,
    visitDate: '2026-07-10'
  },
  {
    id: 'guoshanmiao',
    name: '过山庙宿营地',
    city: '南阳市方城县',
    adcode: 411322,
    lng: 113.0834,
    lat: 33.2102,
    type: 'camp',
    typeName: '宿营旧址',
    level: 'provincial',
    summary: '红25军长征途经方城小史店镇时驻扎休整的关键节点。',
    detail: '2021年12月被列入河南省第八批省级文物保护单位，同年入选河南省第二批革命文物名录。',
    tags: ['省级文物保护单位', '革命旧址'],
    visited: false,
    visitDate: null
  },
  {
    id: 'lancao',
    name: '兰草红25军军部旧址',
    city: '三门峡市卢氏县',
    adcode: 411224,
    lng: 110.8917,
    lat: 33.7826,
    type: 'hq',
    typeName: '军部旧址',
    level: 'provincial',
    summary: '1934年12月8日，红25军从兰草直扑豫陕要塞铁锁关，胜利入陕。',
    detail: '在卢氏县官坡镇兰草村，军部指挥突围成功。当地货郎陈廷贤带路，红25军从"七十二道水峪河"小道突围，留下军民鱼水情的佳话。',
    tags: ['军部旧址', '红色故事'],
    visited: true,
    visitDate: '2026-07-12'
  },
  {
    id: 'jingangtai',
    name: '金刚台红军洞群',
    city: '信阳市商城县',
    adcode: 411524,
    lng: 115.5028,
    lat: 31.7869,
    type: 'relic',
    typeName: '革命遗址',
    level: 'national',
    summary: '鄂豫皖苏区重要遗址，红军曾在此坚持三年游击战争。',
    detail: '金刚台红军洞群是红25军和地方红军坚持大别山革命斗争的重要见证，现为全国红色旅游经典景区。',
    tags: ['红军洞群', '国家AAAA级景区'],
    visited: false,
    visitDate: null
  },
  {
    id: 'siwangshan',
    name: '四望山新四军第五师师部旧址',
    city: '信阳市浉河区',
    adcode: 411502,
    lng: 113.8972,
    lat: 32.1234,
    type: 'hq',
    typeName: '师部旧址',
    level: 'national',
    summary: '新四军第五师师部所在地，豫南抗日根据地指挥中心。',
    detail: '四望山是豫南地区抗日斗争的重要根据地，李先念等曾在此领导抗日武装斗争。',
    tags: ['抗日根据地', '新四军'],
    visited: false,
    visitDate: null
  }
];

// 按城市分组
export const SITES_BY_CITY = SITES.reduce((acc, site) => {
  const city = site.city;
  if (!acc[city]) acc[city] = [];
  acc[city].push(site);
  return acc;
}, {});

// 类型配置
export const TYPE_CONFIG = {
  departure: { name: '长征出发地', color: '#D4A24C', icon: '★' },
  battle:    { name: '经典战役',   color: '#C8102E', icon: '⚔' },
  camp:      { name: '宿营旧址',   color: '#E63946', icon: '⌂' },
  hq:        { name: '军部旧址',   color: '#8B0000', icon: '⌘' },
  relic:     { name: '革命遗址',   color: '#A87C2A', icon: '◈' }
};
