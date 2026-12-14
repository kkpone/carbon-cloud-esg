import {
  ImpactBoundaryType,
  ListingMarketType,
  TopicPillar,
  TopicSourceTag,
} from './types';

export interface CatalogTopicTemplate {
  code: string;
  name: string;
  nameEn: string;
  pillar: TopicPillar;
  category: 'listing_mandatory' | 'industry';
  markets: ListingMarketType[];
  isStatutoryBase: boolean;
  sourceTags: TopicSourceTag[];
  impactBoundary: ImpactBoundaryType[];
  definition: string;
  definitionEn: string;
  iroSummary: string;
}

export const TOPIC_CATALOG: CatalogTopicTemplate[] = [
  // A-Share 21 mandatory topics & A+H / Non-listed shared statutory base
  {
    code: 'MAT-E-01-CLIMATE',
    name: '应对气候变化',
    nameEn: 'Climate Change Mitigation & Adaptation',
    pillar: 'E',
    category: 'listing_mandatory',
    markets: ['a_share', 'hkex', 'a_plus_h', 'non_listed'],
    isStatutoryBase: true,
    sourceTags: ['exchange_mandatory'],
    impactBoundary: ['own', 'upstream'],
    definition:
      '公司在生产运营及价值链环节开展能源管理与温室气体减排，识别并应对极端天气及欧盟碳关税（CBAM）等气候风险，推动低碳转型。',
    definitionEn:
      'The company manages energy and GHG emissions across operations and value chains, addressing physical and transition climate risks.',
    iroSummary:
      '实际/潜在负面影响：生产能耗与上游排放；预期财务风险：碳关税及客户减碳门槛影响出口成本与订单。',
  },
  {
    code: 'MAT-E-05-WASTE',
    name: '污染物排放与废弃物处置',
    nameEn: 'Pollution Control & Waste Management',
    pillar: 'E',
    category: 'listing_mandatory',
    markets: ['a_share', 'hkex', 'a_plus_h', 'non_listed'],
    isStatutoryBase: true,
    sourceTags: ['exchange_mandatory'],
    impactBoundary: ['own'],
    definition:
      '公司在废气、废水、一般固废及危险废弃物产生与处置环节执行环保合规标准，推进源头减量与资源化利用，防范环境污染事件。',
    definitionEn:
      'The company enforces environmental compliance across air, water, and hazardous waste disposal while promoting reduction and recycling.',
    iroSummary: '实际负面影响：生产过程产生危废与废气；财务影响中等。',
  },
  {
    code: 'MAT-E-06-BIO',
    name: '生态系统和生物多样性保护',
    nameEn: 'Ecosystem & Biodiversity Protection',
    pillar: 'E',
    category: 'listing_mandatory',
    markets: ['a_share', 'hkex', 'a_plus_h', 'non_listed'],
    isStatutoryBase: true,
    sourceTags: ['exchange_mandatory'],
    impactBoundary: ['own'],
    definition:
      '公司在选址建设与生产运营中评估对周边生态系统与生物多样性的影响，落实园区规划环评要求，避免对敏感栖息地造成破坏。',
    definitionEn:
      'The company evaluates ecological and biodiversity impacts during site selection and operations to protect sensitive habitats.',
    iroSummary: '基地位于工业园区，不涉及生态红线与环评敏感区。',
  },
  {
    code: 'MAT-E-08-CIRCULAR',
    name: '循环经济',
    nameEn: 'Circular Economy',
    pillar: 'E',
    category: 'listing_mandatory',
    markets: ['a_share', 'a_plus_h', 'non_listed'],
    isStatutoryBase: true,
    sourceTags: ['exchange_mandatory'],
    impactBoundary: ['own', 'downstream'],
    definition:
      '公司在原材料选用、生产边角料回收及产品包装复用环节推行循环利用举措，提升再生材料占比，减少原生资源消耗。',
    definitionEn:
      'The company promotes recycled materials, scrap recovery, and reusable packaging to reduce virgin resource consumption.',
    iroSummary: '正面环境影响与原材料降本机遇。',
  },
  {
    code: 'MAT-E-03-ENERGY',
    name: '能源利用与绿色电力',
    nameEn: 'Energy Management & Renewable Power',
    pillar: 'E',
    category: 'listing_mandatory',
    markets: ['a_share', 'hkex', 'a_plus_h', 'non_listed'],
    isStatutoryBase: true,
    sourceTags: ['exchange_mandatory'],
    impactBoundary: ['own'],
    definition:
      '公司在生产制造基地推进节能技改与屋顶光伏等清洁能源替代，持续监测单位产值综合能耗，降低化石能源依赖与运营成本。',
    definitionEn:
      'The company drives energy-efficiency upgrades and renewable electricity adoption across plants to reduce fossil fuel dependency.',
    iroSummary: '生产用能产生间接排放，绿电替代直接降低制造成本。',
  },
  {
    code: 'MAT-E-04-WATER',
    name: '水资源利用',
    nameEn: 'Water Resources Management',
    pillar: 'E',
    category: 'listing_mandatory',
    markets: ['a_share', 'hkex', 'a_plus_h', 'non_listed'],
    isStatutoryBase: true,
    sourceTags: ['exchange_mandatory'],
    impactBoundary: ['own'],
    definition:
      '公司在生产清洗等环节完善节水管理体系、提升循环用水率并确保工业废水达标排放，降低水资源消耗与环境影响。',
    definitionEn:
      'The company strengthens water conservation management in manufacturing, increases water recycling rates, and ensures compliant discharge.',
    iroSummary: '生产清洗消耗市政用水，水费占比低，非极度缺水区。',
  },
  {
    code: 'MAT-E-09-ENV-COMPLIANCE',
    name: '环境合规管理',
    nameEn: 'Environmental Compliance Management',
    pillar: 'E',
    category: 'listing_mandatory',
    markets: ['a_share', 'hkex', 'a_plus_h', 'non_listed'],
    isStatutoryBase: true,
    sourceTags: ['exchange_mandatory'],
    impactBoundary: ['own'],
    definition:
      '公司建立覆盖环评审批、排污许可与应急演练的环境管理体系，严格落实环保法规要求，防范环境行政处罚与声誉风险。',
    definitionEn:
      'The company maintains environmental compliance systems covering EIA approvals, emission permits, and emergency drills.',
    iroSummary: '环保违规将导致停产整改及行政处罚风险。',
  },
  {
    code: 'MAT-S-05-COMMUNITY',
    name: '社会贡献与乡村振兴',
    nameEn: 'Community Contribution & Rural Revitalization',
    pillar: 'S',
    category: 'listing_mandatory',
    markets: ['a_share', 'hkex', 'a_plus_h', 'non_listed'],
    isStatutoryBase: true,
    sourceTags: ['exchange_mandatory'],
    impactBoundary: ['downstream'],
    definition:
      '公司结合自身资源与所在社区需求开展公益捐赠、教育帮扶与乡村振兴实践，履行企业社会责任并构建和谐社区关系。',
    definitionEn:
      'The company engages in philanthropy, educational support, and rural revitalization initiatives to strengthen community relations.',
    iroSummary: '实际正面影响：带动社区发展；财务影响较低。',
  },
  {
    code: 'MAT-S-03-INNOVATION',
    name: '创新驱动发展',
    nameEn: 'Innovation & Green R&D',
    pillar: 'S',
    category: 'listing_mandatory',
    markets: ['a_share', 'a_plus_h', 'non_listed'],
    isStatutoryBase: true,
    sourceTags: ['exchange_mandatory'],
    impactBoundary: ['own', 'downstream'],
    definition:
      '公司持续加大绿色低碳工艺与核心技术研发投入，完善知识产权保护与产学研转化机制，提升产品能效与市场竞争力。',
    definitionEn:
      'The company invests in low-carbon R&D and intellectual property protection to improve product energy efficiency.',
    iroSummary: '研发投入占比高，直接支撑产品竞争力与毛利水平。',
  },
  {
    code: 'MAT-S-06-TECH-ETHICS',
    name: '科技伦理',
    nameEn: 'Technology Ethics',
    pillar: 'S',
    category: 'listing_mandatory',
    markets: ['a_share', 'a_plus_h'],
    isStatutoryBase: true,
    sourceTags: ['exchange_mandatory'],
    impactBoundary: ['own', 'downstream'],
    definition:
      '公司在新技术研发与人工智能算法应用中遵循科技伦理审查机制，保障技术应用安全可控、公平透明。',
    definitionEn:
      'The company applies technology ethics reviews to R&D and AI applications to ensure safety, fairness, and accountability.',
    iroSummary: '《指引》法定议题，不涉及高风险伦理场景时可说明不适用。',
  },
  {
    code: 'MAT-S-01-SUPPLY',
    name: '可持续供应链管理',
    nameEn: 'Sustainable Supply Chain Management',
    pillar: 'S',
    category: 'listing_mandatory',
    markets: ['a_share', 'hkex', 'a_plus_h', 'non_listed'],
    isStatutoryBase: true,
    sourceTags: ['exchange_mandatory'],
    impactBoundary: ['upstream', 'own'],
    definition:
      '公司在供应商准入、日常考核与现场审核中纳入环保合规、职业健康安全及商业道德要求，降低供应链违规与断供风险。',
    definitionEn:
      'The company integrates environmental, OHS, and ethics criteria into supplier onboarding and audits.',
    iroSummary: '上游合规风险及国际客户审厂权重高。',
  },
  {
    code: 'MAT-S-07-SME',
    name: '平等对待中小企业',
    nameEn: 'Fair Treatment of SMEs',
    pillar: 'S',
    category: 'listing_mandatory',
    markets: ['a_share', 'a_plus_h'],
    isStatutoryBase: true,
    sourceTags: ['exchange_mandatory'],
    impactBoundary: ['upstream'],
    definition:
      '公司在采购合作中严格执行合同账期约定，杜绝恶意拖欠中小企业款项，保障产业链上下游健康协同发展。',
    definitionEn:
      'The company honors payment terms with SME suppliers and prevents overdue payables across the value chain.',
    iroSummary: '《指引》21项议题，涉及应付账款管理与供应链稳定。',
  },
  {
    code: 'MAT-S-08-PRODUCT',
    name: '产品和服务安全与质量',
    nameEn: 'Product & Service Safety and Quality',
    pillar: 'S',
    category: 'listing_mandatory',
    markets: ['a_share', 'hkex', 'a_plus_h', 'non_listed'],
    isStatutoryBase: true,
    sourceTags: ['exchange_mandatory'],
    impactBoundary: ['own', 'downstream'],
    definition:
      '公司建立全流程质量管理体系与售后响应机制，严格把控产品安全检测与召回流程，持续提升客户满意度。',
    definitionEn:
      'The company operates end-to-end quality assurance, product safety testing, and after-sales support to protect customers.',
    iroSummary: '产品质量直接影响客户信任、退换货成本与品牌声誉。',
  },
  {
    code: 'MAT-G-03-DATA',
    name: '数据安全与客户隐私保护',
    nameEn: 'Data Security & Customer Privacy',
    pillar: 'G',
    category: 'listing_mandatory',
    markets: ['a_share', 'hkex', 'a_plus_h', 'non_listed'],
    isStatutoryBase: true,
    sourceTags: ['exchange_mandatory'],
    impactBoundary: ['own', 'downstream'],
    definition:
      '公司在工业数据采集、传输及客户信息管理中建设分级权限与网络安全防护体系，防范数据泄露与合规违约风险。',
    definitionEn:
      'The company implements access control and cybersecurity safeguards across industrial and customer data lifecycles.',
    iroSummary: '客户合同保密条款与数据合规要求严格。',
  },
  {
    code: 'MAT-S-04-EMPLOYEE',
    name: '员工权益与人才发展',
    nameEn: 'Employee Rights & Talent Development',
    pillar: 'S',
    category: 'listing_mandatory',
    markets: ['a_share', 'hkex', 'a_plus_h', 'non_listed'],
    isStatutoryBase: true,
    sourceTags: ['exchange_mandatory'],
    impactBoundary: ['own'],
    definition:
      '公司坚持合规雇佣与多元化用工政策，健全薪酬激励、技能培训与晋升通道，增强核心技术与一线员工的归属感与留任率。',
    definitionEn:
      'The company upholds compliant employment, fair compensation, skill training, and career development.',
    iroSummary: '核心人才留任率直接影响研发与交付效率。',
  },
  {
    code: 'MAT-S-02-OHS',
    name: '职业健康与安全生产',
    nameEn: 'Occupational Health & Safety',
    pillar: 'S',
    category: 'listing_mandatory',
    markets: ['a_share', 'hkex', 'a_plus_h', 'non_listed'],
    isStatutoryBase: true,
    sourceTags: ['exchange_mandatory'],
    impactBoundary: ['own'],
    definition:
      '公司在生产车间及承包商作业中建立安全生产责任制、隐患排查治理与职业健康体检机制，保障员工生命安全与身心健康。',
    definitionEn:
      'The company maintains workplace safety accountability, hazard inspections, and health screenings.',
    iroSummary: '安全事故可能导致停产整顿及重大声誉风险。',
  },
  {
    code: 'MAT-S-09-LABOR',
    name: '劳工准则（反童工与强迫劳动）',
    nameEn: 'Labor Standards (No Child or Forced Labor)',
    pillar: 'S',
    category: 'listing_mandatory',
    markets: ['hkex', 'a_plus_h'],
    isStatutoryBase: true,
    sourceTags: ['exchange_mandatory'],
    impactBoundary: ['own', 'upstream'],
    definition:
      '公司在自身招聘及供应商用工审核中严格禁止雇佣童工及任何形式的强迫劳动，定期核查工时与薪酬合规性。',
    definitionEn:
      'The company strictly prohibits child and forced labor across operations and suppliers through regular compliance audits.',
    iroSummary: '港交所 B4 强制/不遵守就解释核心劳工议题。',
  },
  {
    code: 'MAT-G-01-GOV',
    name: '可持续发展治理架构',
    nameEn: 'ESG Governance & Board Oversight',
    pillar: 'G',
    category: 'listing_mandatory',
    markets: ['a_share', 'hkex', 'a_plus_h', 'non_listed'],
    isStatutoryBase: true,
    sourceTags: ['exchange_mandatory'],
    impactBoundary: ['own'],
    definition:
      '公司建立董事会监督、管理层统筹及跨部门执行的ESG治理架构，明确可持续目标审议频次与高管绩效挂钩机制。',
    definitionEn:
      'The company establishes board-level ESG oversight, executive governance, and KPI-linked accountability.',
    iroSummary: '交易所强制披露基础项，支撑整体ESG战略落地。',
  },
  {
    code: 'MAT-G-02-ETHICS',
    name: '反商业贿赂与商业道德',
    nameEn: 'Anti-Corruption & Business Ethics',
    pillar: 'G',
    category: 'listing_mandatory',
    markets: ['a_share', 'hkex', 'a_plus_h', 'non_listed'],
    isStatutoryBase: true,
    sourceTags: ['exchange_mandatory'],
    impactBoundary: ['own', 'upstream'],
    definition:
      '公司在采购、销售及日常经营中执行反舞弊与廉洁从业制度，畅通实名/匿名举报渠道并开展全员合规培训。',
    definitionEn:
      'The company enforces anti-corruption policies across procurement and sales with whistleblowing channels.',
    iroSummary: '重大舞弊事件将带来监管处罚与声誉损失。',
  },
  {
    code: 'MAT-G-04-FAIR-COMP',
    name: '反不正当竞争',
    nameEn: 'Fair Competition & Anti-Monopoly',
    pillar: 'G',
    category: 'listing_mandatory',
    markets: ['a_share', 'a_plus_h'],
    isStatutoryBase: true,
    sourceTags: ['exchange_mandatory'],
    impactBoundary: ['own', 'downstream'],
    definition:
      '公司在招投标、市场推广与商业合作中严格遵守反垄断与反不正当竞争法规，维护公平透明的市场秩序。',
    definitionEn:
      'The company complies with anti-monopoly and fair competition laws across bidding, marketing, and partnerships.',
    iroSummary: '违规将导致反垄断处罚及市场准入受限。',
  },
  // Industry / SASB / Peer High-Freq Topics
  {
    code: 'MAT-E-02-PCF',
    name: '产品碳足迹',
    nameEn: 'Product Carbon Footprint',
    pillar: 'E',
    category: 'industry',
    markets: ['a_share', 'hkex', 'a_plus_h', 'non_listed'],
    isStatutoryBase: false,
    sourceTags: ['sasb', 'peer_high_freq'],
    impactBoundary: ['upstream', 'own', 'downstream'],
    definition:
      '公司围绕主力产品全生命周期核算并核查碳排放水平，通过绿色设计与工艺改进降低单位产品碳足迹，满足下游客户低碳采购要求。',
    definitionEn:
      'The company quantifies and verifies lifecycle GHG emissions of key products to meet low-carbon procurement standards.',
    iroSummary: '海外主机厂准入门槛明确要求第三方碳足迹认证。',
  },
  {
    code: 'MAT-E-10-CHEM',
    name: '化学品与有害物质管控',
    nameEn: 'Hazardous Chemicals & RoHS/REACH Compliance',
    pillar: 'E',
    category: 'industry',
    markets: ['a_share', 'hkex', 'a_plus_h', 'non_listed'],
    isStatutoryBase: false,
    sourceTags: ['sasb', 'peer_high_freq'],
    impactBoundary: ['upstream', 'own'],
    definition:
      '公司在研发选材及生产涂装环节建立受限物质清单，确保产品符合欧盟 RoHS、REACH 等化学品安全法规要求。',
    definitionEn:
      'The company manages restricted substances across materials and processes to comply with RoHS and REACH regulations.',
    iroSummary: '出口欧盟及电子/装备制造业高频行业合规议题。',
  },
  {
    code: 'MAT-E-11-PACKAGING',
    name: '绿色包装与循环物流',
    nameEn: 'Eco-Packaging & Green Logistics',
    pillar: 'E',
    category: 'industry',
    markets: ['a_share', 'hkex', 'a_plus_h', 'non_listed'],
    isStatutoryBase: false,
    sourceTags: ['sasb', 'peer_high_freq'],
    impactBoundary: ['own', 'downstream'],
    definition:
      '公司在成品运输环节推行可循环周转箱、轻量化包装与新能源物流车替代，减少一次性包材消耗和运输碳排放。',
    definitionEn:
      'The company adopts reusable containers, lightweight packaging, and clean logistics fleets to cut packaging waste and transport emissions.',
    iroSummary: '行业标杆常用亮点议题，兼顾环保减碳与物流降本。',
  },
  {
    code: 'MAT-S-10-MINERALS',
    name: '负责任矿产采购',
    nameEn: 'Responsible Minerals Sourcing',
    pillar: 'S',
    category: 'industry',
    markets: ['a_share', 'hkex', 'a_plus_h', 'non_listed'],
    isStatutoryBase: false,
    sourceTags: ['sasb', 'interview_pain'],
    impactBoundary: ['upstream'],
    definition:
      '公司针对上游金属及关键矿产原料开展供应链尽职调查，确保采购来源不涉及冲突矿产与严重环境/人权侵害。',
    definitionEn:
      'The company conducts due diligence on upstream mineral sourcing to avoid conflict minerals and human rights violations.',
    iroSummary: '制造业及新能源/电子行业国际客户高频审核项。',
  },
  {
    code: 'MAT-G-05-RISK',
    name: '全面风险管理与业务连续性',
    nameEn: 'Enterprise Risk Management & Business Continuity',
    pillar: 'G',
    category: 'industry',
    markets: ['a_share', 'hkex', 'a_plus_h', 'non_listed'],
    isStatutoryBase: false,
    sourceTags: ['sasb', 'peer_high_freq'],
    impactBoundary: ['own', 'upstream'],
    definition:
      '公司建立覆盖极端天气、供应链中断及地缘贸易变化的应急响应与业务连续性计划，增强经营韧性。',
    definitionEn:
      'The company maintains business continuity plans covering extreme weather, supply disruption, and trade policy shifts.',
    iroSummary: '直接影响极端场景下的交付能力与营收稳定。',
  },
  {
    code: 'MAT-G-06-IP',
    name: '知识产权保护与合规',
    nameEn: 'Intellectual Property Protection',
    pillar: 'G',
    category: 'industry',
    markets: ['a_share', 'hkex', 'a_plus_h', 'non_listed'],
    isStatutoryBase: false,
    sourceTags: ['sasb', 'peer_high_freq'],
    impactBoundary: ['own'],
    definition:
      '公司完善专利布局、商业秘密分级管理及侵权预警机制，在尊重第三方知识产权的同时保护核心技术资产。',
    definitionEn:
      'The company manages patent portfolios, trade secrets, and infringement safeguards to protect core technologies.',
    iroSummary: '科创板及高新技术企业核心无形资产保障议题。',
  },
];

export const getCatalogTopicsForMarket = (
  market: ListingMarketType,
): CatalogTopicTemplate[] =>
  TOPIC_CATALOG.filter(
    item =>
      item.markets.includes(market) ||
      ((market === 'us_stock' || market === 'eu_market') &&
        item.markets.includes('non_listed')),
  );
