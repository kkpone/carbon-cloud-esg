import dayjs from 'dayjs';

import {
  EvaluationModeType,
  ListingMarketType,
  MatrixThresholds,
  NonSurveyInitStrategy,
  Phase1AnalysisProject,
  Phase1TopicItem,
  ReferenceDocItem,
  SurveyStepState,
} from './types';
import { buildAutoProcessStatement } from './rules';

const STORAGE_KEY = 'esg_importance_phase1_projects_v3';

export const DEFAULT_THRESHOLDS_5: MatrixThresholds = {
  x: 3.8,
  y: 3.8,
  nineGridXLow: 2.5,
  nineGridXHigh: 3.8,
  nineGridYLow: 2.5,
  nineGridYHigh: 3.8,
};

export const buildDefaultSurveyState = (
  companyName: string,
  year: number,
  topicCount: number,
): SurveyStepState => ({
  title: `${companyName} ${year} 年度 ESG 重要性议题调研问卷`,
  introduction: `尊敬的利益相关方：您好！${companyName}正在编制《${year}年度可持续发展报告》。为识别公司环境、社会及治理重点议题，特开展本次匿名调研。本问卷包含${topicCount}项议题，预计耗时3-5分钟，感谢支持。`,
  published: true,
  publishedAt: dayjs().subtract(2, 'day').format('YYYY-MM-DD HH:mm'),
  roles: [
    {
      id: 'role-exec',
      name: '董事会 / 高级管理人员',
      financialWeight: 30,
      impactWeight: 15,
      submittedCount: 12,
      recommendedCount: 15,
    },
    {
      id: 'role-investor',
      name: '股东 / 机构投资者',
      financialWeight: 25,
      impactWeight: 10,
      submittedCount: 18,
      recommendedCount: 20,
    },
    {
      id: 'role-staff',
      name: '公司员工',
      financialWeight: 15,
      impactWeight: 25,
      submittedCount: 68,
      recommendedCount: 80,
    },
    {
      id: 'role-customer',
      name: '客户 / 业务伙伴',
      financialWeight: 15,
      impactWeight: 20,
      submittedCount: 34,
      recommendedCount: 40,
    },
    {
      id: 'role-supplier',
      name: '供应商',
      financialWeight: 10,
      impactWeight: 15,
      submittedCount: 26,
      recommendedCount: 30,
    },
    {
      id: 'role-public',
      name: '社区 / 媒体 / 行业专家',
      financialWeight: 5,
      impactWeight: 15,
      submittedCount: 9,
      recommendedCount: 15,
    },
  ],
  openQuestions: [
    {
      id: 'oq-1',
      question: `除上述议题外，您认为${companyName}在${year}年可持续发展管理或披露方面还需加强哪些工作？`,
    },
  ],
  responses: [
    {
      id: 'resp-1',
      respondentCode: 'U-2026001',
      roleId: 'role-exec',
      roleName: '董事会 / 高级管理人员',
      submittedAt: dayjs().subtract(1, 'day').format('YYYY-MM-DD 10:15'),
      durationSec: 218,
      valid: true,
      openAnswer: '建议重点披露欧盟CBAM应对测算与绿电采购规划。',
    },
    {
      id: 'resp-2',
      respondentCode: 'U-2026002',
      roleId: 'role-investor',
      roleName: '股东 / 机构投资者',
      submittedAt: dayjs().subtract(1, 'day').format('YYYY-MM-DD 14:32'),
      durationSec: 184,
      valid: true,
      openAnswer: '关注范围一/二排放强度趋势与研发投入回报。',
    },
    {
      id: 'resp-3',
      respondentCode: 'U-2026003',
      roleId: 'role-customer',
      roleName: '客户 / 业务伙伴',
      submittedAt: dayjs().subtract(1, 'day').format('YYYY-MM-DD 16:08'),
      durationSec: 162,
      valid: true,
      openAnswer: '希望提供主力出口型号的第三方产品碳足迹证书。',
    },
    {
      id: 'resp-4',
      respondentCode: 'U-2026004',
      roleId: 'role-staff',
      roleName: '公司员工',
      submittedAt: dayjs().format('YYYY-MM-DD 09:12'),
      durationSec: 26,
      valid: false,
      invalidReason: '作答时长不足45秒',
    },
    {
      id: 'resp-5',
      respondentCode: 'U-2026005',
      roleId: 'role-supplier',
      roleName: '供应商',
      submittedAt: dayjs().format('YYYY-MM-DD 11:05'),
      durationSec: 145,
      valid: true,
      openAnswer: '希望提供供应商碳盘查培训与辅导。',
    },
    {
      id: 'resp-6',
      respondentCode: 'U-2026006',
      roleId: 'role-exec',
      roleName: '董事会 / 高级管理人员',
      submittedAt: dayjs().format('YYYY-MM-DD 11:28'),
      durationSec: 235,
      valid: true,
      openAnswer: '加强核心部件绿色研发投入与知识产权合规披露。',
    },
    {
      id: 'resp-7',
      respondentCode: 'U-2026007',
      roleId: 'role-staff',
      roleName: '公司员工',
      submittedAt: dayjs().format('YYYY-MM-DD 13:10'),
      durationSec: 176,
      valid: true,
      openAnswer: '建议增加一线车间职业健康与技能晋升培训披露。',
    },
    {
      id: 'resp-8',
      respondentCode: 'U-2026008',
      roleId: 'role-customer',
      roleName: '客户 / 业务伙伴',
      submittedAt: dayjs().format('YYYY-MM-DD 13:45'),
      durationSec: 192,
      valid: true,
      openAnswer: '关注欧洲数据安全合规与交付稳定性。',
    },
    {
      id: 'resp-9',
      respondentCode: 'U-2026009',
      roleId: 'role-investor',
      roleName: '股东 / 机构投资者',
      submittedAt: dayjs().format('YYYY-MM-DD 14:18'),
      durationSec: 204,
      valid: true,
      openAnswer: '建议补充高管ESG绩效考核权重说明。',
    },
    {
      id: 'resp-10',
      respondentCode: 'U-2026010',
      roleId: 'role-public',
      roleName: '社区 / 媒体 / 行业专家',
      submittedAt: dayjs().format('YYYY-MM-DD 14:52'),
      durationSec: 168,
      valid: true,
      openAnswer: '关注工业园区周边环保合规与公益项目持续性。',
    },
    {
      id: 'resp-11',
      respondentCode: 'U-2026011',
      roleId: 'role-staff',
      roleName: '公司员工',
      submittedAt: dayjs().format('YYYY-MM-DD 15:06'),
      durationSec: 38,
      valid: false,
      invalidReason: '所有评分项完全一致',
    },
    {
      id: 'resp-12',
      respondentCode: 'U-2026012',
      roleId: 'role-supplier',
      roleName: '供应商',
      submittedAt: dayjs().format('YYYY-MM-DD 15:30'),
      durationSec: 158,
      valid: true,
      openAnswer: '希望明确绿色循环包装考核标准。',
    },
  ],
});

export const buildDefaultReferenceDocs = (
  companyName: string,
  year: number,
): ReferenceDocItem[] => [
  {
    id: 'doc-prior-esg',
    name: `${companyName} ${year - 1}年度ESG报告.pdf`,
    docType: 'prior_esg',
    uploadedAt: dayjs().subtract(3, 'day').format('YYYY-MM-DD'),
  },
  {
    id: 'doc-peer',
    name: '阶段一同业标杆对标分析报告（3家竞对）.pdf',
    docType: 'peer_benchmark',
    uploadedAt: dayjs().subtract(2, 'day').format('YYYY-MM-DD'),
  },
  {
    id: 'doc-interview',
    name: '2026年各部门ESG访谈纪要汇总.docx',
    docType: 'interview',
    uploadedAt: dayjs().subtract(1, 'day').format('YYYY-MM-DD'),
  },
];

export const buildCandidateTopicsByMarket = (
  market: ListingMarketType,
  strategy: NonSurveyInitStrategy,
): Phase1TopicItem[] => {
  const isHkex = market === 'hkex';
  const baseTopics: Omit<Phase1TopicItem, 'orderNum'>[] = [
    {
      id: 'mat-e-01',
      code: 'MAT-E-01-CLIMATE',
      name: '应对气候变化',
      nameEn: 'Climate Change Mitigation & Adaptation',
      pillar: 'E',
      enabled: true,
      isStatutoryBase: true,
      sourceTags: ['exchange_mandatory', 'peer_high_freq', 'interview_pain'],
      impactBoundary: ['own', 'upstream'],
      definition:
        '公司在生产运营及价值链环节开展能源管理与温室气体减排，识别并应对极端天气及欧盟碳关税（CBAM）等气候风险，推动低碳转型。',
      definitionEn:
        'The company manages energy consumption and GHG emissions across operations and value chains, identifies physical and transition risks including EU CBAM, and advances low-carbon transition.',
      iroSummary:
        '实际/潜在负面影响：生产能耗与上游钢铝带来碳排放；预期财务风险：欧盟CBAM碳关税及客户减碳门槛影响出口成本与订单。',
      financialScore: strategy === 'history_matrix' ? 3.5 : 4.65,
      impactScore: strategy === 'history_matrix' ? 4.2 : 4.6,
      initialFinancialScore: strategy === 'history_matrix' ? 3.5 : 4.65,
      initialImpactScore: strategy === 'history_matrix' ? 4.2 : 4.6,
      prevYear:
        strategy === 'history_matrix'
          ? { x: 3.5, y: 4.2, zoneLabel: '仅影响重要区' }
          : undefined,
      aiSuggestion: {
        action: 'upgrade',
        suggestedX: 4.85,
        suggestedY: 4.72,
        reasons: [
          {
            source: 'peer',
            summary: '3家同业标杆均列为年度 Top 3 议题',
          },
          {
            source: 'interview',
            summary: '外贸部访谈确认欧盟 CBAM 碳关税将直接影响2026年后出口毛利',
          },
        ],
        status: 'pending',
      },
    },
    {
      id: 'mat-e-02',
      code: 'MAT-E-02-PCF',
      name: '产品碳足迹',
      nameEn: 'Product Carbon Footprint',
      pillar: 'E',
      enabled: true,
      isStatutoryBase: false,
      sourceTags: ['sasb', 'peer_high_freq', 'interview_pain'],
      impactBoundary: ['upstream', 'own', 'downstream'],
      definition:
        '公司围绕主力产品全生命周期核算并核查碳排放水平，通过绿色设计与工艺改进降低单位产品碳足迹，满足下游客户低碳采购要求。',
      definitionEn:
        'The company quantifies and verifies lifecycle GHG emissions of key products and reduces product carbon intensity through eco-design and process upgrades.',
      iroSummary:
        '潜在正面影响：助力下游整机厂降碳；预期财务机遇/风险：欧洲主机厂准入门槛明确要求第三方碳足迹认证。',
      financialScore: strategy === 'history_matrix' ? 3.6 : 4.45,
      impactScore: strategy === 'history_matrix' ? 3.6 : 4.25,
      initialFinancialScore: strategy === 'history_matrix' ? 3.6 : 4.45,
      initialImpactScore: strategy === 'history_matrix' ? 3.6 : 4.25,
      aiSuggestion: {
        action: 'add',
        suggestedX: 4.58,
        suggestedY: 4.3,
        reasons: [
          {
            source: 'peer',
            summary: '出海标杆竞对单设产品碳足迹年度专题',
          },
          {
            source: 'interview',
            summary: 'EHS与研发确认本年已完成2款主力型号TUV碳足迹认证',
          },
        ],
        status: 'pending',
      },
    },
    {
      id: 'mat-e-03',
      code: 'MAT-E-03-ENERGY',
      name: '能源利用与绿色电力',
      nameEn: 'Energy Management & Renewable Power',
      pillar: 'E',
      enabled: true,
      isStatutoryBase: true,
      sourceTags: ['exchange_mandatory', 'sasb'],
      impactBoundary: ['own'],
      definition:
        '公司在生产制造基地推进节能技改与屋顶光伏等清洁能源替代，持续监测单位产值综合能耗，降低化石能源依赖与运营成本。',
      definitionEn:
        'The company drives energy-efficiency upgrades and renewable electricity adoption across plants to reduce fossil fuel dependency and energy intensity.',
      iroSummary:
        '实际负面/正面影响：生产用能产生间接排放，光伏替代降低能耗强度；当期财务影响：峰谷电价与绿电采购直接影响制造成本。',
      financialScore: 4.15,
      impactScore: 4.25,
      initialFinancialScore: 4.15,
      initialImpactScore: 4.25,
      prevYear:
        strategy === 'history_matrix'
          ? { x: 4.1, y: 4.2, zoneLabel: '双重重大区' }
          : undefined,
      aiSuggestion: {
        action: 'keep',
        suggestedX: 4.15,
        suggestedY: 4.25,
        reasons: [
          {
            source: 'policy',
            summary: '交易所强制基础议题，且上年已按重点议题披露',
          },
        ],
        status: 'accepted',
      },
    },
    {
      id: 'mat-e-04',
      code: 'MAT-E-04-WATER',
      name: '水资源利用',
      nameEn: 'Water Resources Management',
      pillar: 'E',
      enabled: true,
      isStatutoryBase: true,
      sourceTags: ['exchange_mandatory'],
      impactBoundary: ['own'],
      definition:
        '公司在生产清洗等环节完善节水管理体系、提升循环用水率并确保工业废水达标排放，降低水资源消耗与环境影响。',
      definitionEn:
        'The company strengthens water conservation management in manufacturing processes, increases water recycling rates, and ensures compliant wastewater discharge.',
      iroSummary:
        '实际负面影响：前处理水洗消耗市政用水并产生工业废水；当期财务影响低：水费占营业成本不足0.2%，基地非缺水区。',
      financialScore: 3.12,
      impactScore: 4.08,
      initialFinancialScore: 3.12,
      initialImpactScore: 4.08,
      prevYear:
        strategy === 'history_matrix'
          ? { x: 3.1, y: 4.05, zoneLabel: '仅影响重要区' }
          : undefined,
      aiSuggestion: {
        action: 'keep',
        suggestedX: 3.12,
        suggestedY: 4.08,
        reasons: [
          {
            source: 'self',
            summary: '基地非极度缺水区，水费占比低，维持仅影响重要区',
          },
        ],
        status: 'accepted',
      },
    },
    {
      id: 'mat-e-05',
      code: 'MAT-E-05-WASTE',
      name: '污染物排放与废弃物处置',
      nameEn: 'Pollution Control & Waste Management',
      pillar: 'E',
      enabled: true,
      isStatutoryBase: true,
      sourceTags: ['exchange_mandatory', 'peer_high_freq'],
      impactBoundary: ['own'],
      definition:
        '公司在废气、废水、一般固废及危险废弃物产生与处置环节执行环保合规标准，推进源头减量与资源化利用，防范环境污染事件。',
      definitionEn:
        'The company enforces environmental compliance across air, water, and hazardous waste disposal while promoting waste reduction and recycling.',
      iroSummary:
        '实际负面影响：涂装与机加工产生危废与VOCs；财务影响中等：合规处置成本稳定可控。',
      financialScore: 3.45,
      impactScore: 4.18,
      initialFinancialScore: 3.45,
      initialImpactScore: 4.18,
      prevYear:
        strategy === 'history_matrix'
          ? { x: 3.4, y: 4.15, zoneLabel: '仅影响重要区' }
          : undefined,
    },
    {
      id: 'mat-e-06',
      code: 'MAT-E-06-BIO',
      name: '生态系统和生物多样性保护',
      nameEn: 'Ecosystem & Biodiversity Protection',
      pillar: 'E',
      enabled: true,
      isStatutoryBase: true,
      sourceTags: ['exchange_mandatory'],
      impactBoundary: ['own'],
      definition:
        '公司在选址建设与生产运营中评估对周边生态系统与生物多样性的影响，落实园区规划环评要求，避免对敏感栖息地造成破坏。',
      definitionEn:
        'The company evaluates ecological and biodiversity impacts during site selection and operations to prevent disturbance to sensitive habitats.',
      iroSummary:
        '生产基地均位于合规工业园区，不涉及生态保护红线与环评敏感区，对生态及财务影响均较低。',
      financialScore: 1.9,
      impactScore: 2.15,
      initialFinancialScore: 1.9,
      initialImpactScore: 2.15,
      prevYear:
        strategy === 'history_matrix'
          ? { x: 1.9, y: 2.1, zoneLabel: '第四象限' }
          : undefined,
      aiSuggestion: {
        action: 'keep',
        suggestedX: 1.9,
        suggestedY: 2.15,
        reasons: [
          {
            source: 'policy',
            summary:
              '《指引》21项法定议题，维持不具重要性并在附录生成第七条说明',
          },
          {
            source: 'self',
            summary: '全部基地位于合规工业园区，不涉生态红线',
          },
        ],
        status: 'pending',
      },
    },
    {
      id: 'mat-s-01',
      code: 'MAT-S-01-SUPPLY',
      name: '可持续供应链管理',
      nameEn: 'Sustainable Supply Chain Management',
      pillar: 'S',
      enabled: true,
      isStatutoryBase: true,
      sourceTags: ['exchange_mandatory', 'peer_high_freq', 'interview_pain'],
      impactBoundary: ['upstream', 'own'],
      definition:
        '公司在供应商准入、日常考核与现场审核中纳入环保合规、职业健康安全及商业道德要求，降低供应链违规与断供风险。',
      definitionEn:
        'The company integrates environmental, OHS, and business ethics criteria into supplier onboarding, assessment, and on-site audits to mitigate supply chain disruption.',
      iroSummary:
        '潜在负面影响：上游供应商环保与劳工合规风险；预期财务风险：欧盟客户审厂与 EcoVadis 评级对供应链权重达20%。',
      financialScore: 4.55,
      impactScore: 4.42,
      initialFinancialScore: 4.55,
      initialImpactScore: 4.42,
      prevYear:
        strategy === 'history_matrix'
          ? { x: 4.3, y: 4.35, zoneLabel: '双重重大区' }
          : undefined,
    },
    {
      id: 'mat-s-02',
      code: 'MAT-S-02-OHS',
      name: '职业健康与安全生产',
      nameEn: 'Occupational Health & Safety',
      pillar: 'S',
      enabled: true,
      isStatutoryBase: true,
      sourceTags: ['exchange_mandatory', 'sasb'],
      impactBoundary: ['own'],
      definition:
        '公司在生产车间及承包商作业中建立安全生产责任制、隐患排查治理与职业健康体检机制，保障员工生命安全与身心健康。',
      definitionEn:
        'The company maintains workplace safety accountability, hazard inspections, and occupational health screenings for employees and contractors.',
      iroSummary:
        '潜在负面影响：制造业机械伤害与职业病风险；当期/预期财务风险：安全事故可能导致停产整顿与行政处罚。',
      financialScore: 4.32,
      impactScore: 4.62,
      initialFinancialScore: 4.32,
      initialImpactScore: 4.62,
      prevYear:
        strategy === 'history_matrix'
          ? { x: 4.3, y: 4.6, zoneLabel: '双重重大区' }
          : undefined,
    },
    {
      id: 'mat-s-03',
      code: 'MAT-S-03-INNOVATION',
      name: '创新驱动发展',
      nameEn: 'Innovation & Green R&D',
      pillar: 'S',
      enabled: true,
      isStatutoryBase: true,
      sourceTags: ['exchange_mandatory', 'peer_high_freq'],
      impactBoundary: ['own', 'downstream'],
      definition:
        '公司持续加大绿色低碳工艺与核心技术研发投入，完善知识产权保护与产学研转化机制，提升产品能效与市场竞争力。',
      definitionEn:
        'The company invests in low-carbon R&D and intellectual property protection to improve product energy efficiency and core competitiveness.',
      iroSummary:
        '实际正面影响：节能装备助力下游降耗；当期财务影响高：年度研发投入超财务重要性阈值，直接支撑产品毛利。',
      financialScore: 4.76,
      impactScore: 3.55,
      initialFinancialScore: 4.76,
      initialImpactScore: 3.55,
      prevYear:
        strategy === 'history_matrix'
          ? { x: 4.65, y: 3.5, zoneLabel: '仅财务重要区' }
          : undefined,
    },
    {
      id: 'mat-s-04',
      code: 'MAT-S-04-EMPLOYEE',
      name: '员工权益与人才发展',
      nameEn: 'Employee Rights & Talent Development',
      pillar: 'S',
      enabled: true,
      isStatutoryBase: true,
      sourceTags: ['exchange_mandatory'],
      impactBoundary: ['own'],
      definition:
        '公司坚持合规雇佣与多元化用工政策，健全薪酬激励、技能培训与晋升通道，增强核心技术与一线员工的归属感与留任率。',
      definitionEn:
        'The company upholds compliant and diverse employment practices, offering fair compensation, skill training, and career development.',
      iroSummary:
        '实际正面影响：完善员工成长体系；财务影响中等：关键研发与技工流失将影响交付效率。',
      financialScore: 3.68,
      impactScore: 4.12,
      initialFinancialScore: 3.68,
      initialImpactScore: 4.12,
      prevYear:
        strategy === 'history_matrix'
          ? { x: 3.65, y: 4.1, zoneLabel: '仅影响重要区' }
          : undefined,
    },
    {
      id: 'mat-s-05',
      code: 'MAT-S-05-COMMUNITY',
      name: '社会贡献与乡村振兴',
      nameEn: 'Community Contribution & Rural Revitalization',
      pillar: 'S',
      enabled: true,
      isStatutoryBase: true,
      sourceTags: ['exchange_mandatory'],
      impactBoundary: ['downstream'],
      definition:
        '公司结合自身资源与所在社区需求开展公益捐赠、教育帮扶与乡村振兴实践，履行企业社会责任并构建和谐社区关系。',
      definitionEn:
        'The company engages in philanthropy, educational support, and rural revitalization initiatives to strengthen community relations.',
      iroSummary:
        '实际正面影响：带动周边社区公益发展；当期财务影响低：公益投入占比小。',
      financialScore: 2.65,
      impactScore: 3.92,
      initialFinancialScore: 2.65,
      initialImpactScore: 3.92,
      prevYear:
        strategy === 'history_matrix'
          ? { x: 2.6, y: 3.9, zoneLabel: '仅影响重要区' }
          : undefined,
    },
    {
      id: 'mat-g-01',
      code: 'MAT-G-01-GOV',
      name: '可持续发展治理架构',
      nameEn: 'ESG Governance & Board Oversight',
      pillar: 'G',
      enabled: true,
      isStatutoryBase: true,
      sourceTags: ['exchange_mandatory', 'peer_high_freq'],
      impactBoundary: ['own'],
      definition:
        '公司建立董事会监督、管理层统筹及跨部门执行的ESG治理架构，明确可持续目标审议频次与高管绩效挂钩机制。',
      definitionEn:
        'The company establishes board-level ESG oversight, executive governance, and cross-functional execution mechanisms linked with leadership KPIs.',
      iroSummary:
        '交易所强制整合披露基础项，直接决定公司 ESG 战略落地与合规风控水平。',
      financialScore: 4.4,
      impactScore: 4.35,
      initialFinancialScore: 4.4,
      initialImpactScore: 4.35,
      prevYear:
        strategy === 'history_matrix'
          ? { x: 4.35, y: 4.3, zoneLabel: '双重重大区' }
          : undefined,
    },
    {
      id: 'mat-g-02',
      code: 'MAT-G-02-ETHICS',
      name: '反商业贿赂与商业道德',
      nameEn: 'Anti-Corruption & Business Ethics',
      pillar: 'G',
      enabled: true,
      isStatutoryBase: true,
      sourceTags: ['exchange_mandatory'],
      impactBoundary: ['own', 'upstream'],
      definition:
        '公司在采购、销售及日常经营中执行反舞弊与廉洁从业制度，畅通实名/匿名举报渠道并开展全员合规培训。',
      definitionEn:
        'The company enforces anti-corruption policies across procurement and sales, maintains whistleblowing channels, and conducts compliance training.',
      iroSummary:
        '潜在负面影响与财务风险：重大舞弊事件将带来监管处罚与声誉损失。',
      financialScore: 4.18,
      impactScore: 4.02,
      initialFinancialScore: 4.18,
      initialImpactScore: 4.02,
      prevYear:
        strategy === 'history_matrix'
          ? { x: 4.15, y: 4.0, zoneLabel: '双重重大区' }
          : undefined,
    },
    {
      id: 'mat-g-03',
      code: 'MAT-G-03-DATA',
      name: '数据安全与客户隐私保护',
      nameEn: 'Data Security & Customer Privacy',
      pillar: 'G',
      enabled: true,
      isStatutoryBase: !isHkex,
      sourceTags: ['sasb', 'interview_pain'],
      impactBoundary: ['own', 'downstream'],
      definition:
        '公司在工业数据采集、传输及客户信息管理中建设分级权限与网络安全防护体系，防范数据泄露与合规违约风险。',
      definitionEn:
        'The company implements access control and cybersecurity safeguards across industrial and customer data lifecycles to prevent breaches.',
      iroSummary:
        '欧洲新签工业客户合同对数据保密提出刚性违约条款，建议评估财务重要性提升。',
      financialScore: 3.4,
      impactScore: 3.1,
      initialFinancialScore: 3.4,
      initialImpactScore: 3.1,
      aiSuggestion: {
        action: 'upgrade',
        suggestedX: 4.1,
        suggestedY: 3.2,
        reasons: [
          {
            source: 'interview',
            summary: '高管评审指出欧洲新签合同对工业数据保密要求极高',
          },
        ],
        status: 'pending',
      },
    },
    {
      id: 'mat-e-07',
      code: 'MAT-E-07-OFFICE',
      name: '日常绿色办公倡导',
      nameEn: 'Green Office Practices',
      pillar: 'E',
      enabled: true,
      isStatutoryBase: false,
      sourceTags: ['custom'],
      impactBoundary: ['own'],
      definition:
        '公司在办公场所推行无纸化审批、空调温度设定与节能照明倡议，培养员工低碳环保意识。',
      definitionEn:
        'The company promotes paperless workflows, energy-saving lighting, and green office habits among staff.',
      iroSummary:
        '非交易所21项法定议题，对整体排放与财务影响极小，建议留存内部底稿。',
      financialScore: 1.65,
      impactScore: 2.05,
      initialFinancialScore: 1.65,
      initialImpactScore: 2.05,
      aiSuggestion: {
        action: 'downgrade',
        suggestedX: 1.5,
        suggestedY: 1.9,
        reasons: [
          {
            source: 'self',
            summary: '非核心制造排放来源，属于非强制自定义议题，可降级留存底稿',
          },
        ],
        status: 'pending',
      },
    },
  ];

  return baseTopics.map((item, idx) => ({
    ...item,
    orderNum: idx + 1,
  }));
};

export const createDefaultPhase1SampleProject = (): Phase1AnalysisProject => {
  const now = dayjs().format('YYYY-MM-DD HH:mm');
  const topics = buildCandidateTopicsByMarket('a_share', 'history_matrix');
  const project: Phase1AnalysisProject = {
    id: 'p1-demo-2026',
    name: '绿源智造 2026 年度双重重要性议题评估（无问卷法示例）',
    companyName: '绿源智造股份有限公司',
    year: 2026,
    description:
      'A股科创板 + 出口欧盟装备制造企业，延续2025年双重重要性矩阵并结合欧盟CBAM与阶段一访谈进行在线微调。',
    preResearchId: 'pr-sample-9001',
    preResearchName: '绿源智造 2026 ESG 前期调研项目',
    listingMarket: 'a_share',
    evaluationMode: 'non_questionnaire',
    nonSurveyStrategy: 'history_matrix',
    scoreScale: 5,
    currentStep: 0,
    status: 'approved',
    approvedVersion: 'v1.0-20261214-1000',
    approvedAt: now,
    thresholds: { ...DEFAULT_THRESHOLDS_5 },
    topics,
    survey: buildDefaultSurveyState(
      '绿源智造股份有限公司',
      2026,
      topics.length,
    ),
    referenceDocs: buildDefaultReferenceDocs('绿源智造股份有限公司', 2026),
    auditLogs: [
      {
        id: 'log-init-1',
        topicId: 'mat-e-03',
        topicCode: 'MAT-E-03-ENERGY',
        topicName: '能源利用与绿色电力',
        beforeX: 4.1,
        beforeY: 4.2,
        beforeDisclosure: 'four_pillar_double',
        afterX: 4.15,
        afterY: 4.25,
        afterDisclosure: 'four_pillar_double',
        reasonTags: ['监管强制要求'],
        reasonText: '确认维持双重重大区，结合屋顶光伏扩建小幅上调评分',
        operator: '系统初始化 / 咨询顾问',
        operatedAt: now,
        triggerType: 'ai_accept',
      },
    ],
    processStatement: '',
    updatedAt: now,
  };
  project.processStatement = buildAutoProcessStatement(project);
  return project;
};

export const createDefaultPublishedSurveySampleProject =
  (): Phase1AnalysisProject => {
    const now = dayjs().format('YYYY-MM-DD HH:mm');
    const topics = buildCandidateTopicsByMarket('a_share', 'history_matrix');
    const project: Phase1AnalysisProject = {
      id: 'p1-demo-survey-pub-2026',
      name: '远景精密 2026 年度重要性议题分析（有问卷法·已发布）',
      companyName: '远景精密股份有限公司',
      year: 2026,
      description:
        'A股主板上市公司，已发布利益相关方调研问卷并回收多角色答卷。',
      listingMarket: 'a_share',
      evaluationMode: 'questionnaire',
      nonSurveyStrategy: 'history_matrix',
      scoreScale: 5,
      currentStep: 0,
      status: 'in_progress',
      thresholds: { ...DEFAULT_THRESHOLDS_5 },
      topics,
      survey: buildDefaultSurveyState(
        '远景精密股份有限公司',
        2026,
        topics.length,
      ),
      referenceDocs: buildDefaultReferenceDocs('远景精密股份有限公司', 2026),
      auditLogs: [],
      processStatement: '',
      updatedAt: now,
    };
    project.processStatement = buildAutoProcessStatement(project);
    return project;
  };

export const createDefaultDraftSampleProject = (): Phase1AnalysisProject => {
  const now = dayjs().format('YYYY-MM-DD HH:mm');
  const topics = buildCandidateTopicsByMarket('hkex', 'fresh_multi_source');
  const survey = buildDefaultSurveyState(
    '星澜新能源科技有限公司',
    2026,
    topics.length,
  );
  const project: Phase1AnalysisProject = {
    id: 'p1-demo-draft-2026',
    name: '星澜新能源 2026 年度重要性议题分析（有问卷法草稿）',
    companyName: '星澜新能源科技有限公司',
    year: 2026,
    description:
      '港股上市公司，拟通过利益相关方调研问卷开展 2026 年度重要性议题识别与评估。',
    listingMarket: 'hkex',
    evaluationMode: 'questionnaire',
    nonSurveyStrategy: 'fresh_multi_source',
    scoreScale: 5,
    currentStep: 0,
    status: 'draft',
    thresholds: { ...DEFAULT_THRESHOLDS_5 },
    topics,
    survey: {
      ...survey,
      published: false,
      publishedAt: undefined,
      responses: [],
    },
    referenceDocs: buildDefaultReferenceDocs('星澜新能源科技有限公司', 2026),
    auditLogs: [],
    processStatement: '',
    updatedAt: now,
  };
  project.processStatement = buildAutoProcessStatement(project);
  return project;
};

export const createDefaultSampleProjects = (): Phase1AnalysisProject[] => [
  createDefaultPhase1SampleProject(),
  createDefaultPublishedSurveySampleProject(),
  createDefaultDraftSampleProject(),
];

export const getLocalPhase1Projects = (): Phase1AnalysisProject[] => {
  if (typeof window === 'undefined') {
    return createDefaultSampleProjects();
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const samples = createDefaultSampleProjects();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(samples));
      return samples;
    }
    const parsed = JSON.parse(raw) as Phase1AnalysisProject[];
    if (!Array.isArray(parsed) || parsed.length === 0) {
      const samples = createDefaultSampleProjects();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(samples));
      return samples;
    }
    return parsed.map(item => ({
      ...item,
      survey:
        item.survey ||
        buildDefaultSurveyState(
          item.companyName,
          item.year,
          item.topics.filter(t => t.enabled).length,
        ),
      referenceDocs:
        item.referenceDocs ||
        buildDefaultReferenceDocs(item.companyName, item.year),
    }));
  } catch {
    return createDefaultSampleProjects();
  }
};

export const getLocalPhase1ProjectById = (
  id: string,
): Phase1AnalysisProject | undefined =>
  getLocalPhase1Projects().find(item => item.id === id);

export const saveLocalPhase1Project = (
  project: Phase1AnalysisProject,
): Phase1AnalysisProject => {
  const updated: Phase1AnalysisProject = {
    ...project,
    updatedAt: dayjs().format('YYYY-MM-DD HH:mm'),
  };
  if (typeof window !== 'undefined') {
    const list = getLocalPhase1Projects();
    const index = list.findIndex(item => item.id === updated.id);
    if (index >= 0) {
      list[index] = updated;
    } else {
      list.unshift(updated);
    }
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  }
  return updated;
};

export const deleteLocalPhase1Project = (id: string): void => {
  if (typeof window === 'undefined') return;
  const list = getLocalPhase1Projects().filter(item => item.id !== id);
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
};

export const createPhase1ProjectFromModal = (params: {
  name?: string;
  companyName: string;
  year: number;
  description?: string;
  listingMarket: ListingMarketType;
  evaluationMode: EvaluationModeType;
  nonSurveyStrategy: NonSurveyInitStrategy;
  scoreScale: 5 | 10;
  preResearchId?: string;
  preResearchName?: string;
}): Phase1AnalysisProject => {
  const now = dayjs().format('YYYY-MM-DD HH:mm');
  const id = `p1-${Date.now()}`;
  const topics = buildCandidateTopicsByMarket(
    params.listingMarket,
    params.nonSurveyStrategy,
  );
  const modeText =
    params.evaluationMode === 'non_questionnaire' ? '无问卷法' : '有问卷法';
  const project: Phase1AnalysisProject = {
    id,
    name:
      params.name?.trim() ||
      `${params.companyName} ${params.year} 年度重要性议题评估（${modeText}）`,
    companyName: params.companyName,
    year: params.year,
    description: params.description,
    preResearchId: params.preResearchId,
    preResearchName: params.preResearchName,
    listingMarket: params.listingMarket,
    evaluationMode: params.evaluationMode,
    nonSurveyStrategy: params.nonSurveyStrategy,
    scoreScale: params.scoreScale,
    currentStep: 0,
    status: 'draft',
    thresholds: { ...DEFAULT_THRESHOLDS_5 },
    topics,
    survey: {
      ...buildDefaultSurveyState(
        params.companyName,
        params.year,
        topics.filter(t => t.enabled).length,
      ),
      published: false,
      publishedAt: undefined,
      responses: [],
    },
    referenceDocs: buildDefaultReferenceDocs(params.companyName, params.year),
    auditLogs: [],
    processStatement: '',
    updatedAt: now,
  };
  project.processStatement = buildAutoProcessStatement(project);
  return saveLocalPhase1Project(project);
};
