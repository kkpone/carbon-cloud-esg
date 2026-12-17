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
import {
  DEFAULT_CLEANING_RULES,
  recalculateTopicsFromSurvey,
  sortTopicsByEsgRule,
} from './surveyRecalc';
import { sortSourceTags, TOPIC_CATALOG } from './topicCatalog';

import { PEER_MATRIX_PROFILES, synthesizeMatrixFromPeers } from './peerMatrices';

const STORAGE_KEY = 'esg_importance_phase1_projects_v9';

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
  cleaningRules: { ...DEFAULT_CLEANING_RULES },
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
      invalidReason: '作答时长不足 45 秒',
      submitIp: '10.12.4.18',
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
      durationSec: 68,
      valid: false,
      invalidReason: '所有评分项完全一致',
      isStraightLine: true,
      submitIp: '10.12.4.88',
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
    id: 'doc-interview',
    name: `${year}年各部门ESG访谈纪要.docx`,
    docType: 'interview',
    uploadedAt: dayjs().subtract(1, 'day').format('YYYY-MM-DD'),
  },
];

const SCORE_PRESETS: Record<
  string,
  {
    fin: number;
    imp: number;
    prevX?: number;
    prevY?: number;
    prevZone?: string;
    extraSources?: Phase1TopicItem['sourceTags'];
    aiSuggestion?: Phase1TopicItem['aiSuggestion'];
  }
> = {
  'MAT-E-01-CLIMATE': {
    fin: 3.5,
    imp: 4.2,
    prevX: 3.5,
    prevY: 4.2,
    prevZone: '仅影响重要',
    extraSources: ['peer_high_freq', 'interview_pain'],
    aiSuggestion: {
      action: 'upgrade',
      suggestedX: 4.85,
      suggestedY: 4.72,
      reasons: [
        { source: 'peer', summary: '3家同业标杆均列 Top 3 双重重大议题' },
        { source: 'interview', summary: '出口碳关税与客户减碳要求直接影响毛利' },
      ],
      status: 'pending',
    },
  },
  'MAT-HK-A4-CLIMATE': {
    fin: 4.75,
    imp: 4.68,
    prevX: 4.2,
    prevY: 4.3,
    prevZone: '高度重要',
    extraSources: ['peer_high_freq'],
    aiSuggestion: {
      action: 'upgrade',
      suggestedX: 4.85,
      suggestedY: 4.76,
      reasons: [
        { source: 'policy', summary: '港交所新气候披露规定要求按 ISSB 四支柱披露' },
      ],
      status: 'pending',
    },
  },
  'MAT-E-02-PCF': {
    fin: 3.6,
    imp: 3.6,
    extraSources: ['interview_pain', 'sasb', 'peer_high_freq'],
    aiSuggestion: {
      action: 'add',
      suggestedX: 4.58,
      suggestedY: 4.3,
      reasons: [
        { source: 'peer', summary: '出海标杆企业均单设产品碳足迹专题' },
        { source: 'interview', summary: '主力出口型号已完成第三方碳足迹认证' },
      ],
      status: 'pending',
    },
  },
  'MAT-E-03-ENERGY': {
    fin: 4.15,
    imp: 4.25,
    prevX: 4.1,
    prevY: 4.2,
    prevZone: '双重重大',
    extraSources: ['sasb'],
    aiSuggestion: {
      action: 'keep',
      suggestedX: 4.2,
      suggestedY: 4.3,
      reasons: [{ source: 'self', summary: '屋顶光伏投运，维持双重重大区' }],
      status: 'accepted',
    },
  },
  'MAT-E-04-WATER': {
    fin: 3.12,
    imp: 4.08,
    prevX: 3.1,
    prevY: 4.05,
    prevZone: '仅影响重要',
    aiSuggestion: {
      action: 'keep',
      suggestedX: 3.12,
      suggestedY: 4.08,
      reasons: [{ source: 'self', summary: '非极度缺水区，维持仅影响重要' }],
      status: 'accepted',
    },
  },
  'MAT-E-05-POLLUTION': { fin: 3.35, imp: 4.12, prevX: 3.3, prevY: 4.08, prevZone: '仅影响重要' },
  'MAT-E-05-WASTE': { fin: 3.45, imp: 4.18, prevX: 3.4, prevY: 4.12, prevZone: '仅影响重要' },
  'MAT-E-06-BIO': {
    fin: 1.9,
    imp: 2.15,
    prevX: 1.9,
    prevY: 2.1,
    prevZone: '不具重要性',
    aiSuggestion: {
      action: 'keep',
      suggestedX: 1.9,
      suggestedY: 2.15,
      reasons: [
        { source: 'policy', summary: '法定基础议题但基地位于工业园区，落入第四象限按第七条说明原因' },
      ],
      status: 'accepted',
    },
  },
  'MAT-E-09-ENV-COMPLIANCE': { fin: 3.85, imp: 4.05, prevX: 3.8, prevY: 4.0, prevZone: '双重重大' },
  'MAT-E-08-CIRCULAR': { fin: 3.42, imp: 3.88, prevX: 3.3, prevY: 3.75, prevZone: '仅影响重要' },
  'MAT-S-01-SUPPLY': { fin: 4.62, imp: 4.5, prevX: 4.4, prevY: 4.35, prevZone: '双重重大', extraSources: ['peer_high_freq'] },
  'MAT-S-03-INNOVATION': { fin: 4.76, imp: 3.55, prevX: 4.6, prevY: 3.5, prevZone: '仅财务重要', extraSources: ['sasb'] },
  'MAT-S-04-EMPLOYEE': { fin: 4.15, imp: 4.48, prevX: 4.05, prevY: 4.4, prevZone: '双重重大' },
  'MAT-S-08-PRODUCT': { fin: 4.52, imp: 4.38, prevX: 4.45, prevY: 4.3, prevZone: '双重重大', extraSources: ['sasb'] },
  'MAT-G-03-DATA': {
    fin: 3.4,
    imp: 3.1,
    prevX: 3.3,
    prevY: 3.05,
    prevZone: '不具重要性',
    extraSources: ['interview_pain'],
    aiSuggestion: {
      action: 'upgrade',
      suggestedX: 4.12,
      suggestedY: 3.25,
      reasons: [{ source: 'interview', summary: '新签海外客户合同对工业数据保密要求显著提高' }],
      status: 'pending',
    },
  },
  'MAT-S-05-RURAL': { fin: 2.25, imp: 3.45, prevX: 2.2, prevY: 3.4, prevZone: '不具重要性' },
  'MAT-S-05-COMMUNITY': { fin: 2.6, imp: 3.92, prevX: 2.55, prevY: 3.9, prevZone: '仅影响重要' },
  'MAT-S-06-TECH-ETHICS': { fin: 2.1, imp: 2.35, prevX: 2.05, prevY: 2.3, prevZone: '不具重要性' },
  'MAT-S-07-SME': { fin: 2.75, imp: 3.35, prevX: 2.7, prevY: 3.3, prevZone: '不具重要性' },
  'MAT-G-01-GOV': { fin: 4.38, imp: 4.3, prevX: 4.3, prevY: 4.25, prevZone: '双重重大' },
  'MAT-G-02-ETHICS': { fin: 4.12, imp: 4.05, prevX: 4.08, prevY: 4.02, prevZone: '双重重大' },
  'MAT-G-04-FAIR-COMP': { fin: 3.45, imp: 3.3, prevX: 3.4, prevY: 3.28, prevZone: '不具重要性' },
  'MAT-G-05-DUE-DILIGENCE': { fin: 3.62, imp: 3.86, prevX: 3.4, prevY: 3.65, prevZone: '不具重要性' },
  'MAT-G-06-STAKEHOLDER': { fin: 3.25, imp: 3.92, prevX: 3.2, prevY: 3.88, prevZone: '仅影响重要' },
  'MAT-HK-A1-EMISSIONS': { fin: 3.55, imp: 4.22, prevX: 3.5, prevY: 4.18, prevZone: '高度关注' },
  'MAT-HK-A2-RESOURCES': { fin: 4.05, imp: 4.15, prevX: 3.95, prevY: 4.08, prevZone: '高度重要' },
  'MAT-HK-A3-ENV-NATURAL': { fin: 2.35, imp: 2.65, prevX: 2.3, prevY: 2.6, prevZone: '一般重要' },
  'MAT-HK-B1-EMPLOYMENT': { fin: 3.92, imp: 4.25, prevX: 3.85, prevY: 4.18, prevZone: '高度重要' },
  'MAT-HK-B2-OHS': { fin: 4.28, imp: 4.62, prevX: 4.2, prevY: 4.55, prevZone: '高度重要' },
  'MAT-HK-B3-TRAINING': { fin: 3.65, imp: 4.02, prevX: 3.58, prevY: 3.95, prevZone: '高度关注' },
  'MAT-HK-B4-LABOR': { fin: 3.48, imp: 4.12, prevX: 3.45, prevY: 4.08, prevZone: '高度关注' },
  'MAT-HK-B5-SUPPLY': { fin: 4.48, imp: 4.36, prevX: 4.35, prevY: 4.22, prevZone: '高度重要' },
  'MAT-HK-B6-PRODUCT': { fin: 4.55, imp: 4.42, prevX: 4.48, prevY: 4.35, prevZone: '高度重要' },
  'MAT-HK-B7-ETHICS': { fin: 4.15, imp: 4.08, prevX: 4.1, prevY: 4.05, prevZone: '高度重要' },
  'MAT-HK-B8-COMMUNITY': { fin: 2.55, imp: 3.82, prevX: 2.5, prevY: 3.78, prevZone: '高度关注' },
  'MAT-E-10-CHEM': { fin: 3.68, imp: 3.95, prevX: 3.55, prevY: 3.85, prevZone: '仅影响重要' },
  'MAT-G-06-IP': { fin: 4.22, imp: 3.48, prevX: 4.1, prevY: 3.4, prevZone: '仅财务重要' },
};

export const buildCandidateTopicsByMarket = (
  market: ListingMarketType,
  strategy: NonSurveyInitStrategy,
  industrySector = 'resource_mfg',
  hasPriorReport = true,
): Phase1TopicItem[] => {
  const statutoryTemplates = TOPIC_CATALOG.filter(
    item => item.category === 'listing_mandatory' && item.markets.includes(market),
  );

  const sectorTemplates = TOPIC_CATALOG.filter(
    item => item.category === 'industry' && item.sasbSector === industrySector,
  );

  let fallbackIndustryCodes: string[] = [
    'MAT-E-02-PCF',
    'MAT-E-10-CHEM',
    'MAT-G-06-IP',
  ];
  if (market === 'hkex') {
    fallbackIndustryCodes = [
      'MAT-E-02-PCF',
      'MAT-E-10-CHEM',
      'MAT-G-03-DATA',
      'MAT-G-06-IP',
      'MAT-G-05-RISK',
      'MAT-S-10-MINERALS',
      'MAT-E-11-PACKAGING',
    ];
  } else if (
    market === 'us_stock' ||
    market === 'eu_market' ||
    market === 'non_listed'
  ) {
    fallbackIndustryCodes = [
      'MAT-E-02-PCF',
      'MAT-E-10-CHEM',
      'MAT-E-11-PACKAGING',
      'MAT-S-10-MINERALS',
      'MAT-G-05-RISK',
      'MAT-G-06-IP',
      'MAT-SASB-TC-01',
    ];
  }

  const seenCodes = new Set(statutoryTemplates.map(t => t.code));
  const extraTemplates = [
    ...sectorTemplates,
    ...TOPIC_CATALOG.filter(item => fallbackIndustryCodes.includes(item.code)),
  ].filter(item => {
    if (seenCodes.has(item.code)) return false;
    seenCodes.add(item.code);
    return true;
  });

  const combined = [...statutoryTemplates, ...extraTemplates].slice(0, 30);

  const items: Phase1TopicItem[] = combined.map((tpl, idx) => {
    const preset = SCORE_PRESETS[tpl.code];
    const fin = preset?.fin ?? (tpl.isStatutoryBase ? 3.55 : 3.45);
    const imp = preset?.imp ?? (tpl.isStatutoryBase ? 3.65 : 3.5);
    const includePrior =
      hasPriorReport &&
      preset?.prevX !== undefined &&
      preset?.prevY !== undefined;
    const mergedSources = sortSourceTags(
      Array.from(
        new Set([
          ...(includePrior ? (['prior_report'] as const) : []),
          ...tpl.sourceTags,
          ...(preset?.extraSources || []),
        ]),
      ),
    );
    return {
      id: `mat-${tpl.code.toLowerCase()}`,
      code: tpl.code,
      orderNum: idx + 1,
      name: tpl.name,
      nameEn: tpl.nameEn,
      pillar: tpl.pillar,
      enabled: true,
      isStatutoryBase: tpl.isStatutoryBase,
      sourceTags: mergedSources,
      impactBoundary: tpl.impactBoundary,
      definition: tpl.definition,
      definitionEn: tpl.definitionEn,
      iroSummary: tpl.iroSummary,
      financialScore: fin,
      impactScore: imp,
      initialFinancialScore: fin,
      initialImpactScore: imp,
      prevYear:
        includePrior && strategy === 'history_matrix'
          ? {
              x: preset!.prevX!,
              y: preset!.prevY!,
              zoneLabel: preset!.prevZone || '上年基线',
            }
          : undefined,
      aiSuggestion: preset?.aiSuggestion
        ? {
            ...preset.aiSuggestion,
            reasons: preset.aiSuggestion.reasons.map(r => ({ ...r })),
          }
        : undefined,
    };
  });

  const sorted = sortTopicsByEsgRule(items);
  const aiSynthesized = synthesizeMatrixFromPeers(
    sorted,
    PEER_MATRIX_PROFILES,
    5,
  );
  return sorted.map((item, idx) => ({
    ...item,
    aiScore: {
      x: item.aiSuggestion?.suggestedX ?? aiSynthesized[idx].financialScore,
      y: item.aiSuggestion?.suggestedY ?? aiSynthesized[idx].impactScore,
    },
  }));
};

export const createDefaultPhase1SampleProject = (): Phase1AnalysisProject => {
  const now = dayjs().format('YYYY-MM-DD HH:mm');
  const topics = buildCandidateTopicsByMarket(
    'a_share',
    'history_matrix',
    'resource_mfg',
    true,
  );
  const project: Phase1AnalysisProject = {
    id: 'p1-demo-2026',
    name: '绿源智造 2026 年度重要性议题分析',
    companyName: '绿源智造股份有限公司',
    year: 2026,
    description:
      '关联2025年调研访谈与上年ESG报告，并行展示去年矩阵、AI建议矩阵与问卷结果矩阵。',
    preResearchId: 'pr-sample-9001',
    preResearchName: '绿源智造 2025年度 ESG 调研访谈',
    listingMarket: 'a_share',
    industrySector: 'resource_mfg',
    industrySubSector: 'industrial_machinery',
    evaluationMode: 'questionnaire',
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
  project.topics = recalculateTopicsFromSurvey(project, false);
  project.processStatement = buildAutoProcessStatement(project);
  return project;
};

export const createDefaultPublishedSurveySampleProject =
  (): Phase1AnalysisProject => {
    const now = dayjs().format('YYYY-MM-DD HH:mm');
    const topics = buildCandidateTopicsByMarket(
      'a_share',
      'history_matrix',
      'resource_mfg',
      true,
    );
    const project: Phase1AnalysisProject = {
      id: 'p1-demo-survey-pub-2026',
      name: '远景精密 2026 年度重要性议题分析',
      companyName: '远景精密股份有限公司',
      year: 2026,
      description:
        '面向内外部利益相关方发放问卷，开展2026年度双重重要性议题分析。',
      listingMarket: 'a_share',
      industrySector: 'resource_mfg',
      industrySubSector: 'electrical_equip',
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
    project.topics = recalculateTopicsFromSurvey(project, true);
    project.processStatement = buildAutoProcessStatement(project);
    return project;
  };

export const createDefaultDraftSampleProject = (): Phase1AnalysisProject => {
  const now = dayjs().format('YYYY-MM-DD HH:mm');
  const topics = buildCandidateTopicsByMarket(
    'hkex',
    'fresh_multi_source',
    'renewable',
    false,
  );
  const survey = buildDefaultSurveyState(
    '星澜新能源科技有限公司',
    2026,
    topics.length,
  );
  const project: Phase1AnalysisProject = {
    id: 'p1-demo-draft-2026',
    name: '星澜新能源 2026 年度重要性议题分析',
    companyName: '星澜新能源科技有限公司',
    year: 2026,
    description:
      '通过利益相关方调研问卷开展2026年度重要性议题识别与评估。',
    listingMarket: 'hkex',
    industrySector: 'renewable',
    industrySubSector: 'solar',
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
  industrySector?: string;
  industrySubSector?: string;
  evaluationMode?: EvaluationModeType;
  nonSurveyStrategy?: NonSurveyInitStrategy;
  scoreScale: 5 | 10;
  preResearchId?: string;
  preResearchName?: string;
  hasPriorReport?: boolean;
}): Phase1AnalysisProject => {
  const now = dayjs().format('YYYY-MM-DD HH:mm');
  const id = `p1-${Date.now()}`;
  const hasPrior = params.hasPriorReport ?? Boolean(params.preResearchId);
  const resolvedStrategy: NonSurveyInitStrategy = hasPrior
    ? 'history_matrix'
    : 'fresh_multi_source';
  const topics = buildCandidateTopicsByMarket(
    params.listingMarket,
    resolvedStrategy,
    params.industrySector || 'resource_mfg',
    hasPrior,
  );
  const project: Phase1AnalysisProject = {
    id,
    name:
      params.name?.trim() ||
      `${params.companyName} ${params.year} 年度重要性议题分析`,
    companyName: params.companyName,
    year: params.year,
    description: params.description,
    preResearchId: params.preResearchId,
    preResearchName: params.preResearchName,
    listingMarket: params.listingMarket,
    industrySector: params.industrySector || 'resource_mfg',
    industrySubSector: params.industrySubSector,
    evaluationMode: params.evaluationMode || 'questionnaire',
    nonSurveyStrategy: resolvedStrategy,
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
    referenceDocs: hasPrior
      ? buildDefaultReferenceDocs(params.companyName, params.year)
      : [],
    auditLogs: [],
    processStatement: '',
    updatedAt: now,
  };
  project.processStatement = buildAutoProcessStatement(project);
  return saveLocalPhase1Project(project);
};
