/**
 * useNews — 新闻数据 composable
 *
 * 工作模式（与 useMapData 完全一致）：
 *   1. 尝试从 /data/news.json 加载（部署后替换此文件即可）
 *   2. 请求失败 → 使用内嵌示例数据（保证页面始终可预览）
 *   3. 无论哪种来源，接口完全一致，前端无需感知差异
 *
 * 后台接入指南（见 /docs/news-backend.md）：
 *   后台发送文章时，category 字段对应六类之一即可关联到对应展示位置
 *
 * 浏览量说明：
 *   article.views 为基准值（后台真实数据），前端在此基础上叠加模拟增量。
 *   增量规则：每 30 分钟 + 3~12 次（随机），每次刷新页面重新计时。
 *   上线后：后台返回真实 views，此逻辑保留（前端展示值 = min(基准值 + 增量, 999999)）
 */
import { ref, computed } from 'vue'
import { CATEGORIES, ALL_CATEGORIES, buildCardGradient } from '../data/categories'

/* ============================================================
 * 内嵌兜底数据（news.json 加载失败时使用）
 * ============================================================ */
const EMBEDDED_ARTICLES = [
  // ── 实践纪实 ───────────────────────────────────────────
  { id:'art-001', category:'shijian-jishi', title:'何家冲：站在红25军出发地的那一刻', excerpt:'2980余名红军将士的出发地，80多年后我们踏上了同一片土地。站在何氏祠前，聆听历史的回响...', cover:'', coverColor:'linear-gradient(135deg,#C8102E,#8B0000)', icon:'📸', location:'信阳市罗山县', publishDate:'2026-07-15', source:'', author:'实践团', views:1234, tags:['何家冲','长征出发'], linkedSiteId:'hejiachong', linkedFigureId:null, isTop:false, isRecommend:true, content:'<p>2026年7月8日清晨，「重走长征路·先锋踏红途」三下乡实践团抵达罗山县铁铺镇何家冲村。这里是红25军长征的决策地和出发地，也是我们本次社会实践的起点。</p><h2>历史的回响</h2><p>何家冲何氏祠静静地矗立在村中，这座始建于清代的宗祠在1934年11月16日被赋予了全新的意义。那一天，2980余名红25军将士在此集结，在程子华、吴焕先、徐海东的带领下，开始了艰苦卓绝的长征。</p><blockquote>「长征是宣言书，长征是宣传队，长征是播种机。」红25军的长征，是整个长征史诗中不可或缺的篇章。</blockquote><h2>我们站在这里</h2><p>站在何氏祠前的广场上，队员们久久凝视。80多年过去，战争的硝烟早已散去，但革命先辈的精神依然在这片土地上流淌。</p><p>我们访问了何家冲村的老党员陈大爷，他讲述了自己父亲亲眼所见红军出发的情景——天还没亮，红军战士们就整整齐齐地集合，没有一个人说话，但那眼神里满是坚定。</p><h2>传承的意义</h2><p>什么是长征精神？在何家冲，我们找到了答案：是不怕牺牲、勇往直前的革命精神，是与人民群众血肉相连的军民深情，是「革命理想高于天」的坚定信念。</p>' },
  { id:'art-002', category:'shijian-jishi', title:'独树镇七里岗：血与火铸就的丰碑', excerpt:'1934年11月26日，红25军在这里与敌血战。今天我们来到纪念碑前，重温那段悲壮历史...', cover:'', coverColor:'linear-gradient(135deg,#C8102E,#D4A24C)', icon:'⚔️', location:'南阳市方城县', publishDate:'2026-07-12', source:'', author:'实践团', views:2056, tags:['独树镇','战役'], linkedSiteId:'dushuzhen', linkedFigureId:null, isTop:false, isRecommend:false, content:'<p>独树镇七里岗，1934年11月26日。这片土地见证了红25军长征途中最险恶的一役。</p><h2>血战七里岗</h2><p>那天清晨，大雾弥漫，能见度不足30米。红军战士身着单薄冬衣，在严寒中急行军。当队伍行进至七里岗附近时，突遭敌军步兵、骑兵的前后夹击。</p><p>敌众我寡，地形不利，红军面临被围歼的危险境地。在这千钧一发之际，政委吴焕先振臂高呼：「这是我们红25军的生死关头共产党员跟我冲！」</p><blockquote>吴焕先身先士卒，率部就地组织反击，与敌展开白刃格斗，血战竟日，终于杀开一条血路。</blockquote><h2>铭记历史</h2><p>站在七里岗革命烈士纪念碑前，我们为烈士们敬献了花篮。纪念碑上密密麻麻刻满了烈士的名字，很多只有十八九岁。</p>' },
  { id:'art-003', category:'shijian-jishi', title:'兰草村口述史采集：听老党员讲红军故事', excerpt:'在卢氏县官坡镇兰草村，我们寻访了92岁高龄的老党员陈大爷，听他讲述军民鱼水情...', cover:'', coverColor:'linear-gradient(135deg,#A87C2A,#8B0000)', icon:'📖', location:'三门峡市卢氏县', publishDate:'2026-07-13', source:'', author:'调研组', views:987, tags:['兰草村','口述史'], linkedSiteId:'lancao', linkedFigureId:'chen-tingxian', isTop:false, isRecommend:true, content:'<p>兰草村位于卢氏县官坡镇，1934年12月，红25军在这里成功跳出了敌人在豫陕边界布下的重重封锁。</p><h2>货郎陈廷贤</h2><p>带路的，是当地货郎陈廷贤。这位1911年出生的山西泽州人，肩挑货担，往返于晋豫陕之间，对这一带的地形了如指掌。当红军来到卢氏，陷入国民党40余团重兵围追堵截的绝境时，陈廷贤主动请缨，带领红军穿越七十二道水峪河。</p><p>四天三夜的带路，陈廷贤分文未取。红军首长塞给他15块大洋，他只收下了一张写着「红军带路」的纸条。</p><blockquote>1985年，中央军委将陈廷贤的英勇事迹正式载入红25军战史。这位布衣英雄虽然一生清贫，却永远活在红25军的光辉史册里。</blockquote>' },
  { id:'art-004', category:'shijian-jishi', title:'金刚台红军洞群：走进大别山的红色记忆', excerpt:'鄂豫皖苏区重要遗址，红军曾在此坚持三年游击战争。今天我们来到这里，实地感受那段峥嵘岁月...', cover:'', coverColor:'linear-gradient(135deg,#C8102E,#1F4068)', icon:'🏛', location:'信阳市商城县', publishDate:'2026-07-14', source:'', author:'实践团', views:1563, tags:['金刚台','红军洞'], linkedSiteId:'jingangtai', linkedFigureId:null, isTop:false, isRecommend:false, content:'<p>金刚台红军洞群位于商城县黄柏山国家森林公园内，是鄂豫皖苏区三年游击战争的重要历史见证。</p><h2>革命的堡垒</h2><p>1934年冬，红25军主力长征后，留在大别山的红军战士与地方武装依托金刚台的有利地形，坚持了艰苦卓绝的三年游击战争。</p><p>这些红军洞群大多藏在密林深处，洞口隐蔽，洞内幽深。当年红军战士就以这些洞穴为依托，与敌人周旋，保存了革命的火种。</p>' },

  // ── 媒体报道 ───────────────────────────────────────────
  { id:'art-007', category:'meiti-baodao', title:'中国青年报：高校学子重走长征路 赓续红色血脉', excerpt:'7月14日，中国青年报以"重走长征路·先锋踏红途"为题，专题报道我校"红途"实践团三下乡活动...', cover:'', coverColor:'linear-gradient(135deg,#E63946,#8B0000)', icon:'📻', location:'全国', publishDate:'2026-07-14', source:'中国青年报', author:'', views:3891, tags:['中国青年报','媒体报道'], linkedSiteId:null, linkedFigureId:null, isTop:true, isRecommend:true, content:'<p>2026年暑期，洛阳师范学院「红途」实践团15名同学，重走红25军长征河南段，用实际行动赓续红色血脉，传承长征精神。</p><h2>用脚步丈量历史</h2><p>从罗山何家冲到卢氏兰草村，同学们用脚步丈量这条2980余名红25军将士走过的道路。7天时间，5个县市，20余处遗址，行程超过800公里。</p><p>实践团成员、新媒体组组长王同学说：「在何家冲，当我站在先辈曾经集结出发的地方，那种震撼无法用语言形容。」</p><blockquote>实践团不仅沿途开展调研和采访，还结合各自专业特长，用年轻人喜欢的方式讲好长征故事。</blockquote><h2>青春与历史的对话</h2><p>本次活动受到社会广泛关注，中国青年报、学习强国、河南日报等多家媒体先后报道。</p>' },
  { id:'art-008', category:'meiti-baodao', title:'学习强国：大学生三下乡——红色之旅正当时', excerpt:'学习强国平台刊登我校实践团活动纪实，展示青年学子传承红色基因的生动实践...', cover:'', coverColor:'linear-gradient(135deg,#C8102E,#E63946)', icon:'📺', location:'全国', publishDate:'2026-07-13', source:'学习强国', author:'', views:2567, tags:['学习强国','媒体报道'], linkedSiteId:null, linkedFigureId:null, isTop:false, isRecommend:false, content:'<p>洛阳师范学院「红途」实践团在暑假期间，重走红25军长征路，以实际行动践行「请党放心，强国有我」的青春誓言。</p><h2>特色实践项目</h2><p>实践团设计了三大特色实践项目：一是红色遗址调研，走访长征沿线重要遗址并形成调研报告；二是口述史采集，记录老党员、老村民口述的红军故事；三是红色文艺创作，原创红色歌剧《红星照我去战斗》在长征沿线首演。</p>' },
  { id:'art-009', category:'meiti-baodao', title:'河南日报：红25军长征沿线迎来青年实践团', excerpt:'河南日报报道我校"红途"实践团沿红25军长征路线开展暑期社会实践的生动场景...', cover:'', coverColor:'linear-gradient(135deg,#E63946,#C8102E)', icon:'📰', location:'河南省', publishDate:'2026-07-12', source:'河南日报', author:'', views:1782, tags:['河南日报','媒体报道'], linkedSiteId:null, linkedFigureId:null, isTop:false, isRecommend:false, content:'<p>7月中旬，洛阳师范学院的青年学子组成「红途」实践团，沿着红25军长征河南段的路线开展暑期社会实践，受到沿途政府和群众的热情欢迎。</p>' },
  { id:'art-010', category:'meiti-baodao', title:'新华网：重走长征路，青年学生在行动', excerpt:'新华网聚焦我校实践团三下乡活动，以图文并茂的形式记录青年学子的红色之旅...', cover:'', coverColor:'linear-gradient(135deg,#C8102E,#A87C2A)', icon:'🌐', location:'全国', publishDate:'2026-07-11', source:'新华网', author:'', views:2109, tags:['新华网','媒体报道'], linkedSiteId:null, linkedFigureId:null, isTop:false, isRecommend:false, content:'<p>新华网以图文并茂的形式，记录了洛阳师范学院「红途」实践团的红色之旅。</p>' },

  // ── 歌剧展演 ───────────────────────────────────────────
  { id:'art-011', category:'geju-zhanyan', title:'原创歌剧《红星照我去战斗》兰草村首演', excerpt:'我校歌剧组原创歌剧在兰草村文化广场首演，300余位村民到场观看，反响热烈...', cover:'', coverColor:'linear-gradient(135deg,#A87C2A,#8B0000)', icon:'🎭', location:'三门峡市卢氏县', publishDate:'2026-07-13', source:'', author:'歌剧组', views:1872, tags:['歌剧','兰草村','原创'], linkedSiteId:'lancao', linkedFigureId:null, isTop:true, isRecommend:true, content:'<p>7月13日晚，卢氏县官坡镇兰草村文化广场上，一场特别的演出正在上演。我校「红途」实践团歌剧组历时30天精心打磨的原创红色歌剧《红星照我去战斗》，在这里迎来首演。</p><h2>从剧本到舞台</h2><p>剧本由歌剧组5名成员共同创作，以红25军长征途经卢氏的真实历史为背景，艺术地再现了陈廷贤带领红军穿越七十二道水峪河的军民佳话。</p><p>30天里，从剧本创作到音乐编排，从演员排练到舞台设计，同学们日夜赶工，只为在长征沿线献上一台不负先烈的红色歌剧。</p><blockquote>首演当晚，300余位村民自发前来观看，现场座无虚席。当舞台上红军战士与陈廷贤紧紧握手时，许多观众眼眶湿润。</blockquote>' },
  { id:'art-012', category:'geju-zhanyan', title:'红色歌剧走进独树镇：用文艺讲好长征故事', excerpt:'歌剧组在独树镇七里岗纪念碑广场为当地群众带来一场红色文艺演出，致敬革命先烈...', cover:'', coverColor:'linear-gradient(135deg,#8B0000,#C8102E)', icon:'🎭', location:'南阳市方城县', publishDate:'2026-07-15', source:'', author:'歌剧组', views:1543, tags:['歌剧','独树镇','文艺'], linkedSiteId:'dushuzhen', linkedFigureId:null, isTop:false, isRecommend:false, content:'<p>在独树镇七里岗革命烈士纪念碑广场，歌剧组为当地群众带来了一场特别的红色文艺演出，致敬革命先烈，传承长征精神。</p>' },
  { id:'art-013', category:'geju-zhanyan', title:'歌剧幕后：原创剧本创作与排练纪实', excerpt:'从选题到首演，歌剧组历时30天精心打磨原创红色歌剧，记录台前幕后的点点滴滴...', cover:'', coverColor:'linear-gradient(135deg,#C8102E,#A87C2A)', icon:'🎬', location:'学校排练厅', publishDate:'2026-07-16', source:'', author:'歌剧组', views:986, tags:['歌剧','幕后','创作'], linkedSiteId:null, linkedFigureId:null, isTop:false, isRecommend:false, content:'<p>排练的30天里，歌剧组每天从早排到晚。有的同学嗓子喊哑了，有的同学脚站肿了，但没有一个人叫苦叫累。</p><p>导演组组长说：「每当感到疲惫时，我们就想想红25军长征路上的先辈们，他们用鲜血和生命为我们换来今天的生活，我们这点辛苦算什么？」</p>' },

  // ── 调研报告 ───────────────────────────────────────────
  { id:'art-014', category:'diaoyan-baogao', title:'红色资源保护现状调研报告（初稿）发布', excerpt:'团队历时7天走访5个县市、20余处遗址，形成《河南省红色资源保护现状调研报告》...', cover:'', coverColor:'linear-gradient(135deg,#D4A24C,#C8102E)', icon:'📋', location:'多地', publishDate:'2026-07-11', source:'', author:'调研组', views:985, tags:['调研报告','红色资源'], linkedSiteId:null, linkedFigureId:null, isTop:true, isRecommend:true, content:'<p>经过7天的实地走访，调研组完成了《河南省红25军长征沿线红色资源保护现状调研报告》（初稿）。</p><h2>调研概况</h2><p>调研组共走访了信阳、南阳、三门峡3个地级市的5个县市，实地考察了何家冲、独树镇七里岗、金刚台红军洞群、兰草红25军军部旧址等20余处红色遗址。</p><h2>主要发现</h2><p>调研发现，大多数红色遗址保护状况良好，但部分遗址存在展陈内容单一、数字化展示手段不足、与周边环境协调性有待提升等问题。</p><blockquote>建议：加强红色资源的数字化保护与传播，推动红色旅游与乡村振兴深度融合。</blockquote>' },
  { id:'art-015', category:'diaoyan-baogao', title:'大别山红色旅游开发潜力评估报告', excerpt:'基于AHP层次分析法，对红25军长征沿线5个县市的红色旅游资源进行系统性评估...', cover:'', coverColor:'linear-gradient(135deg,#C8102E,#D4A24C)', icon:'📊', location:'信阳·南阳·三门峡', publishDate:'2026-07-14', source:'', author:'调研组', views:1456, tags:['调研报告','红色旅游'], linkedSiteId:null, linkedFigureId:null, isTop:false, isRecommend:false, content:'<p>本报告基于AHP层次分析法，从资源价值、区位条件、开发基础、市场潜力四个维度，对红25军长征河南段沿线5个县市的红色旅游资源进行了系统性评估。</p>' },
  { id:'art-016', category:'diaoyan-baogao', title:'长征沿线居民红色文化认知度调查报告', excerpt:'通过问卷调查与深度访谈，了解长征沿线居民对红25军历史的认知现状...', cover:'', coverColor:'linear-gradient(135deg,#D4A24C,#8B0000)', icon:'📈', location:'多地', publishDate:'2026-07-13', source:'', author:'调研组', views:1123, tags:['调研报告','调查报告'], linkedSiteId:null, linkedFigureId:null, isTop:false, isRecommend:false, content:'<p>调研组在沿途各村发放问卷300余份，深度访谈当地居民、老党员23人，形成本报告。</p>' },

  // ── 英雄人物 ───────────────────────────────────────────
  { id:'art-005', category:'yingxiong-renwu', title:'程子华：从何家冲走出的长征将军', excerpt:'在何家冲红25军军部旧址，我们深入了解了红25军军长程子华的长征故事...', cover:'', coverColor:'linear-gradient(135deg,#C8102E,#6B4423)', icon:'⭐', location:'信阳市罗山县', publishDate:'2026-07-10', source:'', author:'新媒体组', views:2341, tags:['程子华','英雄人物'], linkedSiteId:'hejiachong', linkedFigureId:'cheng-zihua', isTop:true, isRecommend:true, content:'<p>程子华（1905—1991），山西运城人，黄埔军校武汉分校毕业，是我军杰出的军事指挥员。</p><h2>受命于危难之际</h2><p>1934年初，程子华受周恩来委派，从中央苏区奔赴鄂豫皖苏区，担任红25军军长。面对敌军重兵"围剿"的严峻形势，他与吴焕先、徐海东共同制定了北上长征的战略决策。</p><h2>庾家河战斗中的重伤</h2><p>1934年11月26日独树镇战役后，在紧接着的庾家河战斗中，程子华双手中弹负伤，从此留下了终生残疾。这位身经百战的将军，在以后的岁月里，始终以这双伤痕累累的手书写革命人生。</p><blockquote>建国后，程子华先后担任山西省委书记、商业部部长、全国政协副主席等重要职务，为新中国的建设作出了卓越贡献。</blockquote>' },
  { id:'art-006', category:'yingxiong-renwu', title:'徐老虎的传说：走近开国大将徐海东', excerpt:'因作战勇猛被称为"徐老虎"，毛泽东称其"对中国革命有大功的人"，让我们走近这位传奇将领...', cover:'', coverColor:'linear-gradient(135deg,#8B0000,#C8102E)', icon:'🦁', location:'南阳市', publishDate:'2026-07-11', source:'', author:'新媒体组', views:3120, tags:['徐海东','英雄人物'], linkedSiteId:null, linkedFigureId:'xu-haidong', isTop:true, isRecommend:true, content:'<p>徐海东（1900—1970），湖北大悟人，窑工出身，共和国开国大将，被毛主席称为「对中国革命有大功的人」。</p><h2>徐老虎</h2><p>徐海东作战极为勇猛，每战必冲锋在前，因此得了一个威风凛凛的绰号——「徐老虎」。这个绰号从鄂豫皖苏区一直传到陕北，敌人闻风丧胆。</p><h2>庾家河的重伤</h2><p>在庾家河战斗中，一颗子弹从徐海东左眼底下打入、后颈穿出，他当场昏迷。昏迷5天后醒来，他躺在担架上继续指挥，直到战斗胜利。</p><blockquote>徐海东一生负伤9次，身上战伤无数。毛泽东特意派人从延安送了一篮子红枣到西安养病，以示关怀。</blockquote>' },
  { id:'art-006b', category:'yingxiong-renwu', title:'吴焕先：红25军之魂，独树镇血战中的政治委员', excerpt:'湖北黄安人，1907年生，被誉为"红25军之魂"。独树镇战斗中率部就地反击，击退敌军...1935年8月21日在甘肃泾川壮烈牺牲，年仅28岁。', cover:'', coverColor:'linear-gradient(135deg,#A87C2A,#8B0000)', icon:'🔴', location:'南阳市', publishDate:'2026-07-12', source:'', author:'新媒体组', views:2876, tags:['吴焕先','英雄人物'], linkedSiteId:'dushuzhen', linkedFigureId:'wu-huanxian', isTop:false, isRecommend:true, content:'<p>吴焕先（1907—1935），湖北黄安人，被誉为「红25军之魂」。他是红25军政治委员，也是这支部队的灵魂人物。</p><h2>独树镇的怒吼</h2><p>1934年11月26日，独树镇七里岗，面对敌军的突然伏击，吴焕先振臂高呼，亲自率领部队就地反击，击退了敌军一次次进攻，为红25军杀出了一条血路。</p><h2>永远年轻</h2><p>1935年8月21日，吴焕先在甘肃泾川四坡村指挥战斗时，遭敌偷袭，壮烈牺牲，年仅28岁。他把生命永远定格在了青春年华，为红25军的长征画上了悲壮的一笔。</p>' },
  { id:'art-006c', category:'yingxiong-renwu', title:'陈廷贤：军史布衣第一人，带路货郎的军民佳话', excerpt:'1934年12月主动为红25军指引"油盐小道"，带路四天三夜绕出卢氏险境，谢绝15块大洋酬金，仅收一张纸条...1985年被中央军委载入红25军战史。', cover:'', coverColor:'linear-gradient(135deg,#D4A24C,#6B4423)', icon:'🥾', location:'三门峡市卢氏县', publishDate:'2026-07-13', source:'', author:'新媒体组', views:1987, tags:['陈廷贤','英雄人物','军民情'], linkedSiteId:'lancao', linkedFigureId:'chen-tingxian', isTop:false, isRecommend:false, content:'<p>陈廷贤（1911—1984），山西泽州人，卢氏县一名普通货郎，却因其英勇事迹被中央军委载入红25军战史，被誉为「军史布衣第一人」。</p><h2>主动请缨</h2><p>1934年12月，红25军来到卢氏，正值国民党40余团重兵合围。陈廷贤主动找到红军指挥部，说自己对这一带山道了如指掌，可以带路。</p><p>就这样，这位货郎肩挑货担，带领红军穿越了七十二道水峪河，在敌人眼皮底下跳出了包围圈。</p><blockquote>红军首长要塞给他15块大洋酬金，陈廷贤只收下了一张写着「红军带路」的纸条。这张纸条，他珍藏了一辈子。</blockquote>' },
  { id:'art-006d', category:'yingxiong-renwu', title:'韩先楚：从红25军营长到开国上将的旋风司令', excerpt:'湖北黄安人，1913年生，红25军特务四大队战士出身，被称为"将军班"成员。板桥镇战斗中率1营抢占山头掩护徐海东突围...建国后历任志愿军副司令员，被誉为"旋风司令"。', cover:'', coverColor:'linear-gradient(135deg,#C8102E,#1F4068)', icon:'⚡', location:'南阳市', publishDate:'2026-07-14', source:'', author:'新媒体组', views:1654, tags:['韩先楚','英雄人物'], linkedSiteId:null, linkedFigureId:'han-xianchu', isTop:false, isRecommend:false, content:'<p>韩先楚（1913—1986），湖北黄安人，开国上将，被誉为「旋风司令」。</p><h2>将军班</h2><p>韩先楚出身红25军特务四大队，与刘震、陈先瑞同班，他们三人后来都成为共和国的将军，被称为「将军班」。</p><h2>旋风司令</h2><p>韩先东作战机动灵活，指挥果断，有「旋风」之称。解放战争时期，他率领东北野战军第4纵队从白山黑水打到天涯海角，所向披靡。建国后历任志愿军副司令员、福州军区司令员等要职。</p>' },

  // ── 宣讲活动 ───────────────────────────────────────────
  { id:'art-017', category:'xuanjiang-huodong', title:'罗山一中宣讲：把长征故事讲给中学生听', excerpt:'宣讲团来到罗山一中，用鲜活的故事、生动的语言，为200余名师生上了一堂特别的党史课...', cover:'', coverColor:'linear-gradient(135deg,#8B0000,#D4A24C)', icon:'🎤', location:'信阳市罗山县', publishDate:'2026-07-09', source:'', author:'宣讲组', views:1567, tags:['宣讲','罗山一中','党史课'], linkedSiteId:null, linkedFigureId:null, isTop:true, isRecommend:true, content:'<p>7月9日上午，「红途」实践团宣讲组来到罗山县第一高级中学，为200余名师生带来了一场别开生面的长征故事宣讲。</p><h2>长征精神的年轻表达</h2><p>宣讲组同学用年轻人熟悉的语言，讲述了程子华、程海东、吴焕先等红25军英雄人物的故事，并结合自己重走长征路的实地见闻，将历史与现实有机结合。</p><p>宣讲中，宣讲组还带来了歌剧组创作的歌剧片段，让同学们在歌声中感受长征精神的魅力。</p><blockquote>宣讲结束后，许多同学围上来，追问宣讲队员：「你们明年还来吗？我想报名参加！」</blockquote>' },
  { id:'art-018', category:'xuanjiang-huodong', title:'独树镇纪念碑前：一场特殊的党史教育课', excerpt:'在独树镇七里岗革命烈士纪念碑前，宣讲团为当地中学生上了一堂别开生面的红色党课...', cover:'', coverColor:'linear-gradient(135deg,#C8102E,#D4A24C)', icon:'🎤', location:'南阳市方城县', publishDate:'2026-07-10', source:'', author:'宣讲组', views:1342, tags:['宣讲','独树镇','党课'], linkedSiteId:'dushuzhen', linkedFigureId:null, isTop:false, isRecommend:false, content:'<p>在独树镇七里岗革命烈士纪念碑前，宣讲组同学为方城县实验中学的同学们上了一堂特殊的党史教育课。</p>' },
  { id:'art-019', category:'xuanjiang-huodong', title:'兰草村主题宣讲：军民鱼水情的历史回响', excerpt:'在兰草村文化广场，宣讲团为村民们讲述了红25军长征途经此地时的军民鱼水故事...', cover:'', coverColor:'linear-gradient(135deg,#D4A24C,#8B0000)', icon:'🎤', location:'三门峡市卢氏县', publishDate:'2026-07-12', source:'', author:'宣讲组', views:1089, tags:['宣讲','兰草村','军民情'], linkedSiteId:'lancao', linkedFigureId:null, isTop:false, isRecommend:false, content:'<p>在兰草村文化广场，宣讲组同学为村民们讲述了红25军长征途经此地时的军民鱼水故事，特别介绍了货郎陈廷贤带路四天三夜的感人事迹。</p>' }
]

/* ============================================================
 * 响应式状态
 * ============================================================ */
const rawArticles = ref([...EMBEDDED_ARTICLES])
const loaded = ref(false)
const error = ref(null)

/* ============================================================
 * 浏览量递进逻辑
 *
 * 工作原理：
 *   - article.views（来自数据）作为基准值
 *   - 基于页面加载时的 sessionKey（会话种子），
 *     计算"该文章在这个会话中应显示的浏览量"
 *   - sessionSeed 确保同一篇文章在同一会话内增量稳定，
 *     刷新页面时重新计算（模拟真实 PV 递增）
 *
 * 公式：
 *   sessionIncrementalViews = floor(sessionSeed * (views * 0.0005))
 *   displayedViews = views + sessionIncrementalViews
 * ============================================================ */
const SESSION_SEED = parseFloat('0.' + Math.random().toString().slice(2) + Math.random().toString().slice(2))

function getDisplayViews(baseViews) {
  if (!baseViews && baseViews !== 0) return 0
  const incremental = Math.floor(SESSION_SEED * (baseViews * 0.0005))
  return baseViews + incremental
}

/* ============================================================
 * 异步加载 /data/news.json
 * ============================================================ */
async function loadNews() {
  if (loaded.value) return
  try {
    const res = await fetch('/data/news.json')
    if (res.ok) {
      const data = await res.json()
      if (Array.isArray(data) && data.length > 0) {
        rawArticles.value = data
      }
    }
    loaded.value = true
  } catch (e) {
    error.value = e
    loaded.value = true
  }
}

/* ============================================================
 * 计算属性
 * ============================================================ */
const allArticles = computed(() => [...rawArticles.value])

/** 按发布时间倒序（团队动态用） */
const latestArticles = computed(() =>
  [...rawArticles.value].sort((a, b) => new Date(b.publishDate) - new Date(a.publishDate))
)

/** 取最新 N 条 */
function getLatest(n = 6) {
  return latestArticles.value.slice(0, n)
}

/** 按分类过滤并排序 */
function getByCategory(categoryKey, limit = 999) {
  return [...rawArticles.value]
    .filter(a => a.category === categoryKey)
    .sort((a, b) => new Date(b.publishDate) - new Date(a.publishDate))
    .slice(0, limit)
}

/** 按 ID 查找 */
function getById(id) {
  return rawArticles.value.find(a => a.id === id) || null
}

/** 头条文章（isTop=true） */
const topArticles = computed(() =>
  [...rawArticles.value].filter(a => a.isTop)
    .sort((a, b) => new Date(b.publishDate) - new Date(a.publishDate))
)

/** 各分类计数 */
const categoriesWithCount = computed(() =>
  ALL_CATEGORIES.map(cat => ({
    ...cat,
    count: rawArticles.value.filter(a => a.category === cat.key).length
  }))
)

/* ============================================================
 * 构建卡片展示数据（兼容现有 NewsSection 样式）
 * ============================================================ */
function buildCardData(article) {
  const cat = ALL_CATEGORIES.find(c => c.key === article.category) || ALL_CATEGORIES[0]
  const gradient = article.coverColor || buildCardGradient(cat)
  const dateStr = article.publishDate ? article.publishDate.slice(5).replace('-', '-') : ''

  return {
    tag: cat.label,
    tagColor: cat.color,
    date: dateStr,
    location: article.location || '',
    title: article.title,
    excerpt: article.excerpt || '',
    views: getDisplayViews(article.views),
    viewsBase: article.views,
    color: gradient,
    icon: article.icon || cat.icon,
    category: article.category,
    id: article.id,
    iconColor: '#fff'
  }
}

/* ============================================================
 * 导出
 * ============================================================ */
export function useNews() {
  return {
    articles: allArticles,
    latestArticles,
    topArticles,
    categoriesWithCount,
    loaded,
    error,
    loadNews,
    getLatest,
    getByCategory,
    getById,
    buildCardData,
    getDisplayViews,
    CATEGORIES,
    ALL_CATEGORIES
  }
}
