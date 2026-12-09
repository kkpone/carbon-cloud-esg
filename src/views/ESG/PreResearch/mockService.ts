import dayjs from 'dayjs';

import {
  CrawledPeerReportItem,
  DepartmentDutyItem,
  GapCompareFramework,
  GapDiagnosisItem,
  HighlightCaseItem,
  InterviewQuestionItem,
  PeerBenchmarkRow,
  PeerCompanyItem,
  PreResearchProject,
  UploadedMaterialItem,
} from './types';

const STORAGE_KEY = 'esg_pre_research_projects_v3';

export const DEFAULT_STANDARD_OPTIONS = [
  '沪深北交易所《可持续发展报告指引》',
  '港交所《ESG报告守则》',
  'GRI Standards',
  'ISSB (IFRS S1/S2)',
  '欧盟 CSRD',
];

export const DEFAULT_RATING_OPTIONS = [
  'MSCI',
  'S&P CSA',
  'EcoVadis',
  'Wind ESG',
];

export const DEFAULT_DEPARTMENTS: DepartmentDutyItem[] = [
  {
    id: 'dept-ehs',
    deptCode: 'EHS',
    deptName: 'EHS安环部',
    pillars: ['E', 'S'],
    topics: ['应对气候变化', '能源管理', '三废与循环经济', '职业健康与安全'],
    dutySummary:
      '双碳排放统计、能源与水耗台账、环保技改、危废合规处置、安全生产与工伤台账',
    contactRole: '安环总监 / 能源主管',
  },
  {
    id: 'dept-pur',
    deptCode: 'PUR',
    deptName: '采购与供应链部',
    pillars: ['S', 'E'],
    topics: ['可持续供应链', '范围三采购排放'],
    dutySummary:
      '供应商ESG准入、行为准则签署率、现场EHS稽核、绿色包装与物流降碳',
    contactRole: '供应链管理经理',
  },
  {
    id: 'dept-board',
    deptCode: 'SEC',
    deptName: '董事会办公室（证券部）',
    pillars: ['G'],
    topics: ['公司治理架构', 'ESG管治体系', '信息披露与投关'],
    dutySummary:
      '董事会及ESG专门委员会履职记录、独立性与多元化、投资者交流、三重一大决策',
    contactRole: '董秘办主任',
  },
  {
    id: 'dept-hr',
    deptCode: 'HR',
    deptName: '人力资源部',
    pillars: ['S', 'G'],
    topics: ['员工雇佣与权益', '员工培训与发展', '高管ESG薪酬挂钩'],
    dutySummary:
      '员工结构与流失率、劳动合同签订率、分层培训学时、高管KPI中ESG权重核实',
    contactRole: 'HRBP负责人',
  },
  {
    id: 'dept-rd',
    deptCode: 'RD',
    deptName: '研发中心',
    pillars: ['S', 'E'],
    topics: ['研发创新与专利', '产品碳足迹'],
    dutySummary:
      '绿色低碳工艺研发投入占比、有效专利数量、主力产品全生命周期碳足迹核算',
    contactRole: '研发管理部经理',
  },
  {
    id: 'dept-qa',
    deptCode: 'QA',
    deptName: '质量与合规部',
    pillars: ['S', 'G'],
    topics: ['产品质量与安全', '商业道德与反腐败'],
    dutySummary:
      'ISO9001认证覆盖率、产品召回与客诉闭环、反商业贿赂培训及举报人保护机制',
    contactRole: '质量法务负责人',
  },
];

export const buildRecommendedPeers = (
  project?: Pick<
    PreResearchProject,
    'companyName' | 'industry' | 'listingType'
  >,
): PeerCompanyItem[] => {
  const market =
    project?.listingType?.includes('港') ||
    project?.listingType?.includes('HKEX')
      ? '港股'
      : 'A股';
  const year = String(dayjs().year());
  return [
    {
      id: 'peer-a',
      name: '行业龙头A（A+H股）',
      tag: '行业龙头·A+H股',
      listingMarket: 'A+H股',
      ratingSummary: 'MSCI AA / CSA 68分',
      recommendReason:
        '同赛道头部龙头，A+H两地合规及国际评级（MSCI AA / CSA）表现领先，具备完整双重实质性与第三方鉴证范本',
      reportFileName: `行业龙头A_${year}年度ESG报告.pdf`,
    },
    {
      id: 'peer-b',
      name: '直接竞对B（A股）',
      tag: `直接竞对·${market}`,
      listingMarket: market === '港股' ? '港交所主板' : '上交所主板',
      ratingSummary: 'Wind AA / EcoVadis 银牌',
      recommendReason:
        '主营业务与营收体量高度贴近，同属境内主板监管口径，范围三盘查与供应链审核实践可直接对标',
      reportFileName: `直接竞对B_${year}年度ESG报告.pdf`,
    },
    {
      id: 'peer-c',
      name: '出海标杆C（科创板）',
      tag: '出海标杆·科创板',
      listingMarket: '科创板',
      ratingSummary: 'MSCI A / EcoVadis 金牌',
      recommendReason:
        '深耕欧洲出海市场，在产品碳足迹（ISO 14067）、欧盟CBAM应对及EcoVadis金牌提分方面参考价值高',
      reportFileName: `出海标杆C_${year}年度ESG报告.pdf`,
    },
    {
      id: 'peer-d',
      name: '细分领军D（深交所主板）',
      tag: '细分领军·深交所',
      listingMarket: '深交所主板',
      ratingSummary: 'Wind A / CDP B级',
      recommendReason:
        '细分制造环节核心对标样本，多基地能耗趋势披露规范，绿电直购与智能制造节能案例贴合生产型企业',
      reportFileName: `细分领军D_${year}年度ESG报告.pdf`,
    },
    {
      id: 'peer-e',
      name: '国际标杆E（港股）',
      tag: '国际标杆·港股',
      listingMarket: '港交所主板',
      ratingSummary: 'MSCI AA / EcoVadis 金牌',
      recommendReason:
        '港股国际投资者关注度高，ISSB（IFRS S1/S2）四支柱架构与高管ESG长期激励挂钩机制具有前瞻示范意义',
      reportFileName: `国际标杆E_${year}年度ESG报告.pdf`,
    },
  ];
};

export const buildCrawledPeerReports = (
  project: Pick<PreResearchProject, 'period' | 'peers'>,
  status: 'crawling' | 'done' = 'done',
): CrawledPeerReportItem[] => {
  const year = project.period || String(dayjs().year());
  const now = dayjs().format('YYYY-MM-DD HH:mm');
  const sources = [
    '上交所/港交所公告与企业官网',
    '巨潮资讯网 ESG 披露专区',
    '企业官网可持续发展专栏',
    '深交所互动易与可持续发展专栏',
    '港交所披露易 ESG 报告库',
  ];
  const pageCounts = [118, 86, 94, 102, 126];
  const languages = ['中英双语', '中英双语', '中英双语', '中文', '中英双语'];
  return project.peers.map((peer, idx) => {
    const cleanName =
      peer.name.replace(/（.*?）|\(.*?\)/g, '').trim() || peer.name;
    const reportTitle = `《${peer.name} ${year}年度ESG报告》`;
    const fileName = `${cleanName}_${year}年度ESG报告.pdf`;
    return {
      id: `crawl-${peer.id}-${year}`,
      peerId: peer.id,
      peerName: peer.name,
      reportYear: year,
      reportTitle,
      fileName,
      source: sources[idx % sources.length],
      pages: pageCounts[idx % pageCounts.length],
      language: languages[idx % languages.length],
      crawledAt: now,
      status,
    };
  });
};

export const isSelfEsgReportMaterial = (
  item: UploadedMaterialItem,
): boolean => {
  if (item.category === 'esg_report') {
    return true;
  }
  return /(esg|可持续发展|可持續發展|社会责任|社會責任|csr|sustainability)/i.test(
    item.name || '',
  );
};

export const buildCrawledSelfEsgReport = (
  project: Pick<PreResearchProject, 'companyName' | 'period' | 'listingType'>,
  status: 'crawling' | 'done' = 'done',
): UploadedMaterialItem => {
  const parsedYear = Number.parseInt(project.period || '', 10);
  const reportYear = Number.isNaN(parsedYear)
    ? String(dayjs().year() - 1)
    : String(parsedYear - 1);
  const cleanCompany =
    (project.companyName || '').replace(/（.*?）|\(.*?\)/g, '').trim() ||
    '本企业';
  const sourceChannel = project.listingType?.includes('港')
    ? '港交所披露易 / 企业官网公开ESG披露专区'
    : '巨潮资讯网 / 企业官网公开ESG披露专区';
  return {
    id: `mat-crawled-esg-${reportYear}`,
    name: `${cleanCompany}_${reportYear}年度ESG报告.pdf`,
    fileSize: '3.86 MB',
    category: 'esg_report',
    source: 'crawled',
    sourceChannel,
    status,
    uploadedAt: dayjs().format('YYYY-MM-DD'),
  };
};

export const buildGeneratedGaps = (
  project: Pick<
    PreResearchProject,
    'companyName' | 'standards' | 'ratings' | 'departments' | 'gapFrameworks'
  >,
): GapDiagnosisItem[] => {
  const hasDept = (kw: string, fallback: string) =>
    project.departments.find(d => d.deptName.includes(kw))?.deptName ||
    fallback;
  const selectedFrameworks: GapCompareFramework[] =
    project.gapFrameworks && project.gapFrameworks.length > 0
      ? project.gapFrameworks
      : ['a_share', 'ecovadis'];

  const aShareItems: GapDiagnosisItem[] = [
    {
      gap_id: 'GAP-A-01',
      esg_pillar: 'E',
      framework: 'a_share',
      topic_name: '应对气候变化',
      standard_source: '沪深北交易所《可持续发展报告指引》第22条',
      requirement_type: '强制披露',
      requirement_detail:
        '识别气候变化物理风险与转型风险，并定性或定量评估其对公司财务状况（营收/成本）的影响',
      client_status: 'partial',
      evidence_ref:
        '上年报告 P28：仅泛泛提及“关注碳达峰政策”，未列示具体风险清单及财务传导',
      gap_description:
        '缺少物理风险（极端天气停产）与转型风险（欧盟CBAM碳关税）的分类识别矩阵及财务传导分析',
      priority: 'P0',
      action_suggestion:
        '访谈战略/外贸与EHS部，补充《气候风险与机遇矩阵表》，针对欧洲出口产品定性评估CBAM成本影响',
      owner_dept: `${hasDept('EHS', 'EHS安环部')}、${hasDept(
        '研发',
        '战略与外贸部',
      )}`,
      selectedForInterview: true,
    },
    {
      gap_id: 'GAP-A-02',
      esg_pillar: 'E',
      framework: 'a_share',
      topic_name: '温室气体排放与核算口径',
      standard_source: '沪深北交易所《可持续发展报告指引》第25条',
      requirement_type: '强制披露',
      requirement_detail:
        '披露范围一、范围二温室气体排放总量、核算方法与排放因子来源，并说明有条件披露范围三进展',
      client_status: 'partial',
      evidence_ref:
        '上年报告 P31：披露了范围一/二排放总量，但未写明组织边界、核算标准与排放因子版本',
      gap_description:
        '缺少合并口径边界、核算标准与国家电网排放因子版本说明，未披露单位产值碳排放强度',
      priority: 'P0',
      action_suggestion:
        '本年补充温室气体核算边界与因子来源表，并新增万元营收/单位产值碳排放强度同比趋势',
      owner_dept: hasDept('EHS', 'EHS安环部'),
      selectedForInterview: true,
    },
    {
      gap_id: 'GAP-A-03',
      esg_pillar: 'S',
      framework: 'a_share',
      topic_name: '创新驱动与供应链安全',
      standard_source: '沪深北交易所《可持续发展报告指引》第42/47条',
      requirement_type: '强制披露',
      requirement_detail:
        '披露科技伦理、绿色低碳研发投入与核心专利成果，以及供应链稳定性与责任管理机制',
      client_status: 'missing',
      evidence_ref:
        '上年报告未单列绿色研发投入占比；年报已披露研发总投入与发明专利数',
      gap_description:
        '未将年报研发数据转化为A股指引要求的绿色低碳创新与供应链韧性披露项',
      priority: 'P1',
      action_suggestion:
        '结合年报研发总额，访谈研发中心拆分绿色工艺投入占比与典型低碳产品项目',
      owner_dept: `${hasDept('研发', '研发中心')}、${hasDept(
        '采购',
        '采购与供应链部',
      )}`,
      selectedForInterview: true,
    },
    {
      gap_id: 'GAP-A-04',
      esg_pillar: 'G',
      framework: 'a_share',
      topic_name: '双重实质性与ESG管治',
      standard_source: '沪深北交易所《可持续发展报告指引》第5/12条',
      requirement_type: '强制披露',
      requirement_detail:
        '按“财务重要性+影响重要性”开展双重实质性评估，并披露董事会监督ESG议题的频次与履职记录',
      client_status: 'partial',
      evidence_ref:
        '上年报告 P14-P16：仅披露单维度重要性矩阵和三级架构图，未写明董事会审议ESG议题次数',
      gap_description:
        '缺少财务重要性评估方法说明及本年度董事会/专门委员会实际审议ESG议案的会议记录摘要',
      priority: 'P0',
      action_suggestion:
        '向董办收集本年董事会审议ESG/双碳议案次数，并升级双重实质性评估流程说明',
      owner_dept: hasDept('董事', '董事会办公室（证券部）'),
      selectedForInterview: true,
    },
  ];

  const hkexItems: GapDiagnosisItem[] = [
    {
      gap_id: 'GAP-HK-01',
      esg_pillar: 'E',
      framework: 'hkex',
      topic_name: '新气候规定：情景分析与转型计划',
      standard_source:
        '香港联交所《环境、社会及管治报告守则》D部分（新气候规定）',
      requirement_type: '强制披露',
      requirement_detail:
        '对齐IFRS S2开展气候情景分析，披露过渡计划、减排目标路径及气候相关资本开支安排',
      client_status: 'missing',
      evidence_ref:
        '上年报告未开展气候情景分析，也未披露气候转型计划与资本投入',
      gap_description:
        '港交所新气候规定要求强制披露范围一/二及按“不遵守就解释”披露情景分析与范围三，目前整块缺失',
      priority: 'P0',
      action_suggestion:
        '基于1.5℃/2℃情景定性评估物理与转型风险，补充近中期减碳路线图及节能技改资本开支',
      owner_dept: `${hasDept('EHS', 'EHS安环部')}、${hasDept(
        '董事',
        '董事会办公室（证券部）',
      )}`,
      selectedForInterview: true,
    },
    {
      gap_id: 'GAP-HK-02',
      esg_pillar: 'E',
      framework: 'hkex',
      topic_name: '范围三排放与气候KPI目标',
      standard_source: '香港联交所《环境、社会及管治报告守则》A1/D部分',
      requirement_type: '不遵守就解释',
      requirement_detail:
        '披露范围三温室气体排放及核算类别、减排目标基准年，以及能源/水耗/废弃物密度与减量步骤',
      client_status: 'partial',
      evidence_ref:
        '上年报告 P31-P37：已披露取水与危废台账，但缺少范围三排放与定量减排目标步骤',
      gap_description:
        '未披露范围三核心类别（类别1外购原料、类别4运输）及排放/用水/废弃物量化目标达成步骤',
      priority: 'P0',
      action_suggestion:
        '启动范围三关键类别盘查，补齐环境四类KPI的基准年、目标值与年度达成进展说明',
      owner_dept: `${hasDept('EHS', 'EHS安环部')}、${hasDept(
        '采购',
        '采购与供应链部',
      )}`,
      selectedForInterview: true,
    },
    {
      gap_id: 'GAP-HK-03',
      esg_pillar: 'S',
      framework: 'hkex',
      topic_name: '雇佣多元化、流失率与培训颗粒度',
      standard_source: '香港联交所《环境、社会及管治报告守则》B1/B2/B3',
      requirement_type: '不遵守就解释',
      requirement_detail:
        '按性别、雇佣类型、年龄组别及地区披露员工总数、流失比率、受训百分比及人均培训时数，以及过去三年因工亡故人数',
      client_status: 'partial',
      evidence_ref:
        '上年报告 P46：披露了总员工数与培训总场次，未按性别/职级/年龄拆分流失率与人均学时',
      gap_description:
        '港交所社会KPI对交叉维度颗粒度要求严格，缺失分层流失率、受训比例及近三年因工伤亡与损失工作日数据',
      priority: 'P1',
      action_suggestion:
        '向HR与EHS按港交所口径采集多维员工结构、流失率、人均培训小时及三年工伤台账',
      owner_dept: `${hasDept('人力', '人力资源部')}、${hasDept(
        'EHS',
        'EHS安环部',
      )}`,
      selectedForInterview: true,
    },
    {
      gap_id: 'GAP-HK-04',
      esg_pillar: 'G',
      framework: 'hkex',
      topic_name: '董事会声明与反贪污培训',
      standard_source: '香港联交所《环境、社会及管治报告守则》强制披露 / B7',
      requirement_type: '强制披露',
      requirement_detail:
        '单独披露董事会ESG管治声明（含目标检讨机制），并披露向董事及员工提供的反贪污培训及举报机制',
      client_status: 'partial',
      evidence_ref:
        '上年报告 P60：提及举报邮箱，但缺少董事会ESG声明专节及董事反贪污培训记录',
      gap_description:
        '缺少港交所要求的董事会声明三要素，以及董事与员工分类统计的反贪污培训覆盖率',
      priority: 'P0',
      action_suggestion:
        '向董办与合规部核实董事会ESG声明内容、董事反腐培训学时及举报保护闭环流程',
      owner_dept: `${hasDept('董事', '董事会办公室（证券部）')}、${hasDept(
        '质量',
        '质量与合规部',
      )}`,
      selectedForInterview: true,
    },
  ];

  const evItems: GapDiagnosisItem[] = [
    {
      gap_id: 'GAP-EV-01',
      esg_pillar: 'E',
      framework: 'ecovadis',
      topic_name: 'EcoVadis 环境：能源/碳目标与ISO 14001证据链',
      standard_source: 'EcoVadis 企业社会责任评级 · 环境主题（权重30%）',
      requirement_type: '评级高权重',
      requirement_detail:
        '提供覆盖所有主要基地的ISO 14001有效证书、带基准年与目标年的定量减排/绿电目标及近3年能耗碳排数据',
      client_status: 'partial',
      evidence_ref:
        '上年报告 P31-P35：有单年能耗与危废数据，但未附ISO 14001覆盖率、绿电占比与定量目标文件',
      gap_description:
        'EcoVadis 严格按“政策-行动-结果”三层给分，缺少带签批日期的环保政策、量化KPI目标及三年趋势佐证文件',
      priority: 'P0',
      action_suggestion:
        '整理近3年范围一/二及绿电台账、ISO 14001证书清单，并补齐正式签发的能源与双碳目标政策',
      owner_dept: hasDept('EHS', 'EHS安环部'),
      selectedForInterview: true,
    },
    {
      gap_id: 'GAP-EV-02',
      esg_pillar: 'S',
      framework: 'ecovadis',
      topic_name: 'EcoVadis 劳工与人权：职业安全与反歧视申诉',
      standard_source: 'EcoVadis 企业社会责任评级 · 劳工与人权主题（权重30%）',
      requirement_type: '评级高权重',
      requirement_detail:
        '提供ISO 45001认证、可记录工伤率（TRIR/LTIR）、反歧视/反骚扰政策、社会对话机制及全员培训覆盖率佐证',
      client_status: 'partial',
      evidence_ref:
        '上年报告 P46：提及零亡人目标与员工活动，未披露工伤率、ISO 45001覆盖率与反歧视专项制度',
      gap_description:
        '缺少劳工权益政策正式文本及近3年工伤频率/严重度、女性管理者占比等结果类得分证据',
      priority: 'P1',
      action_suggestion:
        '向HR与EHS收集《员工权益与反歧视政策》、ISO 45001证书及近3年工伤率与培训覆盖率统计表',
      owner_dept: `${hasDept('人力', '人力资源部')}、${hasDept(
        'EHS',
        'EHS安环部',
      )}`,
      selectedForInterview: true,
    },
    {
      gap_id: 'GAP-EV-03',
      esg_pillar: 'G',
      framework: 'ecovadis',
      topic_name: 'EcoVadis 商业道德：反腐败培训与信息安全',
      standard_source: 'EcoVadis 企业社会责任评级 · 商业道德主题（权重20%）',
      requirement_type: '评级高权重',
      requirement_detail:
        '提供反腐败/反贿赂专项政策、高风险岗位培训覆盖率、匿名举报人保护流程及ISO 27001信息安全佐证',
      client_status: 'partial',
      evidence_ref:
        '上年报告 P60：仅列出举报邮箱，未提供反腐败风险评估、培训完成率及信息安全认证信息',
      gap_description:
        '缺少商业道德专题培训签到/完成率报告及举报人不报复保护制度文件，直接影响商业道德得分',
      priority: 'P1',
      action_suggestion:
        '向质量与合规部获取反商业贿赂培训台账、风险评估报告及信息安全管理认证材料',
      owner_dept: hasDept('质量', '质量与合规部'),
      selectedForInterview: true,
    },
    {
      gap_id: 'GAP-EV-04',
      esg_pillar: 'S',
      framework: 'ecovadis',
      topic_name: 'EcoVadis 可持续采购：供应商准则与现场稽核',
      standard_source: 'EcoVadis 企业社会责任评级 · 可持续采购主题（权重20%）',
      requirement_type: '评级高权重',
      requirement_detail:
        '提供《供应商行为准则》签署覆盖率、采购人员可持续采购培训、供应商ESG风险评估及现场审核整改率',
      client_status: 'missing',
      evidence_ref:
        '上年报告 P54：仅介绍质量与交期考核，未提及供应商行为准则及ESG现场审核',
      gap_description:
        '可持续采购占 EcoVadis 总分20%，缺少供应商CSR条款签署率与现场审计记录是冲刺银牌/金牌的最大短板',
      priority: 'P0',
      action_suggestion:
        '核实采购合同环保/劳工/廉洁条款覆盖率，制定《供应商行为准则》并整理年度现场审核与整改台账',
      owner_dept: hasDept('采购', '采购与供应链部'),
      selectedForInterview: true,
    },
  ];

  const frameworkMap: Record<GapCompareFramework, GapDiagnosisItem[]> = {
    a_share: aShareItems,
    hkex: hkexItems,
    ecovadis: evItems,
  };

  return selectedFrameworks.flatMap(fw => frameworkMap[fw] || []);
};

export const buildGeneratedBenchmarks = (
  project: Pick<PreResearchProject, 'companyName' | 'peers'>,
): {
  benchmarkRows: PeerBenchmarkRow[];
  highlightCases: HighlightCaseItem[];
} => {
  const peers =
    project.peers.length > 0 ? project.peers : buildRecommendedPeers();
  const val = (idx: number, vals: string[]) =>
    vals[idx] ?? vals[vals.length - 1];
  const mapPeers = (vals: string[]) =>
    peers.reduce<Record<string, string>>((acc, p, idx) => {
      acc[p.id] = val(idx, vals);
      return acc;
    }, {});

  const benchmarkRows: PeerBenchmarkRow[] = [
    {
      id: 'bm-1',
      dimensionGroup: '一、基本信息与鉴证',
      metricName: '报告基础概况',
      selfValue: `《${project.companyName}2024年度ESG报告》；62页；仅中文版（P1-P62）`,
      peerValues: mapPeers([
        '《2025年度可持续发展报告》；118页；中英双语（P1-P118）',
        '《2025年度ESG报告》；86页；中英双语（P1-P86）',
        '《2025年度ESG及气候报告》；94页；中英双语（P1-P94）',
        '《2025年度可持续发展报告》；102页；中文版（P1-P102）',
        '《2025年度ESG报告》；126页；中英双语（P1-P126）',
      ]),
      isPeerBlindSpot: peers.length >= 3,
      aiDiagnosis:
        '【重点提升】多数对标企业已发布中英双语版且篇幅达86-126页，建议本年同步输出英文版回应出海客户与评级机构审核',
    },
    {
      id: 'bm-2',
      dimensionGroup: '一、基本信息与鉴证',
      metricName: '遵循披露标准组合',
      selfValue: 'GRI Standards（P3）',
      peerValues: mapPeers([
        '上交所指引 + 港交所守则 + ISSB (S1/S2) + GRI（P4）',
        '上交所指引 + GRI Standards + TCFD（P3）',
        '上交所指引 + GRI + ISSB + 欧盟CSRD参考（P4）',
        '深交所指引 + GRI Standards + TCFD（P3）',
        '港交所守则 + ISSB (S1/S2) + GRI + SASB（P5）',
      ]),
      isPeerBlindSpot: false,
      aiDiagnosis:
        '建议本年补齐《沪深北交易所可持续发展报告指引》与ISSB(IFRS S1/S2)对标索引，形成多准则披露组合',
    },
    {
      id: 'bm-3',
      dimensionGroup: '一、基本信息与鉴证',
      metricName: '第三方独立鉴证情况',
      selfValue: '否；无第三方独立鉴证（上年报告未提及）',
      peerValues: mapPeers([
        '是；毕马威（KPMG）有限鉴证，覆盖18项核心KPI（P114）',
        '是；SGS ISO 14064温室气体核查声明，覆盖范围一/二（P82）',
        '是；TÜV莱茵独立有限鉴证，覆盖12项环境与安全指标（P90）',
        '是；必维（BV）ISO 14064碳核查声明，覆盖主要制造基地（P98）',
        '是；普华永道（PwC）有限鉴证，覆盖22项环境与社会KPI（P120）',
      ]),
      isPeerBlindSpot: peers.length >= 3,
      aiDiagnosis:
        '【重点提升】对标企业普遍已引入第三方独立鉴证或碳核查声明，建议本年优先落地温室气体排放第三方核查',
    },
    {
      id: 'bm-4',
      dimensionGroup: '一、基本信息与鉴证',
      metricName: '主流ESG评级表现',
      selfValue: 'Wind ESG BBB；暂未披露MSCI/EcoVadis/CDP得分（P6）',
      peerValues: mapPeers([
        'MSCI AA / 标普CSA 68分 / CDP气候变化B级（P8）',
        'Wind AA / EcoVadis 银牌（66分）（P7）',
        'MSCI A / EcoVadis 金牌（74分）/ CDP B级（P9）',
        'Wind A / CDP 气候变化 B-级（P6）',
        'MSCI AA / EcoVadis 金牌（76分）/ 标普CSA 71分（P8）',
      ]),
      isPeerBlindSpot: peers.length >= 3,
      aiDiagnosis:
        '【重点提升】标杆均在报告开篇集中展示国际主流评级得分，建议本年补齐EcoVadis与Wind ESG提分项并在首页露出',
    },
    {
      id: 'bm-5',
      dimensionGroup: '二、实质性议题与目录架构',
      metricName: '报告一级目录架构',
      selfValue: '按传统E-S-G三章平铺：环境管理/员工与社会/公司治理（P2）',
      peerValues: mapPeers([
        '按“战略专题+G-E-S”编排：可持续发展管治/双碳零碳专题/绿色制造/责任供应链/以人为本（P2）',
        '按“G-E-S+特色专题”编排：稳健治理/绿色低碳/创新赋能/伙伴共赢（P2）',
        '按“ISSB四支柱+业务主题”编排：ESG管治/应对气候变化/可持续产品/负责任运营（P2）',
        '按“管治+绿色智造+员工与伙伴”编排：合规治理/双碳行动/产品创新/供应链协同（P2）',
        '按“气候专题+ISSB框架”编排：ESG管治/净零转型/循环制造/责任价值链（P2）',
      ]),
      isPeerBlindSpot: false,
      aiDiagnosis:
        '建议优化为“管治前置（G）+年度特色专题+E/S核心章节”结构，突出业务战略融合度',
    },
    {
      id: 'bm-6',
      dimensionGroup: '二、实质性议题与目录架构',
      metricName: '双重实质性核心议题Top5',
      selfValue: '单维度重要性矩阵；Top5未区分财务与影响维度（P16）',
      peerValues: mapPeers([
        '双重实质性（财务+影响）：应对气候变化、产品碳足迹、可持续供应链、职业健康安全、商业道德（P18）',
        '双重实质性（财务+影响）：能源与碳排放、绿色研发、质量安全、员工发展、合规治理（P15）',
        '双重实质性（财务+影响）：气候风险与CBAM、循环经济、供应链ESG、数据安全、ESG管治（P17）',
        '双重实质性（财务+影响）：碳排放管理、产品安全、供应链韧性、人才发展、商业道德（P16）',
        '双重实质性（财务+影响）：气候转型、价值链减碳、循环包装、职业安全、数据治理（P19）',
      ]),
      isPeerBlindSpot: peers.length >= 3,
      aiDiagnosis:
        '【重点提升】对标企业均已升级“财务+影响”双重实质性评估，建议本年重做双重实质性调研并明确Top5核心议题',
    },
    {
      id: 'bm-7',
      dimensionGroup: '二、实质性议题与目录架构',
      metricName: '利益相关方沟通机制',
      selfValue: '列示5类利益相关方，仅定性列出沟通渠道（P15）',
      peerValues: mapPeers([
        '8类相关方（股东/客户/员工/供应商/政府/社区/机构/NGO），附年度沟通频次与闭环回应表（P16）',
        '6类相关方，附1,200份问卷调研回收率及重点关切回应矩阵（P14）',
        '7类相关方，单列欧洲大客户ESG尽调沟通机制与回应进展（P15）',
        '6类相关方，列示股东大会、客户审核及供应商大会沟通次数与议题清单（P14）',
        '8类相关方，附年度全球投资者与OEM客户ESG沟通闭环表（P17）',
      ]),
      isPeerBlindSpot: false,
      aiDiagnosis:
        '建议补充客户、供应商及投资者的定量沟通频次与年度核心诉求回应结果',
    },
    {
      id: 'bm-8',
      dimensionGroup: '三、双碳目标与核心KPI颗粒度',
      metricName: '双碳与绿电中长期目标',
      selfValue: '仅定性倡导节能减排，无定量碳目标及绿电目标（P28）',
      peerValues: mapPeers([
        '2030年核心运营碳中和、2050年价值链净零；已提交SBTi承诺；2030年RE100绿电100%（P32）',
        '2030年单位产值碳排放较2023年下降35%；2028年绿电占比超50%（P26）',
        '2035年运营碳中和；2030年范围一/二排放较2022年降42%（P30）',
        '2030年碳排放强度较基准年下降30%；2027年核心工厂光伏全覆盖（P28）',
        '2030年运营净零、2045年价值链净零；已通过SBTi近期目标验证（P34）',
      ]),
      isPeerBlindSpot: peers.length >= 3,
      aiDiagnosis:
        '【重点提升】对标企业均已设立带基准年与时间节点的量化双碳及绿电目标，访谈EHS与战略部需摸底阶段目标规划',
    },
    {
      id: 'bm-9',
      dimensionGroup: '三、双碳目标与核心KPI颗粒度',
      metricName: '范围一/二排放及核算口径',
      selfValue: '披露范围一/二总量，未披露排放强度及因子版本来源（P31）',
      peerValues: mapPeers([
        '披露范围一/二总量及万元营收排放强度；遵循GHG Protocol，注明国家生态环境部2024电网因子（P35）',
        '披露范围一/二排放总量及单位产值强度；按ISO 14064-1核算并列示合并边界（P29）',
        '披露基于市场与基于位置双口径范围二排放及完整排放因子表（P33）',
        '披露范围一/二总量、强度及分基地明细；遵循ISO 14064-1核算标准（P31）',
        '披露范围一/二双口径数据、减排归因分析及年度因子清单（P38）',
      ]),
      isPeerBlindSpot: false,
      aiDiagnosis:
        '建议本年补充温室气体排放强度指标、组织合并边界、核算标准及电网排放因子来源版本说明',
    },
    {
      id: 'bm-10',
      dimensionGroup: '三、双碳目标与核心KPI颗粒度',
      metricName: '范围三排放披露深度',
      selfValue: '否；未披露范围三排放（上年报告未提及）',
      peerValues: mapPeers([
        '是；覆盖8个范围三类别（含类别1外购商品、类别4运输等），披露分类核算数值（P37）',
        '是；覆盖3个核心类别（外购原料、上游运输、商务差旅）及占比（P31）',
        '是；覆盖5个类别并披露上游供应链减碳占比（P35）',
        '是；覆盖4个核心类别（原料采购、上游物流、废弃物、员工通勤）（P33）',
        '是；覆盖10个范围三类别并披露上游供应商实测数据占比（P41）',
      ]),
      isPeerBlindSpot: peers.length >= 3,
      aiDiagnosis:
        '【重点提升】对标企业均已披露3-10个范围三类别，建议本年至少启动类别1（外购原料）与类别4（上游运输）盘查',
    },
    {
      id: 'bm-11',
      dimensionGroup: '三、双碳目标与核心KPI颗粒度',
      metricName: '可再生能源与产品碳足迹',
      selfValue: '未披露绿电占比，暂未披露产品碳足迹认证数量（P32）',
      peerValues: mapPeers([
        '屋顶光伏+绿证合计绿电占比62%；12款主力产品获ISO 14067碳足迹认证（P40）',
        '绿电使用量3,420万kWh（占比38%）；4款核心装备完成碳足迹核算（P34）',
        '绿电占比45%；6款出口欧洲主力产品完成碳足迹核查与数字护照（P38）',
        '自建光伏+绿电直购占比31%；3款主打型号完成ISO 14067核查（P36）',
        '全球基地绿电占比71%；15款核心产品披露全生命周期碳足迹报告（P44）',
      ]),
      isPeerBlindSpot: peers.length >= 3,
      aiDiagnosis:
        '【重点提升】标杆绿电占比普遍达31%-71%且均有产品碳足迹认证，访谈需摸排光伏发电量、绿证及主力产品LCA进展',
    },
    {
      id: 'bm-12',
      dimensionGroup: '三、双碳目标与核心KPI颗粒度',
      metricName: '环境KPI历史趋势颗粒度',
      selfValue: '仅披露单年度综合能耗与用水总量，缺近3年同比趋势（P34）',
      peerValues: mapPeers([
        '能源、水资源、危废/一般固废及废水排放均连续披露近3年对比数据及同比变动（P106）',
        '关键环境KPI提供近3年趋势表与单位营收强度变化曲线（P78）',
        '能源、水耗、三废回用率连续3年披露并附下降原因说明（P84）',
        '能耗、取水量及危废指标连续披露2023-2025三年趋势对比表（P92）',
        '全量环境KPI披露近4年历史趋势及强度下降归因（P112）',
      ]),
      isPeerBlindSpot: peers.length >= 3,
      aiDiagnosis:
        '【重点提升】对标企业均已做到环境KPI近3年连续对比，建议本年补齐2023-2025三年历史台账并在附录呈现',
    },
    {
      id: 'bm-13',
      dimensionGroup: '四、社会与供应链亮点',
      metricName: '员工权益与人才发展指标',
      selfValue:
        '披露员工总数与人均培训时长；缺女性管理者占比、流失率及ISO 45001覆盖率（P44）',
      peerValues: mapPeers([
        '员工1.8万人；女性管理者24%；人均培训42h；流失率6.2%；100%基地通过ISO 45001并披露TRIR（P58）',
        '员工6,400人；女性管理者21%；人均培训36h；流失率7.5%；95%基地获ISO 45001认证（P52）',
        '员工4,900人；女性管理者26%；人均培训48h；流失率5.8%；100%基地认证+零重大工伤（P56）',
        '员工5,200人；女性管理者20%；人均培训34h；流失率8.1%；92%基地通过ISO 45001（P54）',
        '员工2.1万人；女性管理者28%；人均培训51h；流失率5.4%；100%基地认证并披露TRIR/LTIR（P62）',
      ]),
      isPeerBlindSpot: false,
      aiDiagnosis:
        '建议向HR与EHS补齐女性管理者占比、员工主动流失率、损工时工伤率及ISO 45001基地覆盖率等定量指标',
    },
    {
      id: 'bm-14',
      dimensionGroup: '四、社会与供应链亮点',
      metricName: '可持续供应链与ESG审核',
      selfValue:
        '仅披露供应商质量与交期考核，未披露行为准则签署率及ESG审核（P54）',
      peerValues: mapPeers([
        '100%核心供应商签署《供应商行为准则》，年度ESG现场审核120家，推行绿色低碳采购（P68）',
        '85%主要供应商签署环保与廉洁协议，完成68家高风险供应商评估与辅导（P61）',
        '92%一级供应商完成ESG风险自评，核心部件推行可循环周转箱替代一次性木箱（P64）',
        '88%核心供应商签署廉洁与环保承诺书，年度开展45家现场稽核（P63）',
        '100%一级供应商签署行为准则并纳入碳数据报送考核，年度审核160家（P73）',
      ]),
      isPeerBlindSpot: peers.length >= 3,
      aiDiagnosis:
        '【重点提升】供应链ESG准入与审核已是行业标配，访谈采购部需核实合同环保/廉洁条款签署率与绿色包装举措',
    },
    {
      id: 'bm-15',
      dimensionGroup: '四、社会与供应链亮点',
      metricName: '产品质量、研发与隐私安全',
      selfValue:
        '披露研发投入3.2亿元及发明专利146项；未披露ISO 27001覆盖率与客户满意度（P49）',
      peerValues: mapPeers([
        '绿色研发投入占比38%/专利620项；ISO 9001/27001 100%覆盖；客户满意度97.6%；0重大数据安全事件（P74）',
        '研发投入占比6.8%/专利290项；ISO 9001 100%覆盖、核心系统获ISO 27001；客户满意度96.2%；0泄露事件（P66）',
        '低碳工艺专利185项；ISO 9001/27001全覆盖；客户满意度98.1%；通过TISAX信息安全评估（P70）',
        '研发投入占比7.2%/有效专利310项；通过ISO 9001/27001认证；客户满意度95.8%（P68）',
        '绿色技术研发占比42%/专利780项；ISO 9001/27001全覆盖；客户满意度98.4%；0泄露事件（P79）',
      ]),
      isPeerBlindSpot: peers.length >= 3,
      aiDiagnosis:
        '【重点提升】对标企业均明确披露ISO 27001认证、客户满意度及零重大数据安全事件，建议向质量与IT部门补齐',
    },
    {
      id: 'bm-16',
      dimensionGroup: '五、治理与特色专题',
      metricName: '董事会结构与ESG管治履职',
      selfValue:
        '披露三级ESG架构图；未披露女性董事占比及年度董事会审议ESG议题次数（P14）',
      peerValues: mapPeers([
        '独立董事占比36%/女性董事占比22%；董事会下设战略与ESG委员会，全年审议ESG议题4次（P12）',
        '独立董事占比33%/女性董事占比18%；董事会ESG委员会全年召开3次专项会议（P11）',
        '独立董事占比43%/女性董事占比29%；董事会全年听取气候与ESG汇报4次（P12）',
        '独立董事占比33%/女性董事占比20%；战略委员会全年审议ESG与双碳议案2次（P11）',
        '独立董事占比44%/女性董事占比33%；董事会ESG委员会全年召开5次会议（P13）',
      ]),
      isPeerBlindSpot: peers.length >= 3,
      aiDiagnosis:
        '【重点提升】需向董办核实独立董事与女性董事占比及本年度董事会/专门委员会审议ESG议案的实际次数与议题',
    },
    {
      id: 'bm-17',
      dimensionGroup: '五、治理与特色专题',
      metricName: '高管薪酬与ESG绩效挂钩',
      selfValue: '未提及高管及厂长ESG考核挂钩机制（上年报告未提及）',
      peerValues: mapPeers([
        '高管年度绩效10%明确与安全生产、节能减碳目标挂钩（P14）',
        '高管与工厂厂长考核实行安全环保事故一票否决制（P13）',
        '高管年终奖金挂钩碳排放强度及ESG评级达成情况（P14）',
        '制造基地负责人年度KPI包含单位能耗下降与安全零事故指标（P13）',
        '高管长期激励15%挂钩减碳路径达成与MSCI评级表现（P15）',
      ]),
      isPeerBlindSpot: peers.length >= 3,
      aiDiagnosis:
        '【重点提升】对标企业均披露高管ESG绩效挂钩权重或一票否决制，访谈HR与董办需重点核实考核办法',
    },
    {
      id: 'bm-18',
      dimensionGroup: '五、治理与特色专题',
      metricName: '年度深度特色专题与亮点案例',
      selfValue: '无独立年度特色专题章节（P2）',
      peerValues: mapPeers([
        '《零碳工厂与电池全生命周期回收》《数字化质量零缺陷》（P22-P27）',
        '《绿色智造与光伏储能微电网实践》（P20-P23）',
        '《应对欧盟碳关税：产品碳足迹透明化行动》（P21-P25）',
        '《智能制造赋能节能降耗专项实践》（P19-P22）',
        '《全球价值链净零协作与循环经济蓝图》（P24-P30）',
      ]),
      isPeerBlindSpot: peers.length >= 3,
      aiDiagnosis:
        '【重点提升】对标企业均设置高传播度年度特色专题，建议结合出海及绿色制造实践新增1—2个年度专题专栏',
    },
  ];

  const highlightCases: HighlightCaseItem[] = [
    {
      id: 'case-1',
      peerName: peers[0]?.name || '行业龙头A',
      title: '零碳工厂创建与电池/废料循环回收专题',
      esgPillar: 'E',
      summary:
        '通过屋顶光伏、余热回收和余料闭环再生，单工厂范围一/二排放下降42%，附带完整减排成本收益表。',
      adoptedForReport: true,
    },
    {
      id: 'case-2',
      peerName: peers[2]?.name || '出海标杆C',
      title: '应对欧盟碳关税（CBAM）：产品碳足迹透明化行动',
      esgPillar: 'E',
      summary:
        '选取6款出口主力产品完成ISO 14067碳足迹核算并生成数字护照，直接回应欧洲大客户招标审查。',
      adoptedForReport: true,
    },
    {
      id: 'case-3',
      peerName: peers[1]?.name || '直接竞对B',
      title: '一级供应商绿色包装循环箱与ESG分级稽核',
      esgPillar: 'S',
      summary:
        '推行可循环周转箱替代一次性木箱，同时对高风险供应商实施红黄绿牌现场审核与限期整改。',
      adoptedForReport: false,
    },
    {
      id: 'case-4',
      peerName: peers[0]?.name || '行业龙头A',
      title: '董事会ESG监督实录与高管双碳考核机制',
      esgPillar: 'G',
      summary:
        '公开全年4次董事会ESG专门委员会审议议题清单，并说明高管年终绩效10%与安全环保指标挂钩细节。',
      adoptedForReport: true,
    },
  ];

  return { benchmarkRows, highlightCases };
};

export const buildDefaultInterviewPrompt = (
  project: Pick<
    PreResearchProject,
    | 'companyName'
    | 'period'
    | 'industry'
    | 'listingType'
    | 'departments'
    | 'gapItems'
    | 'benchmarkRows'
    | 'selfMaterials'
  >,
): string => {
  const deptNames =
    project.departments.map(d => d.deptName).join('、') || '各核心业务部门';
  const gapCount = project.gapItems.filter(
    g => g.client_status === 'missing' || g.client_status === 'partial',
  ).length;
  const blindSpotCount = project.benchmarkRows.filter(
    r => r.isPeerBlindSpot,
  ).length;
  const selfNames =
    project.selfMaterials.map(m => m.name).join('、') || '待补充';
  return [
    `【角色设定】你是一位资深 ESG 咨询项目经理，负责为「${
      project.companyName
    }」（${project.listingType || '目标企业'}，${
      project.period || '2025'
    }年度）编制可直接用于现场沟通的分部门 ESG 访谈提纲。`,
    `【受访范围】本次需覆盖受访部门：${deptNames}。`,
    `【输入依据】`,
    `1. 合规与评级差距诊断：重点优先覆盖当前识别的 ${gapCount} 项缺失/部分符合条款（P0/P1 优先），回链真实差距编号；`,
    `2. 同业对标重点提升项：结合当前 ${blindSpotCount} 项同业重点提升维度，按部门职责分配追赶标杆问题；`,
    `3. 企业自身资料（免问已知信息）：已参考「${selfNames}」，跳过已明确披露的基础事实，聚焦本年度新增进展、口径边界与缺口核实。`,
    `【生成要求】`,
    `1. 每个受访部门生成 5-10 个高质量、口语化、可直接提问的访谈问题（按优先级 P0 → P1 → P2 排序）；`,
    `2. 每条问题须明确所属议题、提问依据、访谈主问题及对应的预期索要底稿资料（一行一个资料名称）；`,
    `3. 跨部门不重复索要同一份台账或底稿，问题须紧扣该部门 ESG 职责。`,
  ].join('\n');
};

export const buildGeneratedInterviews = (
  project: Pick<
    PreResearchProject,
    | 'companyName'
    | 'period'
    | 'departments'
    | 'gapItems'
    | 'annualReportClues'
    | 'websiteHighlights'
  >,
): InterviewQuestionItem[] => {
  const depts =
    project.departments.length > 0 ? project.departments : DEFAULT_DEPARTMENTS;
  const cluesText =
    project.annualReportClues || '年报已披露研发总投入与主要生产基地布局';
  const webText = project.websiteHighlights || '官网新闻提及推进智能化节能改造';
  const period = project.period || '2025';
  const questions: InterviewQuestionItem[] = [];

  depts.forEach(dept => {
    const code = (dept.deptCode || 'DEPT').toUpperCase();
    const matchedGaps = project.gapItems.filter(g =>
      g.owner_dept.includes(dept.deptName),
    );
    const firstGap = matchedGaps[0];

    if (dept.deptName.includes('EHS')) {
      questions.push(
        {
          question_id: `Q-${code}-01`,
          target_dept: dept.deptName,
          stage_group: 'governance_policy',
          esg_topic: '环境与安全管理体系',
          priority_level: 'P0',
          question_origin:
            '对应GAP-E-03/S-02（上年未披露认证基地覆盖率）+ 三级管理架构核验',
          main_question: `想确认一下${period}年公司各生产基地ISO 14001和ISO 45001体系认证的新增或覆盖情况，以及今年有没有新修订环保、安全生产管理制度？`,
          follow_up_prompts: [
            '目前已取证基地占全部生产基地的比例是多少？预计未取证基地何时完成取证？',
            '公司安委会/EHS例会多久召开一次，隐患整改闭环率是否保持100%？',
          ],
          expected_materials: [
            'ISO 14001 / ISO 45001 有效证书扫描件',
            `${period}年新修订EHS制度清单`,
          ],
        },
        {
          question_id: `Q-${code}-02`,
          target_dept: dept.deptName,
          stage_group: 'actions_gap_closure',
          esg_topic: '应对气候变化与极端天气',
          priority_level: 'P0',
          question_origin: `对应GAP-E-01（物理/转型风险识别强制项）+ 公开线索：${webText.slice(
            0,
            36,
          )}`,
          main_question: `今年夏季出现持续高温和部分地区限电，咱们各生产基地有没有遇到拉闸限电、暴雨内涝等极端天气影响生产？公司针对这类极端天气和未来碳关税有哪些应急预案与应对动作？`,
          follow_up_prompts: [
            '极端天气是否造成过短期停工或制冷电费显著上升？',
            '各车间今年实施了哪些节能或节水技改项目（请举1-2个带投入金额和节能量的案例）？',
          ],
          expected_materials: [
            '《极端天气/突发环境事件应急预案》',
            `${period}年节能节水技改项目结项验收单`,
          ],
        },
        {
          question_id: `Q-${code}-03`,
          target_dept: dept.deptName,
          stage_group: 'quantitative_scope',
          esg_topic: '碳排放与绿电比例',
          priority_level: 'P0',
          question_origin:
            '对应GAP-E-02（未写因子来源、缺范围三与绿电）+ 同业盲区（竞对绿电占比>38%）',
          main_question: `看到公司去年已经统计了范围一和范围二碳排放，${period}年各基地有没有建设屋顶光伏或采购绿电/绿证？碳盘查具体采用哪一版电网排放因子，是否启动了范围三核查？`,
          follow_up_prompts: [
            '屋顶光伏装机容量、全年自发自用电量及绿电交易电量分别是多少？',
            '范围一/二排放边界是否覆盖本年新投产的子公司或仓库？',
          ],
          expected_materials: [
            `${period}年各基地电费/光伏结算汇总表`,
            '第三方温室气体核查声明或绿证凭证',
          ],
        },
        {
          question_id: `Q-${code}-04`,
          target_dept: dept.deptName,
          stage_group: 'cases_next_plan',
          esg_topic: '技改亮点与减碳目标',
          priority_level: 'P1',
          question_origin:
            '同业盲区（3家竞对均设阶段减碳目标）+ STAR亮点案例挖掘',
          main_question: `明年和“十五五”期间公司在节能降碳和零碳工厂创建上有哪些明确规划？今年最值得写入报告专题的环保或安全技改案例是哪一个？`,
          follow_up_prompts: [
            '这个技改项目从哪个月投运，投入了多少资金，年节约多少电/水/天然气？',
            '内部是否有讨论过2030年单位产值碳排放下降的定量目标？',
          ],
          expected_materials: ['亮点技改项目总结PPT或前后对比数据表'],
        },
        {
          question_id: `Q-${code}-05`,
          target_dept: dept.deptName,
          stage_group: 'quantitative_scope',
          esg_topic: '水资源利用与废水回用',
          priority_level: 'P1',
          question_origin:
            '对应港交所/A股水资源管理指标 + 核实节水技改与水耗强度变化',
          main_question: `${period}年各生产基地的总取水量、循环用水量及废水达标排放情况如何？是否位于水资源压力区，今年有没有落地中水回用或清洗水循环项目？`,
          follow_up_prompts: [],
          expected_materials: [
            `${period}年各基地水费结算单与取用水台账`,
            '第三方废水排放监测报告',
          ],
        },
        {
          question_id: `Q-${code}-06`,
          target_dept: dept.deptName,
          stage_group: 'quantitative_scope',
          esg_topic: '危废与一般固废合规处置',
          priority_level: 'P1',
          question_origin: '对应A股指引污染防治条款 + 固废循环利用核验',
          main_question: `${period}年危险废物和一般工业固废的产生总量、无害化合规处置率及资源化综合利用率分别是多少？是否发生过环保行政处罚或邻避投诉事件？`,
          follow_up_prompts: [],
          expected_materials: [
            `${period}年危废转移联单汇总表及处置单位资质`,
            '环保合规零处罚自查说明',
          ],
        },
        {
          question_id: `Q-${code}-07`,
          target_dept: dept.deptName,
          stage_group: 'actions_gap_closure',
          esg_topic: '职业健康与安全生产绩效',
          priority_level: 'P0',
          question_origin: '对应港交所B2/EcoVadis劳工安全高权重项',
          main_question: `${period}年公司（含外包及劳务派遣人员）的百万工时可记录工伤率（TRIR）、损工天数、职业病体检覆盖率分别是多少？今年开展了哪些重点安全应急演练？`,
          follow_up_prompts: [],
          expected_materials: [
            `${period}年安全生产事故与工伤统计台账（近三年）`,
            '职业健康体检覆盖率统计及应急演练记录',
          ],
        },
      );
      return;
    }

    if (dept.deptName.includes('采购')) {
      questions.push(
        {
          question_id: `Q-${code}-01`,
          target_dept: dept.deptName,
          stage_group: 'governance_policy',
          esg_topic: '可持续供应链准入',
          priority_level: 'P1',
          question_origin:
            '对应GAP-S-01（上年未写供应商ESG管理）+ 标杆A/C均披露准则签署率超90%',
          main_question: `目前在引入新供应商或年度复审时，除了质量、交期和价格之外，有没有要求供应商签署包含环保合规、安全生产、禁止童工和反商业贿赂条款的协议或《供应商行为准则》？`,
          follow_up_prompts: [
            `如果已有相关条款，${period}年一级核心供应商的签署覆盖率大概是多少？`,
            '有没有针对化学原料、运输等高风险供应商制定专门的ESG评分门槛？',
          ],
          expected_materials: [
            '标准采购合同环保/廉洁条款模板或《供应商行为准则》',
          ],
        },
        {
          question_id: `Q-${code}-02`,
          target_dept: dept.deptName,
          stage_group: 'actions_gap_closure',
          esg_topic: '供应商现场审核与绿色包装',
          priority_level: 'P1',
          question_origin: '对应GAP-S-01 + EcoVadis可持续采购20%高权重项',
          main_question: `${period}年有没有对供应商开展过EHS现场稽核或ESG问卷自评？另外，在包材减量化、循环周转箱或物流低碳运输方面有没有落地的降碳举措？`,
          follow_up_prompts: [
            '全年共现场审核了多少家供应商，发现多少项不合格并完成整改？是否发生过因ESG不达标淘汰供应商？',
            '可循环包装箱使用比例或本地化采购比例有多少？',
          ],
          expected_materials: [`${period}年供应商准入审核表及年度稽核统计台账`],
        },
        {
          question_id: `Q-${code}-03`,
          target_dept: dept.deptName,
          stage_group: 'quantitative_scope',
          esg_topic: '范围三供应链碳数据',
          priority_level: 'P0',
          question_origin: '对应GAP-E-02（范围三类别1外购商品/类别4上游运输）',
          main_question: `为了配合今年范围三（外购原料和上游物流）碳排放盘查，采购台账里能否导出主要原材料的年度采购重量（吨）及物流运输里程？有没有头部供应商已经提供过产品碳足迹数据？`,
          follow_up_prompts: [
            '前十大采购品类的重量和产地统计口径是否齐全？',
            '是否计划明年要求核心供应商报送碳排放数据？',
          ],
          expected_materials: [`${period}年主要原料采购量及物流方式汇总表`],
        },
        {
          question_id: `Q-${code}-04`,
          target_dept: dept.deptName,
          stage_group: 'actions_gap_closure',
          esg_topic: '供应商ESG赋能与能力建设',
          priority_level: 'P1',
          question_origin: 'EcoVadis可持续采购加分项 + 同业标杆实践补齐',
          main_question: `${period}年是否面向核心供应商组织过双碳、EHS 合规或质量管理专题培训？对于审核中发现问题的供应商，公司是如何跟踪整改并闭环复核的？`,
          follow_up_prompts: [],
          expected_materials: [
            `${period}年供应商ESG培训签到与课件记录`,
            '供应商整改闭环跟踪台账',
          ],
        },
        {
          question_id: `Q-${code}-05`,
          target_dept: dept.deptName,
          stage_group: 'quantitative_scope',
          esg_topic: '供应链地域分布与本地化采购',
          priority_level: 'P2',
          question_origin: '港交所B5供应链管理定量披露要求',
          main_question: `${period}年活跃供应商总数及按地区（境内分区域/海外）划分的分布数量是多少？关键原材料是否存在单一来源风险，本地化采购金额占比同比有何变化？`,
          follow_up_prompts: [],
          expected_materials: [
            `${period}年供应商地区分布及本地化采购占比统计表`,
          ],
        },
        {
          question_id: `Q-${code}-06`,
          target_dept: dept.deptName,
          stage_group: 'governance_policy',
          esg_topic: '冲突矿产与廉洁阳光采购',
          priority_level: 'P1',
          question_origin: '出海欧洲客户尽调要求 + 商业道德合规项',
          main_question: `针对出口海外客户关注的冲突矿产（3TG）或涉敏原料，采购端是否建立了溯源尽职调查机制？另外，供应商廉洁协议签署率及违约处置情况如何？`,
          follow_up_prompts: [],
          expected_materials: [
            '冲突矿产尽职调查声明或溯源问卷汇总',
            `${period}年供应商廉洁合作协议签署率统计`,
          ],
        },
      );
      return;
    }

    if (dept.deptName.includes('董事')) {
      questions.push(
        {
          question_id: `Q-${code}-01`,
          target_dept: dept.deptName,
          stage_group: 'governance_policy',
          esg_topic: '董事会ESG监督履职',
          priority_level: 'P0',
          question_origin:
            '对应GAP-G-01（上年只有架构图无履职次数）+ MSCI管治核查重点',
          main_question: `${period}年董事会或下设ESG/战略委员会一共召开了几次会议审议双碳、安全生产或ESG报告相关议题？具体审议通过了哪些重要决议？`,
          follow_up_prompts: [
            '董事会专门委员会中独立董事占比和女性董事人数/占比分别是多少？',
            'ESG报告发布前是否经过董事会正式审批？',
          ],
          expected_materials: [
            `${period}年董事会/专门委员会会议召开次数及ESG议题摘要`,
            'ESG三级管治架构正式发文',
          ],
        },
        {
          question_id: `Q-${code}-02`,
          target_dept: dept.deptName,
          stage_group: 'actions_gap_closure',
          esg_topic: '投关沟通与合规内控',
          priority_level: 'P1',
          question_origin: '上交所指引信息披露与投资者沟通要求',
          main_question: `报告期内公司在投资者关系活动（业绩说明会、机构调研）中，投资者或海外客户最常问到哪些ESG问题？公司面向境外评级（MSCI/Wind）有没有专人对接？`,
          follow_up_prompts: [
            '全年业绩说明会、投资者现场调研共举办了多少场？',
            '是否制定了《信息披露事务管理制度》修订版及舆情应对预案？',
          ],
          expected_materials: [`${period}年投资者交流活动统计表`],
        },
        {
          question_id: `Q-${code}-03`,
          target_dept: dept.deptName,
          stage_group: 'governance_policy',
          esg_topic: '双重实质性评估与利益相关方沟通',
          priority_level: 'P0',
          question_origin: '对应GAP-A-04（沪深北指引双重实质性强制要求）',
          main_question: `${period}年公司是否按“财务重要性+影响重要性”重新开展了双重实质性议题识别与排序？董事会或管理层是如何参与议题审定及利益相关方调研的？`,
          follow_up_prompts: [],
          expected_materials: [
            `${period}年利益相关方调研问卷与双重实质性评估底稿`,
            '董事会对实质性议题矩阵的确认记录',
          ],
        },
        {
          question_id: `Q-${code}-04`,
          target_dept: dept.deptName,
          stage_group: 'governance_policy',
          esg_topic: '董事会独立性、多元化与培训',
          priority_level: 'P1',
          question_origin: '对应港交所强制披露/MSCI公司治理评分项',
          main_question: `截至${period}年底，董事会成员构成中独立董事占比、女性董事人数以及具备ESG/低碳/行业专业背景的董事情况如何？董事全年参加合规及ESG培训的场次与覆盖率是多少？`,
          follow_up_prompts: [],
          expected_materials: [
            `${period}年董事会成员结构及履历统计表`,
            '董事反腐败与ESG专项培训记录',
          ],
        },
        {
          question_id: `Q-${code}-05`,
          target_dept: dept.deptName,
          stage_group: 'actions_gap_closure',
          esg_topic: 'ESG目标考核与高管激励挂钩',
          priority_level: 'P0',
          question_origin: '同业重点提升项（标杆普遍披露高管ESG薪酬挂钩）',
          main_question: `公司是否已将碳减排、安全生产或 ESG 评级提升等关键指标纳入高管年度绩效考核（KPI）或中长期激励机制？具体权重及考核兑现流程是如何设置的？`,
          follow_up_prompts: [],
          expected_materials: [
            '高管绩效考核办法中ESG/安全生产权重条款摘录',
            'ESG工作领导小组年度考核办法',
          ],
        },
        {
          question_id: `Q-${code}-06`,
          target_dept: dept.deptName,
          stage_group: 'cases_next_plan',
          esg_topic: '重大合规风险与ESG报告鉴证规划',
          priority_level: 'P1',
          question_origin: '对应A股/港股风险管控与外部鉴证趋势',
          main_question: `${period}年公司是否发生重大信息披露违规、诉讼或监管问询事件？针对本年度 ESG 报告或关键碳排放数据，管理层是否计划引入第三方独立鉴证？`,
          follow_up_prompts: [],
          expected_materials: [
            `${period}年信息披露合规自查报告`,
            '第三方ESG/温室气体鉴证立项说明（如有）',
          ],
        },
      );
      return;
    }

    questions.push(
      {
        question_id: `Q-${code}-01`,
        target_dept: dept.deptName,
        stage_group: 'governance_policy',
        esg_topic: dept.topics[0] || '制度与合规建设',
        priority_level: firstGap?.priority || 'P1',
        question_origin: firstGap
          ? `对应${firstGap.gap_id}（${firstGap.topic_name}）`
          : `结合部门职责（${dept.dutySummary.slice(0, 24)}）补齐披露依据`,
        main_question: `${period}年在${
          dept.topics.join('、') || dept.deptName
        }方面，公司新制定或修订了哪些核心管理制度，日常是如何分工落地到各子公司的？`,
        follow_up_prompts: [
          '这些制度是否覆盖全部控股子公司及海外运营主体？',
          '日常执行中如何开展合规检查和闭环跟踪？',
        ],
        expected_materials: [`${dept.deptName}核心管理制度文本（PDF/Word）`],
      },
      {
        question_id: `Q-${code}-02`,
        target_dept: dept.deptName,
        stage_group: 'quantitative_scope',
        esg_topic: dept.topics[1] || dept.topics[0] || '定量数据口径',
        priority_level: 'P0',
        question_origin: `年报已知线索免问：${cluesText.slice(
          0,
          40,
        )}；重点补充ESG颗粒度指标`,
        main_question: `围绕${dept.dutySummary.slice(
          0,
          32,
        )}，请确认${period}年有哪些可以对外披露的定量数据（如投入金额、覆盖率、培训人次或认证比例）？`,
        follow_up_prompts: [
          '这些指标近三年的数据口径是否一致，有没有因为新并表范围导致同比波动？',
          '哪些数据有第三方检测报告、台账或系统导出凭证支撑？',
        ],
        expected_materials: [
          `${period}年${dept.deptName}定量指标汇总台账及佐证附件`,
        ],
      },
      {
        question_id: `Q-${code}-03`,
        target_dept: dept.deptName,
        stage_group: 'cases_next_plan',
        esg_topic: '标杆案例挖掘',
        priority_level: 'P2',
        question_origin: '落实STAR四步法案例框要求，补齐定量成果',
        main_question: `${period}年部门内部有没有最亮眼的一个创新实践或改进项目（有明确背景问题、改造动作和省钱/提效数字）可以作为专栏案例写入ESG报告？`,
        follow_up_prompts: [
          '项目上线前后在效率、质量或客户满意度上具体提升了多少？',
          '明年在该领域有哪些量化改进目标？',
        ],
        expected_materials: ['年度亮点项目简介或现场照片素材'],
      },
      {
        question_id: `Q-${code}-04`,
        target_dept: dept.deptName,
        stage_group: 'actions_gap_closure',
        esg_topic: dept.topics[0] || '风险识别与合规闭环',
        priority_level: 'P1',
        question_origin: `结合${dept.deptName}日常运作核查关键合规与风险防线`,
        main_question: `${period}年在${dept.deptName}负责的业务条线中，是否识别出新的 ESG 合规风险或客户审核整改项？对应的预防措施和闭环验证机制是如何运作的？`,
        follow_up_prompts: [],
        expected_materials: [
          `${period}年${dept.deptName}合规风险排查及整改闭环台账`,
        ],
      },
      {
        question_id: `Q-${code}-05`,
        target_dept: dept.deptName,
        stage_group: 'actions_gap_closure',
        esg_topic: '培训赋能与员工参与',
        priority_level: 'P1',
        question_origin: '核实部门内部专业培训覆盖度与宣贯落地情况',
        main_question: `${period}年针对${dept.deptName}相关岗位人员开展了哪些专题培训（如合规、专业技能、安全或双碳意识）？总培训人次、覆盖率与人均培训学时分别是多少？`,
        follow_up_prompts: [],
        expected_materials: [
          `${period}年${dept.deptName}培训记录、签到表与学时统计表`,
        ],
      },
      {
        question_id: `Q-${code}-06`,
        target_dept: dept.deptName,
        stage_group: 'cases_next_plan',
        esg_topic: '下年度目标与资源投入规划',
        priority_level: 'P2',
        question_origin: '补齐ESG报告“目标与未来展望”模块量化承诺',
        main_question: `面向下一年度，${dept.deptName}在核心 ESG 指标提升上设定了哪些可量化的阶段性目标，预计需要配套哪些预算、系统建设或跨部门协作支持？`,
        follow_up_prompts: [],
        expected_materials: [`下一年度${dept.deptName}重点改进计划与预算说明`],
      },
    );
  });

  return questions;
};

export const createDefaultSampleProject = (): PreResearchProject => {
  const base: PreResearchProject = {
    id: 'pr-sample-9001',
    projectName: '绿源智造 2025年度 ESG 阶段一调研（示例）',
    companyName: '绿源智造',
    period: '2025',
    industry: '精密制造 / 新能源装备（出海欧洲）',
    listingType: 'A股上市公司（上交所主板）',
    status: 'in_progress',
    updatedAt: dayjs().format('YYYY-MM-DD HH:mm'),
    selfMaterials: [
      {
        id: 'mat-1',
        name: '绿源智造_2024年度ESG报告.pdf',
        fileSize: '4.20 MB',
        category: 'esg_report',
        uploadedAt: dayjs().subtract(2, 'day').format('YYYY-MM-DD'),
      },
      {
        id: 'mat-2',
        name: '绿源智造_2025年年度报告.pdf',
        fileSize: '6.85 MB',
        category: 'annual_report',
        uploadedAt: dayjs().subtract(1, 'day').format('YYYY-MM-DD'),
      },
      {
        id: 'mat-3',
        name: '公司组织架构与各部门职责说明书.xlsx',
        fileSize: '186 KB',
        category: 'org_doc',
        uploadedAt: dayjs().subtract(1, 'day').format('YYYY-MM-DD'),
      },
    ],
    websiteHighlights:
      '官网2025年7月发布《华东高温保供与苏州基地屋顶光伏一期并网投运》新闻；9月公告新增欧洲储能客户定点协议。',
    annualReportClues:
      '2025年报已公开信息：全年研发投入3.2亿元（同比增长18%），共拥有有效发明专利146项，苏州/合肥两大生产基地已全部投产。',
    departments: [],
    standards: [
      '沪深北交易所《可持续发展报告指引》',
      'GRI Standards',
      'ISSB (IFRS S1/S2)',
    ],
    ratings: ['MSCI', 'S&P CSA', 'EcoVadis'],
    gapFrameworks: [],
    peers: [],
    crawledPeerReports: [],
    gapItems: [],
    benchmarkRows: [],
    highlightCases: [],
    interviewQuestions: [],
  };
  return base;
};

const readStore = (): PreResearchProject[] => {
  if (typeof window === 'undefined') {
    return [createDefaultSampleProject()];
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial = [createDefaultSampleProject()];
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
    const parsed = JSON.parse(raw) as PreResearchProject[];
    if (!Array.isArray(parsed) || parsed.length === 0) {
      const initial = [createDefaultSampleProject()];
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
    return parsed;
  } catch {
    return [createDefaultSampleProject()];
  }
};

const writeStore = (list: PreResearchProject[]) => {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch {
    // ignore storage quota errors
  }
};

export const getLocalPreResearchList = (): PreResearchProject[] => readStore();

export const getLocalPreResearchById = (
  id: string,
): PreResearchProject | undefined => readStore().find(item => item.id === id);

export const saveLocalPreResearchProject = (
  project: PreResearchProject,
): PreResearchProject => {
  const list = readStore();
  const updated: PreResearchProject = {
    ...project,
    updatedAt: dayjs().format('YYYY-MM-DD HH:mm'),
  };
  const idx = list.findIndex(item => item.id === project.id);
  if (idx >= 0) {
    list[idx] = updated;
  } else {
    list.unshift(updated);
  }
  writeStore(list);
  return updated;
};

export const deleteLocalPreResearchProject = (id: string): void => {
  const list = readStore().filter(item => item.id !== id);
  writeStore(list);
};
