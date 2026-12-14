// ============================================================
// DEMO 数据集 — 固定种子模拟数据，逻辑自洽，仅用于视觉演示
// 所有数字均为演示模拟，不代表真实行情，不构成投资建议
// ============================================================

export type Lifecycle =
  | '信息萌芽期'
  | '逻辑形成期'
  | '资金试探期'
  | '初期发酵期'
  | '加速扩散期'
  | '市场高潮期'
  | '高位分歧期'
  | '热度退潮期'
  | '阶段不确定'

export const LIFECYCLE_STAGES: { name: Lifecycle; color: string; desc: string }[] = [
  { name: '信息萌芽期', color: '#2E5BFF', desc: '首次出现，关注度较低' },
  { name: '逻辑形成期', color: '#00E5FF', desc: '多条独立消息开始验证' },
  { name: '资金试探期', color: '#A855F7', desc: '局部成交量异动' },
  { name: '初期发酵期', color: '#FFD369', desc: '板块开始联动' },
  { name: '加速扩散期', color: '#FF9A3C', desc: '热度与涨幅同步扩大' },
  { name: '市场高潮期', color: '#FF365C', desc: '高关注、高拥挤度' },
  { name: '高位分歧期', color: '#B3223C', desc: '放量震荡、内部分化' },
  { name: '热度退潮期', color: '#6B7688', desc: '热度衰减、资金退出' },
]

export type Tag = '政策' | '产业' | '公司' | '海外' | '研报'

export interface NewsItem {
  id: string
  time: string
  tag: Tag
  title: string
  source: string
  importance: number
  themeId: string
  impact: '利好' | '中性' | '风险'
  content: string
  fresh?: boolean
}

export interface StockRef {
  name: string
  code: string
  note: string
  change: number
}

export interface Theme {
  id: string
  name: string
  code: string
  headline: string
  event: number
  freshness: number
  certainty: number
  catalyst: number
  reaction: number
  heatGrowth: number
  participation: number
  risk: number
  lifecycle: Lifecycle
  eventSummary: string
  newInfo: string
  sectors: string[]
  indirect: string[]
  stocks: StockRef[]
  catalysts: string[]
  counter: string[]
  invalidate: string[]
  research: string
  newsIds: string[]
}

// 预期差引擎：八大评分因子（权重与文档一致）
export function themeScore(t: Theme): number {
  const v =
    t.event * 0.2 +
    t.freshness * 0.1 +
    t.certainty * 0.15 +
    t.catalyst * 0.15 +
    (100 - t.reaction) * 0.15 +
    t.heatGrowth * 0.1 +
    t.participation * 0.05 +
    (100 - t.risk) * 0.1
  return Math.round(v * 10) / 10
}

export const THEMES: Theme[] = [
  {
    id: 'solid',
    name: '固态电池',
    code: 'TH-0417',
    headline: '消息强度持续走高，但板块定价仍停留在中试阶段',
    event: 96,
    freshness: 92,
    certainty: 84,
    catalyst: 93,
    reaction: 32,
    heatGrowth: 88,
    participation: 46,
    risk: 38,
    lifecycle: '逻辑形成期',
    eventSummary:
      '部委层面提出加快全固态电池标准体系建设，多家电池厂公布中试线进度，产业链出现同一时间窗口内的多源验证。',
    newInfo: '首次出现“标准体系 + 中试线 + 装车验证”三点共振，而非单一实验室进展。',
    sectors: ['固态电池', '锂电材料', '电池设备'],
    indirect: ['硫化物电解质', '干法电极设备', '锂资源', '整车测试'],
    catalysts: ['标准征求意见稿发布', '中试线量产节点', '车企装车验证公告'],
    counter: ['全固态量产成本仍高，短期难以规模化', '部分概念公司并无实际订单', '前期主题资金存在博弈惯性'],
    invalidate: ['标准落地时间显著推迟', '中试线良率持续不达预期', '下游装车验证取消'],
    research: '事件强度与价格反应存在明显差异，具备持续跟踪价值，但需等待订单或装车数据验证。',
    stocks: [
      { name: '宁德时代', code: '300750', note: '固态电池技术路线储备', change: 1.84 },
      { name: '赣锋锂业', code: '002460', note: '硫化物电解质布局', change: 2.61 },
      { name: '当升科技', code: '300073', note: '高镍正极材料', change: -0.42 },
      { name: '先导智能', code: '300450', note: '干法电极设备', change: 0.97 },
    ],
    newsIds: ['n1', 'n2', 'n5', 'n9'],
  },
  {
    id: 'space',
    name: '商业航天',
    code: 'TH-0322',
    headline: '发射排期密集，市场仅对个别环节定价',
    event: 92,
    freshness: 88,
    certainty: 74,
    catalyst: 90,
    reaction: 41,
    heatGrowth: 85,
    participation: 58,
    risk: 42,
    lifecycle: '资金试探期',
    eventSummary: '多家商业火箭公司公布年度发射计划，卫星互联网组网节奏加快，配套供应链开始出现排产信息。',
    newInfo: '首次出现“发射排期 + 组网招标 + 配套排产”同向信号，产业链由主题走向订单验证。',
    sectors: ['商业航天', '卫星互联网', '军工电子'],
    indirect: ['火箭发动机', '星载相控阵', '地面终端', '测控系统'],
    catalysts: ['重大发射任务窗口', '组网卫星招标', '可回收火箭首飞'],
    counter: ['发射失败风险对情绪冲击较大', '订单确认到收入存在较长周期', '部分标的估值已隐含较高预期'],
    invalidate: ['关键发射任务延期或失败', '组网招标规模低于预期'],
    research: '处于资金试探阶段，发射窗口是明确催化节点，但需区分真实配套与概念关联。',
    stocks: [
      { name: '航天电子', code: '600879', note: '测控与电子配套', change: 3.12 },
      { name: '中国卫星', code: '600118', note: '卫星总体制造', change: 1.43 },
      { name: '铖昌科技', code: '001270', note: '星载相控阵芯片', change: 4.26 },
    ],
    newsIds: ['n3', 'n7', 'n11'],
  },
  {
    id: 'cooling',
    name: '液冷服务器',
    code: 'TH-0288',
    headline: '算力扩张确定，散热环节的订单验证正在补位',
    event: 84,
    freshness: 86,
    certainty: 82,
    catalyst: 88,
    reaction: 47,
    heatGrowth: 83,
    participation: 66,
    risk: 36,
    lifecycle: '初期发酵期',
    eventSummary: '头部互联网企业上调 AI 数据中心资本开支，机柜功率密度提升，液冷从可选项变为刚需环节。',
    newInfo: '数据中心资本开支指引上修，叠加单机柜功率突破风冷极限，液冷渗透率预期抬升。',
    sectors: ['液冷服务器', '数据中心', '温控设备'],
    indirect: ['冷却液', 'CDU 冷量分配', '热交换器', '机房改造'],
    catalysts: ['数据中心招标落地', '液冷标准发布', '头部厂商季度指引'],
    counter: ['资本开支指引存在下修可能', '液冷技术路线尚未收敛', '竞争加剧压制毛利率'],
    invalidate: ['资本开支增速明显放缓', '风冷方案出现能效突破'],
    research: '板块开始联动，订单与出货数据是关键验证点，属于初期发酵阶段的高关注方向。',
    stocks: [
      { name: '英维克', code: '002837', note: '数据中心温控', change: 3.88 },
      { name: '申菱环境', code: '301018', note: '机房液冷方案', change: 2.14 },
      { name: '高澜股份', code: '300499', note: '液冷板与 CDU', change: 1.62 },
    ],
    newsIds: ['n4', 'n8', 'n12'],
  },
  {
    id: 'packaging',
    name: '先进封装',
    code: 'TH-0351',
    headline: '算力芯片迭代带动封装升级，价格反应温和',
    event: 87,
    freshness: 79,
    certainty: 80,
    catalyst: 86,
    reaction: 39,
    heatGrowth: 78,
    participation: 62,
    risk: 40,
    lifecycle: '逻辑形成期',
    eventSummary: '新一代 AI 芯片采用 2.5D/3D 先进封装，国内封测厂扩产计划与设备招标同步推进。',
    newInfo: '先进封装由“跟随扩产”转向“与芯片迭代同步定义”，设备与材料端出现新增需求。',
    sectors: ['先进封装', '封测', '半导体设备'],
    indirect: ['CMP 设备', '临时键合胶', '载板', '检测设备'],
    catalysts: ['封测厂扩产招标', '新品芯片量产', '设备验收节点'],
    counter: ['扩产周期长，短期业绩弹性有限', '海外设备限制存在不确定性'],
    invalidate: ['芯片迭代节奏放缓', '扩产计划推迟'],
    research: '产业逻辑正在形成，属于典型“消息先行、价格滞后”的观察窗口。',
    stocks: [
      { name: '长电科技', code: '600584', note: '先进封装产能', change: 1.28 },
      { name: '通富微电', code: '002156', note: 'Chiplet 封装', change: 2.05 },
      { name: '华海清科', code: '688120', note: 'CMP 设备', change: -0.63 },
    ],
    newsIds: ['n6', 'n10', 'n13'],
  },
  {
    id: 'glass',
    name: 'AI 眼镜',
    code: 'TH-0519',
    headline: '终端新品密集发布，热度已进入扩散中段',
    event: 91,
    freshness: 72,
    certainty: 70,
    catalyst: 82,
    reaction: 73,
    heatGrowth: 72,
    participation: 78,
    risk: 55,
    lifecycle: '加速扩散期',
    eventSummary: '多家终端厂商发布 AI 眼镜新品，供应链备货与渠道铺货同步推进。',
    newInfo: '产品由概念展示转向规模备货，光学与微显示环节出现明确排产。',
    sectors: ['AI 眼镜', '消费电子', '光学元件'],
    indirect: ['MicroLED', '衍射光波导', '声学器件', '精密结构件'],
    catalysts: ['新品首销数据', '运营商渠道合作', '下一代产品发布'],
    counter: ['终端销量尚未验证', '同质化竞争加剧', '供应链备货可能高于真实需求'],
    invalidate: ['首销数据显著低于预期', '渠道库存高企'],
    research: '热度与价格同步扩张，赔率下降，适合跟踪销量验证而非追高。',
    stocks: [
      { name: '歌尔股份', code: '002241', note: '声学与整机代工', change: 5.41 },
      { name: '水晶光电', code: '002273', note: '光学元件', change: 4.02 },
      { name: '博士眼镜', code: '300622', note: '渠道合作', change: 6.73 },
    ],
    newsIds: ['n14', 'n15'],
  },
  {
    id: 'robot',
    name: '人形机器人',
    code: 'TH-0102',
    headline: '关注度处于高位，板块内部已出现明显分化',
    event: 95,
    freshness: 62,
    certainty: 76,
    catalyst: 72,
    reaction: 92,
    heatGrowth: 55,
    participation: 88,
    risk: 72,
    lifecycle: '高位分歧期',
    eventSummary: '人形机器人量产节奏讨论升温，但核心零部件订单尚未形成一致预期。',
    newInfo: '量产时间表再度提前，但供应链口径存在分歧。',
    sectors: ['人形机器人', '减速器', '伺服系统'],
    indirect: ['丝杠', '灵巧手', '传感器', '电机'],
    catalysts: ['量产发布会', '零部件定点公告'],
    counter: ['估值已反映较高量产预期', '实际订单与产能爬坡存在落差'],
    invalidate: ['量产时间表推迟', '核心零部件定点不及预期'],
    research: '高位分歧阶段，事件强度仍高但价格已充分反应，预期差空间有限。',
    stocks: [
      { name: '三花智控', code: '002050', note: '执行器总成', change: -1.24 },
      { name: '绿的谐波', code: '688017', note: '谐波减速器', change: -2.86 },
      { name: '鸣志电器', code: '603728', note: '空心杯电机', change: 1.03 },
    ],
    newsIds: ['n16'],
  },
  {
    id: 'lowalt',
    name: '低空经济',
    code: 'TH-0473',
    headline: '地方试点扩容，板块进入初期联动',
    event: 78,
    freshness: 82,
    certainty: 70,
    catalyst: 79,
    reaction: 55,
    heatGrowth: 66,
    participation: 54,
    risk: 48,
    lifecycle: '初期发酵期',
    eventSummary: '多地公布低空飞行试点与基础设施规划，空域管理细则逐步落地。',
    newInfo: '试点城市扩容，基础设施从规划走向招标。',
    sectors: ['低空经济', '通航', '空管系统'],
    indirect: ['eVTOL 整机', '低空雷达', '通信导航', '起降场建设'],
    catalysts: ['地方基础设施招标', '适航认证进展', '试点航线开通'],
    counter: ['商业模式尚不清晰', '适航与空域审批周期长'],
    invalidate: ['试点推进低于预期', '安全事故影响政策节奏'],
    research: '处于初期联动阶段，关注基础设施招标带来的订单验证机会。',
    stocks: [
      { name: '中信海直', code: '000099', note: '通航运营', change: 2.37 },
      { name: '莱斯信息', code: '688631', note: '空管系统', change: 1.86 },
      { name: '万丰奥威', code: '002085', note: 'eVTOL 布局', change: 0.62 },
    ],
    newsIds: ['n17', 'n18'],
  },
  {
    id: 'pv',
    name: '传统光伏',
    code: 'TH-0061',
    headline: '热度持续衰减，价格已先行反映供给出清预期',
    event: 62,
    freshness: 50,
    certainty: 43,
    catalyst: 38,
    reaction: 81,
    heatGrowth: 32,
    participation: 72,
    risk: 66,
    lifecycle: '热度退潮期',
    eventSummary: '产业链价格出现阶段性企稳，但新增催化有限，市场关注度持续下降。',
    newInfo: '硅料价格小幅回升，但库存去化速度仍偏慢。',
    sectors: ['光伏', '硅料', '组件'],
    indirect: ['逆变器', '光伏玻璃', '支架'],
    catalysts: ['行业自律限产', '库存拐点'],
    counter: ['产能出清周期长', '价格反弹持续性存疑'],
    invalidate: ['库存再次累积', '需求端明显走弱'],
    research: '热度退潮阶段，事件强度与价格反应倒挂，暂不作为重点研究候选。',
    stocks: [
      { name: '通威股份', code: '600438', note: '硅料与电池片', change: -0.84 },
      { name: '隆基绿能', code: '601012', note: '组件一体化', change: 0.32 },
    ],
    newsIds: ['n19'],
  },
]

export const themeById = (id: string): Theme => THEMES.find((t) => t.id === id) ?? THEMES[0]
export const scoreOf = (id: string): number => themeScore(themeById(id))

/** 每个题材固定一个色相，用于情报流 / 主线榜的彩色积木配色 */
export const THEME_HUES: Record<string, number> = {
  solid: 44,
  space: 214,
  cooling: 190,
  packaging: 264,
  glass: 158,
  robot: 316,
  lowalt: 22,
  pv: 98,
}
export const themeHue = (id: string): number => THEME_HUES[id] ?? 190

export const NEWS: NewsItem[] = [
  {
    id: 'n1',
    time: '10:42',
    tag: '政策',
    title: '部委提出加快全固态电池标准体系建设，明确中试与装车验证节点',
    source: '政策公开信息',
    importance: 98,
    themeId: 'solid',
    impact: '利好',
    content:
      '相关文件提出加快固态电池标准体系研究，覆盖材料、电芯、安全测试与装车验证环节。文件同时提到支持中试线建设，行业标准化进程有望提速。',
  },
  {
    id: 'n2',
    time: '10:38',
    tag: '产业',
    title: '多家电池厂公布全固态中试线进度，硫化物路线出现同向验证',
    source: '产业快讯',
    importance: 95,
    themeId: 'solid',
    impact: '利好',
    content:
      '三家电池企业在中试线良率与电解质材料上给出相近口径，产业链首次出现多源交叉验证。需注意中试线到规模化量产仍有较长距离。',
  },
  {
    id: 'n3',
    time: '10:31',
    tag: '产业',
    title: '商业火箭年度发射排期公布，卫星组网节奏同步加快',
    source: '产业快讯',
    importance: 91,
    themeId: 'space',
    impact: '利好',
    content: '年度发射计划密度提升，配套卫星招标同步推进，火箭发动机与星载电子环节出现排产信息。',
  },
  {
    id: 'n4',
    time: '10:26',
    tag: '海外',
    title: '海外头部云厂商上调 AI 数据中心资本开支指引',
    source: '海外公开信息',
    importance: 93,
    themeId: 'cooling',
    impact: '利好',
    content: '资本开支指引上修，单机柜功率密度提升，液冷与电力配套需求预期同步抬升。',
  },
  {
    id: 'n5',
    time: '10:19',
    tag: '公司',
    title: '某电池材料企业公告：固态电解质中试线进入设备调试阶段',
    source: '公司公告',
    importance: 88,
    themeId: 'solid',
    impact: '利好',
    content: '公司披露硫化物电解质中试线进入设备联调，预计下一阶段开展客户送样。公告未披露具体订单。',
  },
  {
    id: 'n6',
    time: '10:12',
    tag: '产业',
    title: '先进封装扩产计划落地，设备招标窗口提前',
    source: '产业快讯',
    importance: 86,
    themeId: 'packaging',
    impact: '利好',
    content: '封测厂扩产计划与新一代算力芯片迭代节奏对齐，CMP、键合与检测设备招标提前。',
  },
  {
    id: 'n7',
    time: '10:05',
    tag: '政策',
    title: '地方发布低空基础设施规划，试点城市范围扩容',
    source: '政策公开信息',
    importance: 84,
    themeId: 'lowalt',
    impact: '利好',
    content: '规划覆盖起降场、通信导航与空管系统，部分项目进入招标阶段。',
  },
  {
    id: 'n8',
    time: '09:58',
    tag: '研报',
    title: '液冷渗透率测算更新：高功率机柜推动行业进入加速期',
    source: '公开研究报告',
    importance: 80,
    themeId: 'cooling',
    impact: '中性',
    content: '报告认为液冷渗透率将在未来两年快速提升，但技术路线与竞争格局仍存在不确定性。',
  },
  {
    id: 'n9',
    time: '09:51',
    tag: '研报',
    title: '固态电池产业链跟踪：关注电解质与干法电极设备环节',
    source: '公开研究报告',
    importance: 82,
    themeId: 'solid',
    impact: '中性',
    content: '报告梳理固态电池关键环节，提示关注设备与材料的验证节奏，同时强调量产成本约束。',
  },
  {
    id: 'n10',
    time: '09:44',
    tag: '公司',
    title: '封测企业披露扩产进度：先进封装产能进入爬坡阶段',
    source: '公司公告',
    importance: 79,
    themeId: 'packaging',
    impact: '利好',
    content: '公司披露先进封装产能爬坡计划，客户验证进展正常，具体收入贡献仍需观察。',
  },
  {
    id: 'n11',
    time: '09:37',
    tag: '公司',
    title: '卫星电子配套企业公告中标星载相控阵组件项目',
    source: '公司公告',
    importance: 87,
    themeId: 'space',
    impact: '利好',
    content: '公司公告中标星载相控阵组件项目，金额占比有限，但验证了配套关系。',
  },
  {
    id: 'n12',
    time: '09:33',
    tag: '产业',
    title: '数据中心温控招标密集，液冷方案占比提升',
    source: '产业快讯',
    importance: 83,
    themeId: 'cooling',
    impact: '利好',
    content: '新一轮数据中心温控招标中液冷方案占比提升，CDU 与冷却液环节受到关注。',
  },
  {
    id: 'n13',
    time: '09:31',
    tag: '海外',
    title: '海外半导体设备交期延长，先进封装扩产节奏受关注',
    source: '海外公开信息',
    importance: 77,
    themeId: 'packaging',
    impact: '中性',
    content: '部分设备交期延长，可能影响扩产节奏，也可能强化国产设备替代预期。',
  },
  {
    id: 'n14',
    time: '09:30',
    tag: '公司',
    title: 'AI 眼镜新品开启首销，渠道备货高于上一代',
    source: '公司公告',
    importance: 85,
    themeId: 'glass',
    impact: '利好',
    content: '新品首销开启，渠道备货量提升，实际动销数据仍需跟踪。',
  },
  {
    id: 'n15',
    time: '09:28',
    tag: '产业',
    title: '光学元件厂商进入 AI 眼镜供应链备货周期',
    source: '产业快讯',
    importance: 81,
    themeId: 'glass',
    impact: '利好',
    content: '光学与微显示环节进入备货周期，排产计划较上季度提升。',
  },
  {
    id: 'n16',
    time: '09:25',
    tag: '产业',
    title: '人形机器人量产时间表再度提前，供应链口径出现分歧',
    source: '产业快讯',
    importance: 90,
    themeId: 'robot',
    impact: '中性',
    content: '整机厂释放提前量产信号，但零部件厂商订单口径不一致，需警惕预期过热。',
  },
  {
    id: 'n17',
    time: '09:22',
    tag: '政策',
    title: '低空飞行试点细则发布，空域管理流程进一步明确',
    source: '政策公开信息',
    importance: 80,
    themeId: 'lowalt',
    impact: '利好',
    content: '细则明确试点空域申请流程，基础设施与运营主体迎来规范化窗口。',
  },
  {
    id: 'n18',
    time: '09:18',
    tag: '公司',
    title: '通航运营企业披露低空观光航线扩张计划',
    source: '公司公告',
    importance: 72,
    themeId: 'lowalt',
    impact: '中性',
    content: '公司计划新增低空观光航线，短期收入贡献有限。',
  },
  {
    id: 'n19',
    time: '09:15',
    tag: '产业',
    title: '光伏产业链价格阶段性企稳，库存去化仍然偏慢',
    source: '产业快讯',
    importance: 64,
    themeId: 'pv',
    impact: '中性',
    content: '硅料价格小幅回升，组件排产环比改善，但库存去化速度仍偏慢。',
  },
]

// 扫描过程中逐步进入信息流的增量新闻
export const SCAN_NEWS: NewsItem[] = [
  {
    id: 's1',
    time: '10:44',
    tag: '海外',
    title: '海外科技媒体：AI 数据中心电力配套成为新一轮投资焦点',
    source: '海外公开信息',
    importance: 89,
    themeId: 'cooling',
    impact: '利好',
    content: '海外报道指出，数据中心电力与散热配套正成为资本开支的重点方向。',
  },
  {
    id: 's2',
    time: '10:45',
    tag: '研报',
    title: '机构上调固态电池设备需求测算，关注干法电极环节',
    source: '公开研究报告',
    importance: 86,
    themeId: 'solid',
    impact: '中性',
    content: '报告上调设备需求测算，但提示量产节奏仍取决于材料与工艺突破。',
  },
  {
    id: 's3',
    time: '10:46',
    tag: '公司',
    title: '商业航天配套企业新增产能投产，交付节奏加快',
    source: '公司公告',
    importance: 84,
    themeId: 'space',
    impact: '利好',
    content: '公司新增产线投产，交付能力提升，订单能见度有所改善。',
  },
  {
    id: 's4',
    time: '10:47',
    tag: '产业',
    title: '封装基板供给偏紧，先进封装扩产带动上游材料需求',
    source: '产业快讯',
    importance: 82,
    themeId: 'packaging',
    impact: '利好',
    content: '载板与临时键合材料供给偏紧，扩产带动上游需求。',
  },
  {
    id: 's5',
    time: '10:48',
    tag: '政策',
    title: '多部门联合部署新型储能与电池安全标准工作',
    source: '政策公开信息',
    importance: 88,
    themeId: 'solid',
    impact: '利好',
    content: '多部门联合部署电池安全与储能标准工作，固态电池安全性优势受到关注。',
  },
]

export const SCAN_STEPS = [
  { key: 'collect', label: '采集全球财经新闻', log: 'news.collect 抓取 1,284 条原始快讯' },
  { key: 'normalize', label: '新闻格式清洗', log: 'news.normalize 统一字段与时间戳' },
  { key: 'dedup', label: '重复新闻过滤', log: 'news.dedup 合并转载 436 条，去重率 33.9%' },
  { key: 'old', label: '识别旧闻重新发布', log: 'news.old 识别 71 条旧闻重发，降权处理' },
  { key: 'cluster', label: '相似事件聚类', log: 'event.cluster 聚类为 32 个事件簇' },
  { key: 'trust', label: '来源可信度判断', log: 'source.trust 标注来源等级 A/B/C' },
  { key: 'extract', label: 'DeepSeek 事件提取', log: 'deepseek.extract 提取核心事实与新增变化' },
  { key: 'chain', label: '产业链推演', log: 'chain.infer 展开 3 层产业链关系' },
  { key: 'sector', label: '关联板块匹配', log: 'sector.match 匹配 18 个申万二级板块' },
  { key: 'quote', label: '市场行情获取', log: 'quote.fetch 获取板块日线与成交数据' },
  { key: 'gap', label: '预期差计算', log: 'gap.compute 计算事件强度/市场反应/预期差' },
  { key: 'rank', label: '潜在题材排序', log: 'theme.rank 生成潜在主线研究榜' },
  { key: 'report', label: '生成 AI 研究报告', log: 'report.build 输出研究结论与风险条件' },
]

export const MARKET = {
  sh: { name: '上证指数', value: 3486.72, change: 0.62 },
  sz: { name: '深证成指', value: 11284.36, change: 0.94 },
  cy: { name: '创业板指', value: 2318.55, change: 1.27 },
  turnover: '1.68 万亿',
  up: 3241,
  limitUp: 68,
  sentiment: 76,
  heat: 82,
  down: 1582,
}

export const INDEX_ROWS = [
  { name: '上证指数', value: '3,486.72', change: 0.62 },
  { name: '深证成指', value: '11,284.36', change: 0.94 },
  { name: '创业板指', value: '2,318.55', change: 1.27 },
  { name: '市场成交额', value: '1.68 万亿', change: 8.4, unit: '较昨日' },
  { name: '上涨家数', value: '3,241', change: 4.2 },
  { name: '涨停家数', value: '68', change: 12 },
  { name: '市场情绪', value: '76', change: 3 },
  { name: '热点活跃度', value: '82', change: 5 },
]

// ---------------- K 线数据（固定种子） ----------------
export interface Candle {
  date: string
  open: number
  close: number
  low: number
  high: number
  volume: number
}

function mulberry32(seed: number) {
  let a = seed >>> 0
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function makeCandles(seed: number, days = 120, start = 1180, drift = 0.0016): Candle[] {
  const rnd = mulberry32(seed)
  const out: Candle[] = []
  const end = new Date(2026, 11, 11)
  const dates: string[] = []
  const d = new Date(end)
  while (dates.length < days) {
    const w = d.getDay()
    if (w !== 0 && w !== 6) {
      dates.unshift(
        `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`,
      )
    }
    d.setDate(d.getDate() - 1)
  }
  let prev = start
  for (let i = 0; i < days; i++) {
    const shock = rnd() < 0.06 ? (rnd() - 0.5) * 0.07 : 0
    const r = drift + (rnd() - 0.5) * 0.034 + shock + Math.sin(i / 9) * 0.0022
    const open = prev
    const close = Math.max(120, open * (1 + r))
    const high = Math.max(open, close) * (1 + rnd() * 0.016)
    const low = Math.min(open, close) * (1 - rnd() * 0.016)
    const volume = Math.round(24000 + rnd() * 26000 + Math.abs(r) * 900000)
    out.push({
      date: dates[i],
      open: +open.toFixed(2),
      close: +close.toFixed(2),
      low: +low.toFixed(2),
      high: +high.toFixed(2),
      volume,
    })
    prev = close
  }
  return out
}

export const EVENTS = [
  { date: '2026-10-21', label: '政策发布', level: 3 },
  { date: '2026-11-17', label: '中试线投产', level: 2 },
  { date: '2026-12-05', label: '标准征求意见', level: 3 },
  { date: '2026-12-10', label: '装车验证', level: 1 },
]

// ---------------- 产业链网络 ----------------
export interface ChainNode {
  id: string
  name: string
  level: 0 | 1 | 2
  color: string
  size: number
  verified: boolean
  impact: string
  evidence: string[]
}

export const CHAIN_NODES: ChainNode[] = [
  {
    id: 'root',
    name: 'AI 数据中心建设提速',
    level: 0,
    color: '#FFD369',
    size: 34,
    verified: true,
    impact: '事件源：资本开支指引上修 + 机柜功率密度提升',
    evidence: ['海外头部云厂商资本开支指引上修', '单机柜功率密度突破风冷极限', '数据中心招标进入密集期'],
  },
  {
    id: 'compute',
    name: '算力需求',
    level: 1,
    color: '#00E5FF',
    size: 23,
    verified: true,
    impact: '直接影响：GPU / 服务器采购放量',
    evidence: ['GPU 交付周期延长', '服务器厂商排产提升'],
  },
  {
    id: 'power',
    name: '电力需求',
    level: 1,
    color: '#00E5FF',
    size: 23,
    verified: true,
    impact: '直接影响：变压器、电网设备与储能配套',
    evidence: ['数据中心配套变电站招标', '电力设备交期拉长'],
  },
  {
    id: 'cool',
    name: '散热需求',
    level: 1,
    color: '#00E5FF',
    size: 23,
    verified: true,
    impact: '直接影响：液冷从可选项变为刚需',
    evidence: ['液冷方案招标占比提升', 'CDU 与冷却液需求增长'],
  },
  { id: 'gpu', name: 'GPU', level: 2, color: '#8292AB', size: 14, verified: true, impact: '算力芯片核心环节', evidence: ['算力芯片需求持续', '供给仍受制于先进制程'] },
  { id: 'server', name: '服务器', level: 2, color: '#8292AB', size: 14, verified: true, impact: '整机代工与集成', evidence: ['服务器排产提升'] },
  { id: 'pack', name: '先进封装', level: 2, color: '#8292AB', size: 13, verified: true, impact: '芯片迭代带动封装升级', evidence: ['2.5D/3D 封装扩产', '设备招标提前'] },
  { id: 'pcb', name: 'PCB', level: 2, color: '#8292AB', size: 12, verified: true, impact: '高多层板需求提升', evidence: ['高多层板订单改善'] },
  { id: 'trans', name: '变压器', level: 2, color: '#8292AB', size: 13, verified: true, impact: '电力配套直接受益', evidence: ['数据中心配套变压器招标'] },
  { id: 'grid', name: '电网设备', level: 2, color: '#8292AB', size: 13, verified: true, impact: '配电与保护设备', evidence: ['配电设备订单增长'] },
  { id: 'mat', name: '电力材料', level: 2, color: '#8292AB', size: 11, verified: false, impact: '未经充分验证的间接推演', evidence: ['缺少直接订单验证'] },
  { id: 'storage', name: '储能', level: 2, color: '#8292AB', size: 12, verified: false, impact: '削峰填谷配套，逻辑待验证', evidence: ['尚未看到数据中心侧储能招标'] },
  { id: 'liquid', name: '液冷', level: 2, color: '#8292AB', size: 14, verified: true, impact: '高功率机柜核心方案', evidence: ['液冷招标占比提升', 'CDU 需求增长'] },
  { id: 'temp', name: '温控', level: 2, color: '#8292AB', size: 13, verified: true, impact: '机房温控系统', evidence: ['温控设备订单改善'] },
  { id: 'fluid', name: '冷却液', level: 2, color: '#8292AB', size: 11, verified: false, impact: '材料环节，验证不足', evidence: ['缺少公开订单数据'] },
  { id: 'heatx', name: '热交换器', level: 2, color: '#8292AB', size: 11, verified: false, impact: '间接环节，逻辑待验证', evidence: ['仅有概念关联'] },
  { id: 'risk', name: '高位拥挤风险', level: 1, color: '#FF365C', size: 18, verified: false, impact: '风险方向：部分环节预期过热', evidence: ['板块拥挤度处于高位', '存在消息证伪风险'] },
]

export const CHAIN_LINKS: { source: string; target: string; strength: number; type: 'direct' | 'indirect' | 'risk' }[] = [
  { source: 'root', target: 'compute', strength: 3, type: 'direct' },
  { source: 'root', target: 'power', strength: 3, type: 'direct' },
  { source: 'root', target: 'cool', strength: 3, type: 'direct' },
  { source: 'root', target: 'risk', strength: 2, type: 'risk' },
  { source: 'compute', target: 'gpu', strength: 2, type: 'direct' },
  { source: 'compute', target: 'server', strength: 2, type: 'direct' },
  { source: 'compute', target: 'pack', strength: 2, type: 'direct' },
  { source: 'compute', target: 'pcb', strength: 1, type: 'indirect' },
  { source: 'power', target: 'trans', strength: 2, type: 'direct' },
  { source: 'power', target: 'grid', strength: 2, type: 'direct' },
  { source: 'power', target: 'mat', strength: 1, type: 'indirect' },
  { source: 'power', target: 'storage', strength: 1, type: 'indirect' },
  { source: 'cool', target: 'liquid', strength: 3, type: 'direct' },
  { source: 'cool', target: 'temp', strength: 2, type: 'direct' },
  { source: 'cool', target: 'fluid', strength: 1, type: 'indirect' },
  { source: 'cool', target: 'heatx', strength: 1, type: 'indirect' },
]

// ---------------- 回测数据 ----------------
export interface Trade {
  id: number
  entry: string
  exit: string
  code: string
  name: string
  pnl: number
  days: number
}

export function makeBacktest(seed = 20261212) {
  const rnd = mulberry32(seed)
  const n = 260
  const equity: number[] = []
  const bench: number[] = []
  const dates: string[] = []
  const d = new Date(2025, 11, 15)
  let v = 1
  let b = 1
  for (let i = 0; i < n; i++) {
    while (d.getDay() === 0 || d.getDay() === 6) d.setDate(d.getDate() + 1)
    dates.push(`${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`)
    const r = 0.0012 + (rnd() - 0.48) * 0.011
    v *= 1 + r
    b *= 1 + 0.00032 + (rnd() - 0.5) * 0.008
    equity.push(+((v - 1) * 100).toFixed(2))
    bench.push(+((b - 1) * 100).toFixed(2))
    d.setDate(d.getDate() + 1)
  }
  const months = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月']
  const monthly = months.map((m) => ({
    month: m,
    value: +((rnd() - 0.28) * 9 + 1.6).toFixed(1),
  }))
  const trades: Trade[] = [
    { id: 1, entry: '2026-01-06', exit: '2026-01-09', code: '300750', name: '宁德时代', pnl: 6.42, days: 4 },
    { id: 2, entry: '2026-02-11', exit: '2026-02-18', code: '002460', name: '赣锋锂业', pnl: 4.18, days: 5 },
    { id: 3, entry: '2026-03-03', exit: '2026-03-06', code: '300073', name: '当升科技', pnl: -2.34, days: 3 },
    { id: 4, entry: '2026-04-15', exit: '2026-04-22', code: '300450', name: '先导智能', pnl: 8.72, days: 5 },
    { id: 5, entry: '2026-05-20', exit: '2026-05-27', code: '002837', name: '英维克', pnl: 5.16, days: 5 },
    { id: 6, entry: '2026-06-24', exit: '2026-06-30', code: '600584', name: '长电科技', pnl: 2.88, days: 4 },
    { id: 7, entry: '2026-08-05', exit: '2026-08-12', code: '300750', name: '宁德时代', pnl: -1.92, days: 5 },
    { id: 8, entry: '2026-09-09', exit: '2026-09-16', code: '002460', name: '赣锋锂业', pnl: 7.34, days: 5 },
    { id: 9, entry: '2026-10-14', exit: '2026-10-20', code: '300450', name: '先导智能', pnl: 3.61, days: 4 },
    { id: 10, entry: '2026-11-18', exit: '2026-11-25', code: '002837', name: '英维克', pnl: 4.92, days: 5 },
  ]
  return { dates, equity, bench, monthly, trades }
}

export const BACKTEST_METRICS = [
  { label: '累计收益', value: 38.62, suffix: '%', tone: 'up' },
  { label: '年化收益', value: 21.44, suffix: '%', tone: 'up' },
  { label: '最大回撤', value: -9.73, suffix: '%', tone: 'down' },
  { label: '夏普比率', value: 1.62, suffix: '', tone: 'gold' },
  { label: '历史胜率', value: 61.5, suffix: '%', tone: 'gold' },
  { label: '交易次数', value: 24, suffix: '次', tone: 'plain' },
]

// ---------------- 热点地图 ----------------
export const HEAT_SECTORS = [
  { name: '固态电池', value: 96, change: 1.84, stage: '逻辑形成期', color: '#FFD369' },
  { name: '商业航天', value: 88, change: 2.41, stage: '资金试探期', color: '#A855F7' },
  { name: '液冷服务器', value: 84, change: 3.12, stage: '初期发酵期', color: '#FFB800' },
  { name: 'AI 眼镜', value: 79, change: 4.26, stage: '加速扩散期', color: '#FF9A3C' },
  { name: '先进封装', value: 74, change: 1.12, stage: '逻辑形成期', color: '#00E5FF' },
  { name: '人形机器人', value: 68, change: -1.24, stage: '高位分歧期', color: '#B3223C' },
  { name: '低空经济', value: 62, change: 1.76, stage: '初期发酵期', color: '#FFB800' },
  { name: '算力租赁', value: 57, change: 2.03, stage: '加速扩散期', color: '#FF9A3C' },
  { name: '半导体设备', value: 54, change: 0.88, stage: '逻辑形成期', color: '#00E5FF' },
  { name: '创新药', value: 44, change: -0.42, stage: '信息萌芽期', color: '#2E5BFF' },
  { name: '传统光伏', value: 38, change: -0.84, stage: '热度退潮期', color: '#6B7688' },
  { name: '消费电子', value: 35, change: 0.62, stage: '资金试探期', color: '#A855F7' },
]

export const FACTORS = [
  { name: '事件影响力', weight: 20, desc: '政策级别、产业规模、影响范围' },
  { name: '信息新鲜度', weight: 10, desc: '首次出现时间、是否属于旧闻' },
  { name: '产业确定性', weight: 15, desc: '订单、产品、业绩验证' },
  { name: '后续催化剂', weight: 15, desc: '发布会、会议、政策、量产节点' },
  { name: '价格反应不足', weight: 15, desc: '相对指数和行业的累计涨幅' },
  { name: '热度增速', weight: 10, desc: '新闻及独立来源增长' },
  { name: '市场参与度', weight: 5, desc: '成交量、换手率、板块扩散度' },
  { name: '风险修正', weight: 10, desc: '拥挤度、证伪风险、基本面风险' },
]

export const DEMO_NOTE = '演示模式 · 固定种子模拟数据 · 非实时行情，不构成投资建议'
