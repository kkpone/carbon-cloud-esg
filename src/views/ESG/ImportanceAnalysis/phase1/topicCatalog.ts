import I18N from '@src/lang/I18N';

import {
  ImpactBoundaryType,
  ListingMarketType,
  TopicPillar,
  TopicSourceTag,
} from './types';

export interface SasbSectorOption {
  id: string;
  label: string;
}

export interface SasbIndustryCascaderOption {
  value: string;
  label: string;
  children: Array<{ value: string; label: string }>;
}

export const getSasbSectorOptions = (): SasbSectorOption[] => [
  { id: 'tech_comm', label: I18N.esg.phase1SectorTechComm },
  { id: 'resource_mfg', label: I18N.esg.phase1SectorResourceMfg },
  { id: 'renewable', label: I18N.esg.phase1SectorRenewable },
  { id: 'transport', label: I18N.esg.phase1SectorTransport },
  { id: 'extractives', label: I18N.esg.phase1SectorExtractives },
  { id: 'consumer', label: I18N.esg.phase1SectorConsumer },
  { id: 'food_bev', label: I18N.esg.phase1SectorFoodBev },
  { id: 'healthcare', label: I18N.esg.phase1SectorHealthcare },
  { id: 'financials', label: I18N.esg.phase1SectorFinancials },
  { id: 'infrastructure', label: I18N.esg.phase1SectorInfrastructure },
  { id: 'services', label: I18N.esg.phase1SectorServices },
];

export const getSasbIndustryCascaderOptions =
  (): SasbIndustryCascaderOption[] => [
    {
      value: 'tech_comm',
      label: I18N.esg.phase1SectorTechComm,
      children: [
        { value: 'software_it', label: I18N.esg.phase1SubSoftwareIt },
        { value: 'hardware', label: I18N.esg.phase1SubHardware },
        { value: 'semiconductor', label: I18N.esg.phase1SubSemiconductor },
        { value: 'telecom', label: I18N.esg.phase1SubTelecom },
      ],
    },
    {
      value: 'resource_mfg',
      label: I18N.esg.phase1SectorResourceMfg,
      children: [
        { value: 'electrical_equip', label: I18N.esg.phase1SubElectricalEquip },
        {
          value: 'industrial_machinery',
          label: I18N.esg.phase1SubIndustrialMachinery,
        },
        { value: 'chemicals', label: I18N.esg.phase1SubChemicals },
        { value: 'aerospace', label: I18N.esg.phase1SubAerospace },
        { value: 'containers', label: I18N.esg.phase1SubContainers },
      ],
    },
    {
      value: 'renewable',
      label: I18N.esg.phase1SectorRenewable,
      children: [
        { value: 'solar', label: I18N.esg.phase1SubSolar },
        { value: 'wind', label: I18N.esg.phase1SubWind },
        { value: 'battery', label: I18N.esg.phase1SubBattery },
        { value: 'biofuels', label: I18N.esg.phase1SubBiofuels },
      ],
    },
    {
      value: 'transport',
      label: I18N.esg.phase1SectorTransport,
      children: [
        { value: 'automobiles', label: I18N.esg.phase1SubAutomobiles },
        { value: 'auto_parts', label: I18N.esg.phase1SubAutoParts },
        { value: 'aviation_marine', label: I18N.esg.phase1SubAviationMarine },
        { value: 'logistics', label: I18N.esg.phase1SubLogistics },
      ],
    },
    {
      value: 'extractives',
      label: I18N.esg.phase1SectorExtractives,
      children: [
        { value: 'oil_gas', label: I18N.esg.phase1SubOilGas },
        { value: 'coal_mining', label: I18N.esg.phase1SubCoalMining },
        {
          value: 'building_materials',
          label: I18N.esg.phase1SubBuildingMaterials,
        },
      ],
    },
    {
      value: 'consumer',
      label: I18N.esg.phase1SectorConsumer,
      children: [
        { value: 'apparel', label: I18N.esg.phase1SubApparel },
        { value: 'appliance_home', label: I18N.esg.phase1SubApplianceHome },
        { value: 'personal_care', label: I18N.esg.phase1SubPersonalCare },
        { value: 'ecommerce_retail', label: I18N.esg.phase1SubEcommerceRetail },
      ],
    },
    {
      value: 'food_bev',
      label: I18N.esg.phase1SectorFoodBev,
      children: [
        { value: 'agri_products', label: I18N.esg.phase1SubAgriProducts },
        { value: 'meat_dairy', label: I18N.esg.phase1SubMeatDairy },
        { value: 'packaged_food', label: I18N.esg.phase1SubPackagedFood },
        { value: 'restaurants', label: I18N.esg.phase1SubRestaurants },
      ],
    },
    {
      value: 'healthcare',
      label: I18N.esg.phase1SectorHealthcare,
      children: [
        { value: 'biopharma', label: I18N.esg.phase1SubBiopharma },
        { value: 'med_devices', label: I18N.esg.phase1SubMedDevices },
        { value: 'health_delivery', label: I18N.esg.phase1SubHealthDelivery },
        { value: 'pharma_dist', label: I18N.esg.phase1SubPharmaDist },
      ],
    },
    {
      value: 'financials',
      label: I18N.esg.phase1SectorFinancials,
      children: [
        { value: 'commercial_bank', label: I18N.esg.phase1SubCommercialBank },
        { value: 'investment_bank', label: I18N.esg.phase1SubInvestmentBank },
        { value: 'insurance', label: I18N.esg.phase1SubInsurance },
        { value: 'asset_mgmt', label: I18N.esg.phase1SubAssetMgmt },
      ],
    },
    {
      value: 'infrastructure',
      label: I18N.esg.phase1SectorInfrastructure,
      children: [
        { value: 'power_grid', label: I18N.esg.phase1SubPowerGrid },
        { value: 'gas_water', label: I18N.esg.phase1SubGasWater },
        { value: 'real_estate', label: I18N.esg.phase1SubRealEstate },
        { value: 'engineering', label: I18N.esg.phase1SubEngineering },
      ],
    },
    {
      value: 'services',
      label: I18N.esg.phase1SectorServices,
      children: [
        { value: 'hotels_travel', label: I18N.esg.phase1SubHotelsTravel },
        { value: 'education', label: I18N.esg.phase1SubEducation },
        { value: 'media_ad', label: I18N.esg.phase1SubMediaAd },
        { value: 'pro_services', label: I18N.esg.phase1SubProServices },
      ],
    },
  ];

export const getDefaultSubSector = (sectorId?: string): string => {
  const match = getSasbIndustryCascaderOptions().find(
    opt => opt.value === (sectorId || 'resource_mfg'),
  );
  return match?.children[0]?.value || 'industrial_machinery';
};

export const getSasbIndustryLabel = (
  sectorId?: string,
  subSectorId?: string,
): string => {
  const options = getSasbIndustryCascaderOptions();
  const sector = options.find(opt => opt.value === sectorId);
  if (!sector) return '-';
  const sub = sector.children.find(child => child.value === subSectorId);
  return sub ? `${sector.label} / ${sub.label}` : sector.label;
};

export const SOURCE_TAG_PRIORITY: Record<TopicSourceTag, number> = {
  exchange_mandatory: 1,
  prior_report: 2,
  sasb: 3,
  peer_high_freq: 4,
  interview_pain: 5,
  custom: 6,
};

export const sortSourceTags = (tags: TopicSourceTag[]): TopicSourceTag[] =>
  [...tags].sort(
    (a, b) => (SOURCE_TAG_PRIORITY[a] ?? 99) - (SOURCE_TAG_PRIORITY[b] ?? 99),
  );

export interface CatalogTopicTemplate {
  code: string;
  name: string;
  nameEn: string;
  pillar: TopicPillar;
  category: 'listing_mandatory' | 'industry';
  markets: ListingMarketType[];
  sasbSector?: string;
  isStatutoryBase: boolean;
  sourceTags: TopicSourceTag[];
  impactBoundary: ImpactBoundaryType[];
  definition: string;
  definitionEn: string;
  iroSummary: string;
}

export const TOPIC_CATALOG: CatalogTopicTemplate[] = [
  // ========================
  // A-Share 21 Statutory Topics (8E + 9S + 4G)
  // ========================
  {
    code: 'MAT-E-01-CLIMATE',
    name: '应对气候变化',
    nameEn: 'Climate Change Mitigation & Adaptation',
    pillar: 'E',
    category: 'listing_mandatory',
    markets: ['a_share', 'a_plus_h', 'us_stock', 'eu_market', 'non_listed'],
    isStatutoryBase: true,
    sourceTags: ['exchange_mandatory'],
    impactBoundary: ['own', 'upstream'],
    definition:
      '公司在生产运营及价值链环节开展能源管理与温室气体减排，识别并应对极端天气及碳关税等气候风险，推动低碳转型。',
    definitionEn:
      'The company manages GHG emissions across operations and value chains, addressing physical and transition climate risks.',
    iroSummary:
      '实际/潜在负面影响：生产能耗与上游排放；预期财务风险：碳定价与客户减碳门槛影响出口成本与订单。',
  },
  {
    code: 'MAT-E-05-POLLUTION',
    name: '污染物排放',
    nameEn: 'Pollutant Emissions',
    pillar: 'E',
    category: 'listing_mandatory',
    markets: ['a_share', 'a_plus_h', 'eu_market', 'non_listed'],
    isStatutoryBase: true,
    sourceTags: ['exchange_mandatory'],
    impactBoundary: ['own'],
    definition:
      '公司在废气、废水及噪声产生环节建设并运行环保治理设施，确保主要污染物达标排放，降低对周边环境的负面影响。',
    definitionEn:
      'The company operates environmental treatment facilities to control air, water, and noise emissions within regulatory standards.',
    iroSummary: '生产环节涉及常规污染物治理，须确保持续达标排放。',
  },
  {
    code: 'MAT-E-05-WASTE',
    name: '废弃物处理',
    nameEn: 'Waste Management',
    pillar: 'E',
    category: 'listing_mandatory',
    markets: ['a_share', 'a_plus_h', 'non_listed'],
    isStatutoryBase: true,
    sourceTags: ['exchange_mandatory'],
    impactBoundary: ['own'],
    definition:
      '公司在危险废弃物与一般工业固废产生及转移环节严格执行分类贮存与合规处置制度，推进源头减量与资源化利用。',
    definitionEn:
      'The company enforces compliant classification, transfer, and recycling of hazardous and non-hazardous industrial waste.',
    iroSummary: '生产过程产生危险废弃物与一般固废，需合规委托有资质单位处置。',
  },
  {
    code: 'MAT-E-06-BIO',
    name: '生态系统和生物多样性保护',
    nameEn: 'Ecosystem & Biodiversity Protection',
    pillar: 'E',
    category: 'listing_mandatory',
    markets: ['a_share', 'a_plus_h', 'eu_market', 'non_listed'],
    isStatutoryBase: true,
    sourceTags: ['exchange_mandatory'],
    impactBoundary: ['own'],
    definition:
      '公司在选址建设与生产运营中排查生态保护红线与生物多样性敏感区，落实环评保护要求，减少对生态系统的扰动。',
    definitionEn:
      'The company screens ecological redlines and sensitive habitats in site selection and operations to minimize biodiversity impacts.',
    iroSummary: '生产基地位于合规工业园区，不涉及生态保护红线与敏感栖息地。',
  },
  {
    code: 'MAT-E-09-ENV-COMPLIANCE',
    name: '环境合规管理',
    nameEn: 'Environmental Compliance Management',
    pillar: 'E',
    category: 'listing_mandatory',
    markets: ['a_share', 'a_plus_h', 'non_listed'],
    isStatutoryBase: true,
    sourceTags: ['exchange_mandatory'],
    impactBoundary: ['own'],
    definition:
      '公司完善环境管理体系认证、排污许可管理及突发环境事件应急预案，严格执行环保法规，防范行政处罚与停产风险。',
    definitionEn:
      'The company maintains environmental management systems, emission permits, and emergency plans to prevent regulatory penalties.',
    iroSummary: '环境违规将直接引发行政处罚、限产整改与声誉受损风险。',
  },
  {
    code: 'MAT-E-03-ENERGY',
    name: '能源利用',
    nameEn: 'Energy Management',
    pillar: 'E',
    category: 'listing_mandatory',
    markets: ['a_share', 'a_plus_h', 'us_stock', 'non_listed'],
    isStatutoryBase: true,
    sourceTags: ['exchange_mandatory'],
    impactBoundary: ['own'],
    definition:
      '公司在生产基地推进节能技改与屋顶光伏、绿电采购等清洁能源替代，持续降低单位产值综合能耗与化石能源依赖。',
    definitionEn:
      'The company advances energy-efficiency upgrades and renewable electricity procurement to lower energy intensity.',
    iroSummary: '生产用能构成主要间接排放来源，绿电替代可同步优化制造成本。',
  },
  {
    code: 'MAT-E-04-WATER',
    name: '水资源利用',
    nameEn: 'Water Resources Management',
    pillar: 'E',
    category: 'listing_mandatory',
    markets: ['a_share', 'a_plus_h', 'eu_market', 'non_listed'],
    isStatutoryBase: true,
    sourceTags: ['exchange_mandatory'],
    impactBoundary: ['own'],
    definition:
      '公司在生产清洗等环节健全节水管理制度，提升中水回用与循环用水率，降低取水消耗并保障水资源可持续利用。',
    definitionEn:
      'The company improves water conservation and recycling rates across production processes to reduce freshwater withdrawal.',
    iroSummary: '清洗与冷却环节消耗市政用水，水费占比低且不在极度缺水区。',
  },
  {
    code: 'MAT-E-08-CIRCULAR',
    name: '循环经济',
    nameEn: 'Circular Economy',
    pillar: 'E',
    category: 'listing_mandatory',
    markets: ['a_share', 'a_plus_h', 'eu_market', 'non_listed'],
    isStatutoryBase: true,
    sourceTags: ['exchange_mandatory'],
    impactBoundary: ['own', 'downstream'],
    definition:
      '公司在原材料选用、边角料回收及包装复用环节推行循环利用举措，提高再生材料占比，减少原生资源消耗。',
    definitionEn:
      'The company increases recycled material usage, scrap recovery, and reusable packaging to reduce virgin resource use.',
    iroSummary: '正面资源循环影响及原材料降本机遇。',
  },
  {
    code: 'MAT-S-05-RURAL',
    name: '乡村振兴',
    nameEn: 'Rural Revitalization',
    pillar: 'S',
    category: 'listing_mandatory',
    markets: ['a_share', 'a_plus_h'],
    isStatutoryBase: true,
    sourceTags: ['exchange_mandatory'],
    impactBoundary: ['downstream'],
    definition:
      '公司结合自身产业优势开展乡村产业帮扶、消费帮扶与就业带动，巩固拓展脱贫攻坚成果，助力区域协同发展。',
    definitionEn:
      'The company supports rural revitalization through industrial, consumption, and employment assistance initiatives.',
    iroSummary: '《指引》法定社会议题，以正向社会影响为主，财务影响较低。',
  },
  {
    code: 'MAT-S-05-COMMUNITY',
    name: '社会贡献',
    nameEn: 'Social Contribution',
    pillar: 'S',
    category: 'listing_mandatory',
    markets: ['a_share', 'a_plus_h', 'eu_market', 'non_listed'],
    isStatutoryBase: true,
    sourceTags: ['exchange_mandatory'],
    impactBoundary: ['downstream'],
    definition:
      '公司通过公益慈善捐赠、志愿服务、社区共建及普惠产品服务回馈社会，持续创造长期共享社会价值。',
    definitionEn:
      'The company creates shared social value through philanthropy, volunteering, community engagement, and inclusive services.',
    iroSummary: '实际正面影响：提升社区关系与品牌口碑；财务影响较低。',
  },
  {
    code: 'MAT-S-03-INNOVATION',
    name: '创新驱动',
    nameEn: 'Innovation-Driven Development',
    pillar: 'S',
    category: 'listing_mandatory',
    markets: ['a_share', 'a_plus_h', 'non_listed'],
    isStatutoryBase: true,
    sourceTags: ['exchange_mandatory'],
    impactBoundary: ['own', 'downstream'],
    definition:
      '公司持续加大核心技术与绿色低碳工艺研发投入，完善知识产权布局与产学研转化机制，提升产品能效与市场竞争力。',
    definitionEn:
      'The company invests in core and low-carbon R&D and IP management to improve product efficiency and competitiveness.',
    iroSummary: '研发投入占比高，直接支撑主力产品竞争力与毛利水平。',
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
      '公司在人工智能、大数据等新技术研发与应用环节建立科技伦理审查机制，保障技术应用安全可控与合规透明。',
    definitionEn:
      'The company establishes technology ethics review mechanisms for AI and data applications to ensure safe and fair use.',
    iroSummary: '《指引》法定议题，若不涉及高风险伦理业务可说明不适用。',
  },
  {
    code: 'MAT-S-01-SUPPLY',
    name: '供应链安全',
    nameEn: 'Supply Chain Security & Sustainability',
    pillar: 'S',
    category: 'listing_mandatory',
    markets: ['a_share', 'a_plus_h', 'us_stock', 'eu_market', 'non_listed'],
    isStatutoryBase: true,
    sourceTags: ['exchange_mandatory'],
    impactBoundary: ['upstream', 'own'],
    definition:
      '公司在供应商准入、日常考核与现场审核中纳入环保、劳工安全与商业道德要求，强化关键物资备链，防范断供与合规风险。',
    definitionEn:
      'The company integrates ESG criteria into supplier onboarding and audits while strengthening supply resilience.',
    iroSummary: '上游合规与断供风险显著，国际客户审厂权重高。',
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
      '公司在采购合作中严格执行合同账期约定，杜绝恶意拖欠中小企业款项，保障产业链上下游公平交易与稳健协同。',
    definitionEn:
      'The company honors payment terms with SME suppliers and prevents overdue payables to support healthy value chains.',
    iroSummary: '《指引》21项法定议题，涉及中小企业应付账款管理。',
  },
  {
    code: 'MAT-S-08-PRODUCT',
    name: '产品和服务安全与质量',
    nameEn: 'Product & Service Safety and Quality',
    pillar: 'S',
    category: 'listing_mandatory',
    markets: ['a_share', 'a_plus_h', 'us_stock', 'eu_market', 'non_listed'],
    isStatutoryBase: true,
    sourceTags: ['exchange_mandatory'],
    impactBoundary: ['own', 'downstream'],
    definition:
      '公司建立全流程质量管理体系与产品安全检测机制，完善缺陷召回与客户投诉闭环处理，保障产品可靠性与客户满意度。',
    definitionEn:
      'The company operates quality assurance, safety testing, recall management, and customer feedback systems.',
    iroSummary: '产品安全与质量直接影响客户订单留存与售后成本。',
  },
  {
    code: 'MAT-G-03-DATA',
    name: '数据安全与客户隐私保护',
    nameEn: 'Data Security & Customer Privacy',
    pillar: 'S',
    category: 'listing_mandatory',
    markets: ['a_share', 'a_plus_h', 'us_stock', 'eu_market', 'non_listed'],
    isStatutoryBase: true,
    sourceTags: ['exchange_mandatory'],
    impactBoundary: ['own', 'downstream'],
    definition:
      '公司在工业数据与客户信息采集、传输及存储环节落实分级权限与网络安全防护，防范数据泄露与隐私合规风险。',
    definitionEn:
      'The company enforces access controls and cybersecurity safeguards across operational and customer data.',
    iroSummary: '核心客户合同保密条款与数据合规要求严格。',
  },
  {
    code: 'MAT-S-04-EMPLOYEE',
    name: '员工',
    nameEn: 'Employees & Occupational Health and Safety',
    pillar: 'S',
    category: 'listing_mandatory',
    markets: ['a_share', 'a_plus_h', 'us_stock', 'eu_market', 'non_listed'],
    isStatutoryBase: true,
    sourceTags: ['exchange_mandatory'],
    impactBoundary: ['own'],
    definition:
      '公司坚持合规雇佣与多元平等，完善薪酬激励、职业健康安全生产与技能培训体系，保障员工合法权益并提升人才留任率。',
    definitionEn:
      'The company upholds compliant employment, workplace health and safety, fair pay, and talent development.',
    iroSummary: '核心人才留任与产线安全生产直接影响交付与合规底线。',
  },
  {
    code: 'MAT-G-05-DUE-DILIGENCE',
    name: '尽职调查',
    nameEn: 'Sustainability Due Diligence',
    pillar: 'G',
    category: 'listing_mandatory',
    markets: ['a_share', 'a_plus_h', 'eu_market'],
    isStatutoryBase: true,
    sourceTags: ['exchange_mandatory'],
    impactBoundary: ['own', 'upstream', 'downstream'],
    definition:
      '公司建立识别和评估自身及价值链可持续发展负面影响的尽职调查制度，明确排查流程、责任主体与整改补救机制。',
    definitionEn:
      'The company implements due diligence processes to identify, prevent, and remediate adverse value-chain impacts.',
    iroSummary: '《指引》第五章法定治理议题，支撑价值链风险闭环管理。',
  },
  {
    code: 'MAT-G-06-STAKEHOLDER',
    name: '利益相关方沟通',
    nameEn: 'Stakeholder Engagement',
    pillar: 'G',
    category: 'listing_mandatory',
    markets: ['a_share', 'a_plus_h', 'non_listed'],
    isStatutoryBase: true,
    sourceTags: ['exchange_mandatory'],
    impactBoundary: ['own', 'upstream', 'downstream'],
    definition:
      '公司识别股东、客户、员工、供应商、监管及社区等核心利益相关方，建立常态化沟通渠道并及时回应其重点关切。',
    definitionEn:
      'The company identifies key stakeholders and maintains structured engagement channels to address their concerns.',
    iroSummary: '《指引》第五章法定治理议题，保障重大议题识别客观性。',
  },
  {
    code: 'MAT-G-02-ETHICS',
    name: '反商业贿赂及反贪污',
    nameEn: 'Anti-Corruption & Anti-Bribery',
    pillar: 'G',
    category: 'listing_mandatory',
    markets: ['a_share', 'a_plus_h', 'us_stock', 'eu_market', 'non_listed'],
    isStatutoryBase: true,
    sourceTags: ['exchange_mandatory'],
    impactBoundary: ['own', 'upstream'],
    definition:
      '公司在采购、销售及日常经营中执行反舞弊与廉洁从业制度，畅通匿名举报保护机制并开展全员反贪污合规培训。',
    definitionEn:
      'The company enforces anti-corruption policies across procurement and sales with whistleblowing and training.',
    iroSummary: '舞弊违规将带来重大监管处罚与商业信誉损失。',
  },
  {
    code: 'MAT-G-04-FAIR-COMP',
    name: '反不正当竞争',
    nameEn: 'Anti-Unfair Competition & Anti-Monopoly',
    pillar: 'G',
    category: 'listing_mandatory',
    markets: ['a_share', 'a_plus_h', 'us_stock', 'eu_market'],
    isStatutoryBase: true,
    sourceTags: ['exchange_mandatory'],
    impactBoundary: ['own', 'downstream'],
    definition:
      '公司在招投标、市场推广与商业合作中遵守反垄断与公平竞争法规，保护商业秘密，防范不正当竞争处罚与诉讼风险。',
    definitionEn:
      'The company complies with fair competition and antitrust regulations across bidding and commercial practices.',
    iroSummary: '违规将导致反垄断罚款及市场准入受限。',
  },

  // ========================
  // HKEX 13 Aspects (1G + 4E + 8S)
  // ========================
  {
    code: 'MAT-G-01-GOV',
    name: '管治架构与汇报原则',
    nameEn: 'ESG Governance Structure & Reporting Principles',
    pillar: 'G',
    category: 'listing_mandatory',
    markets: ['hkex', 'a_plus_h', 'us_stock', 'eu_market', 'non_listed'],
    isStatutoryBase: true,
    sourceTags: ['exchange_mandatory'],
    impactBoundary: ['own'],
    definition:
      '公司建立董事会监督、管理层统筹及跨部门执行的ESG治理架构，明确目标检讨机制及重要性、量化、一致性汇报原则。',
    definitionEn:
      'The company establishes board ESG oversight, target review governance, and consistent reporting principles.',
    iroSummary: '港交所强制披露核心项，亦为两地上市与国际评级通用基础。',
  },
  {
    code: 'MAT-HK-A1-EMISSIONS',
    name: '排放物（A1）',
    nameEn: 'Emissions (A1)',
    pillar: 'E',
    category: 'listing_mandatory',
    markets: ['hkex'],
    isStatutoryBase: true,
    sourceTags: ['exchange_mandatory'],
    impactBoundary: ['own'],
    definition:
      '公司在废气、温室气体及有害/无害废弃物排放环节落实减排减废政策与量化指标管控，持续降低运营环境足迹。',
    definitionEn:
      'The company manages air emissions, GHG, and hazardous/non-hazardous waste with measurable reduction targets.',
    iroSummary: '港交所守则层面 A1，适用不遵守就解释。',
  },
  {
    code: 'MAT-HK-A2-RESOURCES',
    name: '资源使用（A2）',
    nameEn: 'Use of Resources (A2)',
    pillar: 'E',
    category: 'listing_mandatory',
    markets: ['hkex'],
    isStatutoryBase: true,
    sourceTags: ['exchange_mandatory'],
    impactBoundary: ['own'],
    definition:
      '公司在能源、水资源及成品包装材料消耗环节制定有效使用政策与效益目标，推动节能节水及包材减量。',
    definitionEn:
      'The company sets efficiency policies and targets for energy, water, and packaging material consumption.',
    iroSummary: '港交所守则层面 A2，适用不遵守就解释。',
  },
  {
    code: 'MAT-HK-A3-ENV-NATURAL',
    name: '环境及天然资源（A3）',
    nameEn: 'Environment and Natural Resources (A3)',
    pillar: 'E',
    category: 'listing_mandatory',
    markets: ['hkex'],
    isStatutoryBase: true,
    sourceTags: ['exchange_mandatory'],
    impactBoundary: ['own'],
    definition:
      '公司识别业务活动对周边生态环境及天然资源的重大影响，采取针对性减缓措施，维护生态可持续发展。',
    definitionEn:
      'The company identifies and mitigates significant impacts of operations on the environment and natural resources.',
    iroSummary: '港交所守则层面 A3，适用不遵守就解释。',
  },
  {
    code: 'MAT-HK-A4-CLIMATE',
    name: '气候变化（A4 / 新气候规定）',
    nameEn: 'Climate Change (A4 / ISSB Climate)',
    pillar: 'E',
    category: 'listing_mandatory',
    markets: ['hkex'],
    isStatutoryBase: true,
    sourceTags: ['exchange_mandatory'],
    impactBoundary: ['own', 'upstream', 'downstream'],
    definition:
      '公司按管治、策略、风险管理、指标与目标四支柱识别并应对气候物理与转型风险，推进范围一/二/三减排披露。',
    definitionEn:
      'The company discloses climate governance, strategy, risk management, and Scope 1/2/3 metrics aligned with ISSB.',
    iroSummary: '港交所新气候披露规定强制/分阶段强制核心议题。',
  },
  {
    code: 'MAT-HK-B1-EMPLOYMENT',
    name: '雇佣（B1）',
    nameEn: 'Employment (B1)',
    pillar: 'S',
    category: 'listing_mandatory',
    markets: ['hkex'],
    isStatutoryBase: true,
    sourceTags: ['exchange_mandatory'],
    impactBoundary: ['own'],
    definition:
      '公司在招聘晋升、薪酬福利、工时假期及多元平等环节执行合规雇佣政策，保障公平公正的职场环境。',
    definitionEn:
      'The company upholds compliant employment, fair remuneration, diversity, and equal opportunity policies.',
    iroSummary: '港交所守则层面 B1，适用不遵守就解释。',
  },
  {
    code: 'MAT-HK-B2-OHS',
    name: '健康与安全（B2）',
    nameEn: 'Health and Safety (B2)',
    pillar: 'S',
    category: 'listing_mandatory',
    markets: ['hkex', 'a_plus_h'],
    isStatutoryBase: true,
    sourceTags: ['exchange_mandatory'],
    impactBoundary: ['own'],
    definition:
      '公司在办公与生产场所建立职业健康安全责任制与隐患排查机制，防范工伤事故与职业性危害，保障员工安全健康。',
    definitionEn:
      'The company maintains workplace safety controls and hazard prevention to protect employee health and safety.',
    iroSummary: '港交所守则层面 B2，需披露近三年因工亡故及工伤损失工作日数据。',
  },
  {
    code: 'MAT-HK-B3-TRAINING',
    name: '发展及培训（B3）',
    nameEn: 'Development and Training (B3)',
    pillar: 'S',
    category: 'listing_mandatory',
    markets: ['hkex', 'a_plus_h'],
    isStatutoryBase: true,
    sourceTags: ['exchange_mandatory'],
    impactBoundary: ['own'],
    definition:
      '公司完善分层分类员工培训体系与职业晋升通道，提升员工专业技能与履职能力，支撑组织人才梯队建设。',
    definitionEn:
      'The company invests in structured employee training and career development programs across all staff categories.',
    iroSummary: '港交所守则层面 B3，需披露按性别及雇员类别的受训比例与时数。',
  },
  {
    code: 'MAT-HK-B4-LABOR',
    name: '劳工准则（B4）',
    nameEn: 'Labour Standards (B4)',
    pillar: 'S',
    category: 'listing_mandatory',
    markets: ['hkex', 'a_plus_h'],
    isStatutoryBase: true,
    sourceTags: ['exchange_mandatory'],
    impactBoundary: ['own', 'upstream'],
    definition:
      '公司在自身招聘及供应商核查中严格禁止雇佣童工与强制劳工，建立用工审查及违规即刻整改机制。',
    definitionEn:
      'The company strictly prohibits child and forced labor across operations and suppliers through regular audits.',
    iroSummary: '港交所守则层面 B4，国际客户与评级重点审核底线。',
  },
  {
    code: 'MAT-HK-B5-SUPPLY',
    name: '供应链管理（B5）',
    nameEn: 'Supply Chain Management (B5)',
    pillar: 'S',
    category: 'listing_mandatory',
    markets: ['hkex'],
    isStatutoryBase: true,
    sourceTags: ['exchange_mandatory'],
    impactBoundary: ['upstream'],
    definition:
      '公司在供应商遴选与持续评估中识别环境及社会风险，推动绿色环保采购，共建负责任供应链。',
    definitionEn:
      'The company monitors environmental and social risks across suppliers and promotes environmentally preferable procurement.',
    iroSummary: '港交所守则层面 B5，适用不遵守就解释。',
  },
  {
    code: 'MAT-HK-B6-PRODUCT',
    name: '产品责任（B6）',
    nameEn: 'Product Responsibility (B6)',
    pillar: 'S',
    category: 'listing_mandatory',
    markets: ['hkex'],
    isStatutoryBase: true,
    sourceTags: ['exchange_mandatory'],
    impactBoundary: ['own', 'downstream'],
    definition:
      '公司在产品健康安全、质量检定、知识产权保护、广告标签及消费者隐私环节建立合规管控机制，及时响应客户投诉。',
    definitionEn:
      'The company manages product safety, quality assurance, IP protection, responsible labeling, and customer privacy.',
    iroSummary: '港交所守则层面 B6，适用不遵守就解释。',
  },
  {
    code: 'MAT-HK-B7-ETHICS',
    name: '反贪污（B7）',
    nameEn: 'Anti-corruption (B7)',
    pillar: 'S',
    category: 'listing_mandatory',
    markets: ['hkex'],
    isStatutoryBase: true,
    sourceTags: ['exchange_mandatory'],
    impactBoundary: ['own', 'upstream'],
    definition:
      '公司制定反贿赂、反勒索、反欺诈及反洗钱制度，畅通举报程序并面向董事及员工定期开展反贪污合规培训。',
    definitionEn:
      'The company maintains anti-bribery, anti-fraud, whistleblowing, and board/staff anti-corruption training programs.',
    iroSummary: '港交所守则层面 B7，适用不遵守就解释。',
  },
  {
    code: 'MAT-HK-B8-COMMUNITY',
    name: '社区投资（B8）',
    nameEn: 'Community Investment (B8)',
    pillar: 'S',
    category: 'listing_mandatory',
    markets: ['hkex'],
    isStatutoryBase: true,
    sourceTags: ['exchange_mandatory'],
    impactBoundary: ['downstream'],
    definition:
      '公司关注营运所在社区需求，通过公益捐赠与员工志愿服务回馈社区发展，促进企业与社区和谐共生。',
    definitionEn:
      'The company engages local communities through philanthropy and employee volunteering aligned with community needs.',
    iroSummary: '港交所守则层面 B8，适用不遵守就解释。',
  },

  // ========================
  // SASB Industry-Specific Topics (11 SICS Sectors)
  // ========================
  {
    code: 'MAT-SASB-TC-01',
    name: '数据中心能耗与水效管理（PUE/WUE）',
    nameEn: 'Data Center Energy & Water Efficiency',
    pillar: 'E',
    category: 'industry',
    markets: ['a_share', 'hkex', 'a_plus_h', 'us_stock', 'eu_market', 'non_listed'],
    sasbSector: 'tech_comm',
    isStatutoryBase: false,
    sourceTags: ['sasb', 'peer_high_freq'],
    impactBoundary: ['own'],
    definition:
      '公司在数据中心及算力基础设施运行中通过液冷节能改造与绿电采购优化 PUE 和水资源利用效率，降低运营能耗与碳排放。',
    definitionEn:
      'The company optimizes data center PUE, water efficiency, and renewable energy usage across computing infrastructure.',
    iroSummary: 'SASB 科技与通信行业核心环境财务实质性议题。',
  },
  {
    code: 'MAT-SASB-TC-02',
    name: '电子废弃物与产品生命周期回收',
    nameEn: 'E-Waste & Product Lifecycle Recovery',
    pillar: 'E',
    category: 'industry',
    markets: ['a_share', 'hkex', 'a_plus_h', 'us_stock', 'eu_market', 'non_listed'],
    sasbSector: 'tech_comm',
    isStatutoryBase: false,
    sourceTags: ['sasb'],
    impactBoundary: ['own', 'downstream'],
    definition:
      '公司在电子硬件研发与售后阶段推行模块化易拆解设计及以旧换新回收计划，提升电子废弃物合规拆解与再利用率。',
    definitionEn:
      'The company implements modular design and take-back programs to boost compliant recovery of electronic waste.',
    iroSummary: 'SASB 硬件设备与半导体行业重点循环议题。',
  },
  {
    code: 'MAT-E-02-PCF',
    name: '产品碳足迹',
    nameEn: 'Product Carbon Footprint',
    pillar: 'E',
    category: 'industry',
    markets: ['a_share', 'hkex', 'a_plus_h', 'us_stock', 'eu_market', 'non_listed'],
    sasbSector: 'resource_mfg',
    isStatutoryBase: false,
    sourceTags: ['sasb', 'peer_high_freq', 'interview_pain'],
    impactBoundary: ['upstream', 'own', 'downstream'],
    definition:
      '公司围绕主力产品全生命周期核算并核查碳排放水平，通过绿色设计与工艺改进降低单位产品碳足迹，满足下游客户低碳采购要求。',
    definitionEn:
      'The company quantifies and verifies lifecycle GHG emissions of key products to meet low-carbon customer requirements.',
    iroSummary: '海外主机厂准入门槛与欧盟新规明确要求第三方产品碳足迹认证。',
  },
  {
    code: 'MAT-E-10-CHEM',
    name: '化学品与有害物质管控',
    nameEn: 'Hazardous Chemicals & RoHS/REACH Compliance',
    pillar: 'E',
    category: 'industry',
    markets: ['a_share', 'hkex', 'a_plus_h', 'us_stock', 'eu_market', 'non_listed'],
    sasbSector: 'resource_mfg',
    isStatutoryBase: false,
    sourceTags: ['sasb', 'peer_high_freq'],
    impactBoundary: ['upstream', 'own'],
    definition:
      '公司在研发选材及生产涂装环节建立受限物质清单，确保产品与工艺符合 RoHS、REACH 等化学品安全法规要求。',
    definitionEn:
      'The company manages restricted substances across materials and processes to comply with RoHS and REACH regulations.',
    iroSummary: '制造业及出口欧盟企业高频合规与供应链审查议题。',
  },
  {
    code: 'MAT-G-06-IP',
    name: '知识产权保护与合规',
    nameEn: 'Intellectual Property Protection',
    pillar: 'G',
    category: 'industry',
    markets: ['a_share', 'hkex', 'a_plus_h', 'us_stock', 'eu_market', 'non_listed'],
    sasbSector: 'resource_mfg',
    isStatutoryBase: false,
    sourceTags: ['sasb', 'peer_high_freq'],
    impactBoundary: ['own'],
    definition:
      '公司完善专利布局、商业秘密分级管理及侵权预警机制，在尊重第三方知识产权的同时保护核心技术资产。',
    definitionEn:
      'The company manages patent portfolios, trade secrets, and infringement safeguards to protect core technologies.',
    iroSummary: '高端制造与科创企业核心无形资产保障议题。',
  },
  {
    code: 'MAT-SASB-RE-01',
    name: '关键矿产溯源与电池/组件回收',
    nameEn: 'Critical Minerals Traceability & Battery/PV Recycling',
    pillar: 'S',
    category: 'industry',
    markets: ['a_share', 'hkex', 'a_plus_h', 'us_stock', 'eu_market', 'non_listed'],
    sasbSector: 'renewable',
    isStatutoryBase: false,
    sourceTags: ['sasb', 'interview_pain'],
    impactBoundary: ['upstream', 'downstream'],
    definition:
      '公司针对锂、钴、多晶硅等关键原材料开展人权与碳足迹溯源调查，并布局退役电池与光伏组件梯次回收利用体系。',
    definitionEn:
      'The company traces critical minerals for human rights and carbon compliance while building end-of-life recycling.',
    iroSummary: '欧盟新电池法案与海外新能源客户准入核心审查项。',
  },
  {
    code: 'MAT-SASB-RE-02',
    name: '可再生能源项目生态与土地利用',
    nameEn: 'Renewable Project Land Use & Ecological Impact',
    pillar: 'E',
    category: 'industry',
    markets: ['a_share', 'hkex', 'a_plus_h', 'us_stock', 'eu_market', 'non_listed'],
    sasbSector: 'renewable',
    isStatutoryBase: false,
    sourceTags: ['sasb'],
    impactBoundary: ['own'],
    definition:
      '公司在光伏、风电及储能项目选址开发阶段开展生态影响评估，推行农光互补与植被恢复措施，减少土地占用影响。',
    definitionEn:
      'The company assesses land use and ecological impacts during renewable project siting and applies habitat restoration.',
    iroSummary: 'SASB 可再生能源行业项目开发合规重点议题。',
  },
  {
    code: 'MAT-SASB-TR-01',
    name: '燃油经济性与车队低碳转型',
    nameEn: 'Fuel Economy & Fleet Decarbonization',
    pillar: 'E',
    category: 'industry',
    markets: ['a_share', 'hkex', 'a_plus_h', 'us_stock', 'eu_market', 'non_listed'],
    sasbSector: 'transport',
    isStatutoryBase: false,
    sourceTags: ['sasb', 'peer_high_freq'],
    impactBoundary: ['own', 'downstream'],
    definition:
      '公司持续提升车辆能耗效率并扩大新能源运力与电动车型占比，降低车队尾气排放并满足碳排放积分与准入法规。',
    definitionEn:
      'The company improves fleet fuel efficiency and expands electric vehicles to cut tailpipe emissions and meet mandates.',
    iroSummary: 'SASB 交通运输与汽车行业核心转型财务议题。',
  },
  {
    code: 'MAT-E-11-PACKAGING',
    name: '绿色包装与循环物流',
    nameEn: 'Eco-Packaging & Green Logistics',
    pillar: 'E',
    category: 'industry',
    markets: ['a_share', 'hkex', 'a_plus_h', 'us_stock', 'eu_market', 'non_listed'],
    sasbSector: 'transport',
    isStatutoryBase: false,
    sourceTags: ['sasb', 'peer_high_freq'],
    impactBoundary: ['own', 'downstream'],
    definition:
      '公司在成品运输环节推行可循环周转箱、轻量化包装与新能源物流车替代，减少一次性包材消耗和运输碳排放。',
    definitionEn:
      'The company adopts reusable containers, lightweight packaging, and clean logistics fleets to cut waste and emissions.',
    iroSummary: '兼顾范围三物流减碳与包装降本的行业高频议题。',
  },
  {
    code: 'MAT-SASB-EM-01',
    name: '高耗能工艺脱碳与尾矿库安全',
    nameEn: 'Process Decarbonization & Tailings Safety',
    pillar: 'E',
    category: 'industry',
    markets: ['a_share', 'hkex', 'a_plus_h', 'us_stock', 'eu_market', 'non_listed'],
    sasbSector: 'extractives',
    isStatutoryBase: false,
    sourceTags: ['sasb'],
    impactBoundary: ['own'],
    definition:
      '公司在冶炼及矿山开采环节推进短流程低碳工艺与尾矿库全天候在线监测，防范重大安全环境事故并应对碳配额约束。',
    definitionEn:
      'The company advances low-carbon metallurgical processes and continuous tailings monitoring to prevent major incidents.',
    iroSummary: 'SASB 采掘与矿产加工行业高财务风险议题。',
  },
  {
    code: 'MAT-S-10-MINERALS',
    name: '负责任矿产采购',
    nameEn: 'Responsible Minerals Sourcing',
    pillar: 'S',
    category: 'industry',
    markets: ['a_share', 'hkex', 'a_plus_h', 'us_stock', 'eu_market', 'non_listed'],
    sasbSector: 'extractives',
    isStatutoryBase: false,
    sourceTags: ['sasb', 'interview_pain'],
    impactBoundary: ['upstream'],
    definition:
      '公司针对上游金属及关键矿产原料开展供应链尽职调查，确保采购来源不涉及冲突矿产与严重环境及人权侵害。',
    definitionEn:
      'The company conducts upstream mineral due diligence to avoid conflict minerals and severe human rights impacts.',
    iroSummary: '制造与矿产产业链国际客户高频审核项。',
  },
  {
    code: 'MAT-SASB-CG-01',
    name: '供应链劳工条件与代工厂审核',
    nameEn: 'Supply Chain Labor Conditions & Factory Audits',
    pillar: 'S',
    category: 'industry',
    markets: ['a_share', 'hkex', 'a_plus_h', 'us_stock', 'eu_market', 'non_listed'],
    sasbSector: 'consumer',
    isStatutoryBase: false,
    sourceTags: ['sasb'],
    impactBoundary: ['upstream'],
    definition:
      '公司对代工厂及上游供应商开展工时、薪酬、结社自由及车间安全独立审核，推动不合格项限期整改，防范品牌声誉风险。',
    definitionEn:
      'The company conducts independent labor and workplace audits across contract manufacturers to remediate violations.',
    iroSummary: 'SASB 消费品与服装零售行业核心供应链社会议题。',
  },
  {
    code: 'MAT-SASB-CG-02',
    name: '限塑减包与可持续原材料采购',
    nameEn: 'Plastic Reduction & Sustainable Materials Sourcing',
    pillar: 'E',
    category: 'industry',
    markets: ['a_share', 'hkex', 'a_plus_h', 'us_stock', 'eu_market', 'non_listed'],
    sasbSector: 'consumer',
    isStatutoryBase: false,
    sourceTags: ['sasb'],
    impactBoundary: ['upstream', 'downstream'],
    definition:
      '公司在消费品原料采购与包装设计中提升再生纤维、FSC 认证纸材占比，推行可降解与减塑包装方案。',
    definitionEn:
      'The company increases certified sustainable materials and recyclable plastic-free packaging across consumer goods.',
    iroSummary: 'SASB 消费品行业重点环境议题。',
  },
  {
    code: 'MAT-SASB-FB-01',
    name: '食品安全、营养健康与全链路溯源',
    nameEn: 'Food Safety, Nutrition & Traceability',
    pillar: 'S',
    category: 'industry',
    markets: ['a_share', 'hkex', 'a_plus_h', 'us_stock', 'eu_market', 'non_listed'],
    sasbSector: 'food_bev',
    isStatutoryBase: false,
    sourceTags: ['sasb'],
    impactBoundary: ['upstream', 'own', 'downstream'],
    definition:
      '公司建立从农田到餐桌的全链路质量溯源与食品安全检验体系，推行清洁配方与透明营养标签，保障消费者健康。',
    definitionEn:
      'The company operates farm-to-fork food safety traceability, strict inspection, and transparent nutrition labeling.',
    iroSummary: 'SASB 食品与饮料行业最高财务实质性议题。',
  },
  {
    code: 'MAT-SASB-FB-02',
    name: '负责任农业采购与零毁林',
    nameEn: 'Responsible Agricultural Sourcing & Zero Deforestation',
    pillar: 'E',
    category: 'industry',
    markets: ['a_share', 'hkex', 'a_plus_h', 'us_stock', 'eu_market', 'non_listed'],
    sasbSector: 'food_bev',
    isStatutoryBase: false,
    sourceTags: ['sasb'],
    impactBoundary: ['upstream'],
    definition:
      '公司在棕榈油、大豆、纸浆等农产品采购中执行零毁林承诺与再生农业标准，防范生态破坏与欧盟 EUDR 合规风险。',
    definitionEn:
      'The company enforces zero-deforestation and sustainable agriculture sourcing standards across key commodities.',
    iroSummary: 'SASB 食品饮料上游供应链环境议题。',
  },
  {
    code: 'MAT-SASB-HC-01',
    name: '药品与医疗器械安全及临床伦理',
    nameEn: 'Drug & Device Safety and Clinical Ethics',
    pillar: 'S',
    category: 'industry',
    markets: ['a_share', 'hkex', 'a_plus_h', 'us_stock', 'eu_market', 'non_listed'],
    sasbSector: 'healthcare',
    isStatutoryBase: false,
    sourceTags: ['sasb'],
    impactBoundary: ['own', 'downstream'],
    definition:
      '公司在药物警戒、不良反应监测及临床试验阶段严格执行 GCP 伦理规范与质量放行标准，切实保障受试者与患者安全。',
    definitionEn:
      'The company upholds pharmacovigilance, quality release standards, and clinical trial ethics to protect patients.',
    iroSummary: 'SASB 医疗健康行业核心合规与声誉议题。',
  },
  {
    code: 'MAT-SASB-HC-02',
    name: '药品可及性与合规营销',
    nameEn: 'Access to Medicines & Ethical Marketing',
    pillar: 'G',
    category: 'industry',
    markets: ['a_share', 'hkex', 'a_plus_h', 'us_stock', 'eu_market', 'non_listed'],
    sasbSector: 'healthcare',
    isStatutoryBase: false,
    sourceTags: ['sasb'],
    impactBoundary: ['own', 'downstream'],
    definition:
      '公司通过合理定价与患者援助提升创新药械可及性，同时强化医药学术推广合规审查，严禁商业贿赂与夸大宣传。',
    definitionEn:
      'The company improves medicine affordability and access while enforcing strict compliance in medical marketing.',
    iroSummary: 'SASB 医药行业重点社会与治理议题。',
  },
  {
    code: 'MAT-SASB-FN-01',
    name: '投融资碳排放与绿色转型金融',
    nameEn: 'Financed Emissions & Green Finance',
    pillar: 'E',
    category: 'industry',
    markets: ['a_share', 'hkex', 'a_plus_h', 'us_stock', 'eu_market', 'non_listed'],
    sasbSector: 'financials',
    isStatutoryBase: false,
    sourceTags: ['sasb'],
    impactBoundary: ['downstream'],
    definition:
      '公司核算授信及投资组合的范围三类别 15 融资排放，将 ESG 风险纳入风控审批并扩大绿色信贷与转型金融供给。',
    definitionEn:
      'The company measures Scope 3 Category 15 financed emissions, integrates ESG risk checks, and expands green finance.',
    iroSummary: 'SASB 金融行业核心气候与战略转型议题。',
  },
  {
    code: 'MAT-SASB-FN-02',
    name: '普惠金融与金融消费者保护',
    nameEn: 'Financial Inclusion & Consumer Protection',
    pillar: 'S',
    category: 'industry',
    markets: ['a_share', 'hkex', 'a_plus_h', 'us_stock', 'eu_market', 'non_listed'],
    sasbSector: 'financials',
    isStatutoryBase: false,
    sourceTags: ['sasb'],
    impactBoundary: ['downstream'],
    definition:
      '公司加大对中小微企业与弱势群体的普惠金融支持，落实产品适当性销售与费用透明披露，保障金融消费者合法权益。',
    definitionEn:
      'The company expands inclusive finance for SMEs while enforcing suitability reviews and transparent product disclosure.',
    iroSummary: 'SASB 商业银行与消费金融行业重点议题。',
  },
  {
    code: 'MAT-SASB-IF-01',
    name: '绿色建筑与运营能效韧性',
    nameEn: 'Green Building & Climate Resilience',
    pillar: 'E',
    category: 'industry',
    markets: ['a_share', 'hkex', 'a_plus_h', 'us_stock', 'eu_market', 'non_listed'],
    sasbSector: 'infrastructure',
    isStatutoryBase: false,
    sourceTags: ['sasb'],
    impactBoundary: ['own', 'downstream'],
    definition:
      '公司在项目开发与物业运营中推进绿色建筑认证、超低能耗设计与极端天气物理韧性加固，降低建筑全周期碳排放。',
    definitionEn:
      'The company promotes green building certifications, energy efficiency, and extreme-weather resilience across assets.',
    iroSummary: 'SASB 房地产与基础设施行业核心财务实质性议题。',
  },
  {
    code: 'MAT-G-05-RISK',
    name: '全面风险管理与业务连续性',
    nameEn: 'Enterprise Risk Management & Business Continuity',
    pillar: 'G',
    category: 'industry',
    markets: ['a_share', 'hkex', 'a_plus_h', 'us_stock', 'eu_market', 'non_listed'],
    sasbSector: 'infrastructure',
    isStatutoryBase: false,
    sourceTags: ['sasb', 'peer_high_freq'],
    impactBoundary: ['own', 'upstream'],
    definition:
      '公司建立覆盖极端天气、电网波动、供应链中断及地缘贸易变化的应急响应与业务连续性计划，增强经营韧性。',
    definitionEn:
      'The company maintains business continuity plans covering extreme weather, utility outages, and supply disruptions.',
    iroSummary: '保障极端场景下的基础设施稳定运行与交付连续性。',
  },
  {
    code: 'MAT-SASB-SV-01',
    name: '专业服务职业道德与内容合规',
    nameEn: 'Professional Integrity & Content Compliance',
    pillar: 'G',
    category: 'industry',
    markets: ['a_share', 'hkex', 'a_plus_h', 'us_stock', 'eu_market', 'non_listed'],
    sasbSector: 'services',
    isStatutoryBase: false,
    sourceTags: ['sasb'],
    impactBoundary: ['own', 'downstream'],
    definition:
      '公司在专业咨询、教育及传媒服务交付中严守独立性准则与广告内容合规审查，防范利益冲突与虚假宣传风险。',
    definitionEn:
      'The company enforces professional independence, conflict-of-interest controls, and advertising content compliance.',
    iroSummary: 'SASB 服务业核心治理与声誉议题。',
  },
  {
    code: 'MAT-SASB-SV-02',
    name: '酒店文旅节能减塑与绿色消费',
    nameEn: 'Hospitality Energy Efficiency & Single-Use Reduction',
    pillar: 'E',
    category: 'industry',
    markets: ['a_share', 'hkex', 'a_plus_h', 'us_stock', 'eu_market', 'non_listed'],
    sasbSector: 'services',
    isStatutoryBase: false,
    sourceTags: ['sasb'],
    impactBoundary: ['own'],
    definition:
      '公司在门店与酒店运营中推行节能控水、减少一次性塑料用品并引导绿色低碳消费，降低服务场所环境足迹。',
    definitionEn:
      'The company reduces energy, water, and single-use plastics across hospitality venues while promoting green consumption.',
    iroSummary: 'SASB 酒店文旅与商业服务重点环境议题。',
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
