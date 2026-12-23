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

const STORAGE_KEY = 'esg_pre_research_projects_v4';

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

  const mofItems: GapDiagnosisItem[] = [
    {
      gap_id: 'GAP-MOF-01',
      esg_pillar: 'G',
      framework: 'mof',
      topic_name: '财政部基本准则：治理、战略、风险和机遇管理与指标目标四要素',
      standard_source:
        '财政部《企业可持续披露准则——基本准则（试行）》第三章至第六章',
      requirement_type: '强制披露',
      requirement_detail:
        '按“治理、战略、风险和机遇管理、指标和目标”四要素结构披露重要可持续风险与机遇及其价值链影响',
      client_status: 'partial',
      evidence_ref:
        '上年报告 P14-P16：已披露ESG组织架构，但未将可持续风险与财务规划、资本配置联动说明',
      gap_description:
        '对照财政部基本准则四要素框架，缺少可持续风险与机遇对财务状况及现金流的短中长期影响评估',
      priority: 'P0',
      action_suggestion:
        '梳理董事会监督频次与管理层职责分工，补充可持续议题与战略规划、预算配置的联动说明',
      owner_dept: hasDept('董事', '董事会办公室（证券部）'),
      selectedForInterview: true,
    },
    {
      gap_id: 'GAP-MOF-02',
      esg_pillar: 'E',
      framework: 'mof',
      topic_name: '财政部气候准则：温室气体范围一/二/三与转型计划',
      standard_source: '财政部《企业可持续披露准则第1号——气候（试行）》',
      requirement_type: '强制披露',
      requirement_detail:
        '披露合并财务报表口径下的范围一、二、三温室气体排放量、核算方法、减排目标及气候转型计划',
      client_status: 'missing',
      evidence_ref: '上年报告 P26：仅披露主要生产基地范围一与范围二排放',
      gap_description:
        '未覆盖合并报表全口径及范围三核心类别排放，且缺少可量化的气候转型路径与资本开支说明',
      priority: 'P0',
      action_suggestion:
        '对齐财务合并报表边界完善温室气体盘查台账，明确重点范围三类别与阶段性碳减排目标',
      owner_dept: hasDept('EHS', 'EHS安环部'),
      selectedForInterview: true,
    },
  ];

  const issbItems: GapDiagnosisItem[] = [
    {
      gap_id: 'GAP-ISSB-01',
      esg_pillar: 'G',
      framework: 'issb',
      topic_name: 'ISSB IFRS S1：可持续相关财务信息披露与价值链边界',
      standard_source: 'ISSB《IFRS S1 可持续相关财务信息披露一般要求》',
      requirement_type: '强制披露',
      requirement_detail:
        '披露合理预期会影响企业现金流、融资渠道或资本成本的可持续风险与机遇，并与财务报表保持报告主体及期间一致',
      client_status: 'partial',
      evidence_ref:
        '上年报告 P10：已列出重要性议题矩阵，但未区分财务重要性与财务报表科目关联',
      gap_description:
        '缺少从投资者视角识别的可持续相关财务风险清单，未建立与财报附注的交叉索引',
      priority: 'P0',
      action_suggestion:
        '联合财务部与证券部建立可持续风险—财务影响映射表，补充报告主体范围与财报数据衔接说明',
      owner_dept: hasDept('董事', '董事会办公室（证券部）'),
      selectedForInterview: true,
    },
    {
      gap_id: 'GAP-ISSB-02',
      esg_pillar: 'E',
      framework: 'issb',
      topic_name: 'ISSB IFRS S2：气候情景分析、内部碳定价与财务韧性',
      standard_source: 'ISSB《IFRS S2 气候相关披露》第14-29段',
      requirement_type: '强制披露',
      requirement_detail:
        '开展气候情景分析评估战略与商业模式韧性，披露受物理/转型风险影响的资产比例、内部碳价及气候相关资本配置',
      client_status: 'missing',
      evidence_ref: '上年报告未披露气候情景分析、内部碳价及资产敞口数据',
      gap_description:
        '完全缺失 IFRS S2 要求的气候情景分析与财务量化影响披露，影响国际投资者与出海客户评级认可',
      priority: 'P0',
      action_suggestion:
        '选取至少两种温升情景（如 1.5°C 与 2°C+）评估运营与供应链气候风险敞口及绿色资本开支计划',
      owner_dept: hasDept('EHS', 'EHS安环部'),
      selectedForInterview: true,
    },
  ];

  const euCsrdItems: GapDiagnosisItem[] = [
    {
      gap_id: 'GAP-CSRD-01',
      esg_pillar: 'G',
      framework: 'eu_csrd',
      topic_name: '欧盟 CSRD：ESRS 双重重要性评估与 IRO 识别过程',
      standard_source: '欧盟 CSRD / ESRS 2（IRO-1 披露要求）',
      requirement_type: '强制披露',
      requirement_detail:
        '系统披露影响重要性与财务重要性的评估方法、阈值设定、利益相关方参与及价值链上下游 IRO 识别清单',
      client_status: 'partial',
      evidence_ref: '上年报告 P10-P12：已绘制重要性矩阵，但未披露定量阈值与价值链边界映射',
      gap_description:
        '缺少符合 ESRS 2 要求的 IRO 评估流程底稿与影响/财务双重判定阈值说明',
      priority: 'P0',
      action_suggestion:
        '完善双重重要性评估方法论披露，明确自有运营与上下游价值链的 IRO 边界及管理响应',
      owner_dept: hasDept('董事', '董事会办公室（证券部）'),
      selectedForInterview: true,
    },
    {
      gap_id: 'GAP-CSRD-02',
      esg_pillar: 'E',
      framework: 'eu_csrd',
      topic_name: '欧盟 CSRD：ESRS E1 气候转型计划与欧盟分类法对齐',
      standard_source: '欧盟 CSRD / ESRS E1 气候变化',
      requirement_type: '强制披露',
      requirement_detail:
        '披露与 1.5°C 路径一致的气候转型计划、锁定排放评估、范围一/二/三全口径排放及减排资本开支',
      client_status: 'missing',
      evidence_ref: '上年报告未披露欧盟分类法绿色营收/资本开支占比及 1.5°C 转型计划',
      gap_description:
        '面向欧洲客户与监管要求缺少 ESRS E1 气候转型计划与碳减排资金投入披露',
      priority: 'P0',
      action_suggestion:
        '制定与 1.5°C 路径衔接的脱碳路线图，并补充绿色资本开支（CapEx）与减排举措量化进展',
      owner_dept: hasDept('EHS', 'EHS安环部'),
      selectedForInterview: true,
    },
  ];

  const griItems: GapDiagnosisItem[] = [
    {
      gap_id: 'GAP-GRI-01',
      esg_pillar: 'G',
      framework: 'gri',
      topic_name: 'GRI 通用准则：实质性议题确定过程与内容索引',
      standard_source: 'GRI 1 / GRI 2 / GRI 3（实质性议题 2021）',
      requirement_type: '符合要求',
      requirement_detail:
        '按 GRI 3 披露实质性议题识别步骤、负面影响管理方法及完整 GRI 内容索引表',
      client_status: 'partial',
      evidence_ref: '上年报告附录已列 GRI 索引，但缺少 GRI 2-25 补救负面影响机制与申诉闭环说明',
      gap_description:
        'GRI 通用准则关键项（治理报酬、负面影响补救、政策承诺）覆盖不完整，影响“遵循 GRI 编制”声明',
      priority: 'P1',
      action_suggestion:
        '逐项核对 GRI 2 强制披露清单并补全内容索引页码，补充申诉渠道与补救处理机制',
      owner_dept: hasDept('董事', '董事会办公室（证券部）'),
      selectedForInterview: true,
    },
    {
      gap_id: 'GAP-GRI-02',
      esg_pillar: 'S',
      framework: 'gri',
      topic_name: 'GRI 403 / 405：职业健康安全管理与员工多元化指标',
      standard_source: 'GRI 403（职业健康与安全）/ GRI 405（多元化与平等机会）',
      requirement_type: '议题披露',
      requirement_detail:
        '按员工与非员工（承包商）拆分披露工伤率、职业健康安全覆盖率及按性别/年龄划分的管理层多元化数据',
      client_status: 'partial',
      evidence_ref: '上年报告 P42：仅披露自有员工工伤率，未单独区分承包商安全数据与高管多元化比例',
      gap_description:
        '缺少承包商安全绩效统计及分职级性别薪酬比率，未完全满足 GRI 403/405 口径要求',
      priority: 'P1',
      action_suggestion:
        '联合 EHS 与人力资源部建立承包商安全台账及分职级多元化指标统计模板',
      owner_dept: hasDept('人力', '人力资源部'),
      selectedForInterview: true,
    },
  ];

  const msciItems: GapDiagnosisItem[] = [
    {
      gap_id: 'GAP-MSCI-01',
      esg_pillar: 'E',
      framework: 'msci',
      topic_name: 'MSCI ESG 评级：碳排放强度表现与清洁技术收入占比',
      standard_source: 'MSCI ESG Ratings · 气候变化与清洁技术机遇主题',
      requirement_type: '评级核心项',
      requirement_detail:
        '公开近三年碳排放强度下降趋势、可再生电力占比以及绿色/低碳产品营收占比与研发投入',
      client_status: 'partial',
      evidence_ref: '上年报告已列当年排放总量，但缺少三年强度同比趋势及清洁技术收入量化占比',
      gap_description:
        'MSCI 高度依赖公开定量数据打分，缺少连续三年排放强度与低碳产品收入口径会直接拉低环境分',
      priority: 'P1',
      action_suggestion:
        '补充近三年单位营收碳排放强度趋势表，并量化绿色节能产品收入占比与专利成果',
      owner_dept: hasDept('研发', '研发中心'),
      selectedForInterview: true,
    },
    {
      gap_id: 'GAP-MSCI-02',
      esg_pillar: 'G',
      framework: 'msci',
      topic_name: 'MSCI ESG 评级：商业道德审计与董事会独立性',
      standard_source: 'MSCI ESG Ratings · 公司治理与企业行为主题',
      requirement_type: '评级核心项',
      requirement_detail:
        '披露高管反腐败审核机制、匿名举报与举报人防报复制度、董事会独立董事比例及薪酬委员会独立性',
      client_status: 'partial',
      evidence_ref: '上年报告提及廉洁培训，但未披露反腐败审计覆盖率及独立董事占比明细',
      gap_description:
        '缺少高管反腐败专项审计与匿名举报处理闭环数据，存在 MSCI 治理项扣分风险',
      priority: 'P1',
      action_suggestion:
        '公开商业道德政策全文或核心条款、年度反腐败审计覆盖比例及违规举报处置机制',
      owner_dept: hasDept('质量', '质量与合规部'),
      selectedForInterview: true,
    },
  ];

  const cdpItems: GapDiagnosisItem[] = [
    {
      gap_id: 'GAP-CDP-01',
      esg_pillar: 'E',
      framework: 'cdp',
      topic_name: 'CDP 气候变化问卷：范围一/二/三盘查与第三方核查',
      standard_source: 'CDP 气候变化问卷 · C6/C7 排放数据与核查模块',
      requirement_type: '评级核心项',
      requirement_detail:
        '按温室气体核算体系（GHG Protocol）披露市场法与位置法范围二排放、相关范围三类别及第三方核查声明',
      client_status: 'missing',
      evidence_ref: '上年报告未区分位置法与市场法范围二排放，未附 ISO 14064 第三方核查声明',
      gap_description:
        '缺少第三方核查声明与范围三核算说明，CDP 问卷难以突破管理级（B级）门槛',
      priority: 'P0',
      action_suggestion:
        '开展年度温室气体排放 ISO 14064 第三方核查，同时核算并披露核心范围三排放类别',
      owner_dept: hasDept('EHS', 'EHS安环部'),
      selectedForInterview: true,
    },
    {
      gap_id: 'GAP-CDP-02',
      esg_pillar: 'E',
      framework: 'cdp',
      topic_name: 'CDP 气候变化问卷：气候风险财务量化与高管激励挂钩',
      standard_source: 'CDP 气候变化问卷 · C1 治理 / C2 风险与机遇模块',
      requirement_type: '评级核心项',
      requirement_detail:
        '披露高管薪酬与气候目标挂钩机制、重大物理及转型风险的潜在财务影响金额区间与应对成本',
      client_status: 'missing',
      evidence_ref: '上年报告仅定性描述极端天气风险，未披露财务影响估算及高管气候绩效挂钩说明',
      gap_description:
        '气候风险缺少金额级财务量化评估，且无管理层气候激励机制说明，制约 CDP 评分提升',
      priority: 'P1',
      action_suggestion:
        '推动将碳减排/能耗指标纳入高管年度绩效考核，并测算碳关税与极端天气的潜在财务影响区间',
      owner_dept: hasDept('董事', '董事会办公室（证券部）'),
      selectedForInterview: true,
    },
  ];

  const sbtiItems: GapDiagnosisItem[] = [
    {
      gap_id: 'GAP-SBTI-01',
      esg_pillar: 'E',
      framework: 'sbti',
      topic_name: 'SBTi 科学碳目标：基准年排放清单与 1.5°C 近期减排目标',
      standard_source: 'SBTi 企业净零标准 · 近期目标（Near-Term）设定准则',
      requirement_type: '目标认证项',
      requirement_detail:
        '确立覆盖至少 95% 范围一/二排放的基准年清单，设定 5-10 年内符合 1.5°C 温控路径的绝对减排目标',
      client_status: 'missing',
      evidence_ref: '当前仅提出相对强度节能目标，尚未确立 SBTi 口径基准年与绝对减排路径',
      gap_description:
        '缺少全集团基准年碳排放盘查及科学碳目标（SBTi）测算模型，无法响应国际品牌客户减碳承诺要求',
      priority: 'P1',
      action_suggestion:
        '完成全集团基准年范围一/二/三碳盘查，基于 1.5°C 路径测算 2030 年近期减排目标与实施路线图',
      owner_dept: hasDept('EHS', 'EHS安环部'),
      selectedForInterview: true,
    },
    {
      gap_id: 'GAP-SBTI-02',
      esg_pillar: 'E',
      framework: 'sbti',
      topic_name: 'SBTi 科学碳目标：范围三占超 40% 门槛评估与供应商参与目标',
      standard_source: 'SBTi 企业净零标准 · 范围三目标边界准则',
      requirement_type: '目标认证项',
      requirement_detail:
        '当范围三排放占总排放比例达到或超过 40% 时，必须设定覆盖至少 67% 范围三排放的减排或供应商参与目标',
      client_status: 'missing',
      evidence_ref: '尚未开展范围三 15 类别筛查，未设定重点供应商科学碳目标推动比例',
      gap_description:
        '制造业外购商品与服务通常占排放主体，缺少范围三占比筛查与供应商降碳目标难以通过 SBTi 审核',
      priority: 'P2',
      action_suggestion:
        '优先开展范围三类别 1（外购商品与服务）筛查，识别高排放核心供应商并推动其披露碳排放数据',
      owner_dept: hasDept('采购', '采购与供应链部'),
      selectedForInterview: true,
    },
  ];

  const frameworkMap: Record<GapCompareFramework, GapDiagnosisItem[]> = {
    a_share: aShareItems,
    hkex: hkexItems,
    eu_csrd: euCsrdItems,
    mof: mofItems,
    issb: issbItems,
    gri: griItems,
    ecovadis: evItems,
    msci: msciItems,
    cdp: cdpItems,
    sbti: sbtiItems,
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
    `1. 按部门及核心议题生成访谈条目，每条访谈问题模块内细化 5-10 个可直接提问的具体问题（按 1. 2. 3. 分行编号）；`,
    `2. 每条记录须明确优先级（P0 → P1 → P2）、所属议题、提问依据、5-10 个访谈问题及对应的预期索要底稿资料（一行一个资料名称）；`,
    `3. 跨部门不重复索要同一份台账或底稿，问题须紧扣该部门 ESG 职责。`,
  ].join('\n');
};

const formatQuestionList = (items: string[]): string =>
  items.map((text, idx) => `${idx + 1}. ${text}`).join('\n');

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
          main_question: formatQuestionList([
            `${period}年公司各生产基地ISO 14001和ISO 45001体系认证的新增及当前覆盖率分别是多少？`,
            '未取证基地或新投产工厂预计何时完成管理体系认证？',
            `${period}年有没有新制定或修订环保合规、安全生产责任制及职业健康管理制度？`,
            '公司安委会/EHS管理委员会多久召开一次例会，年度审议了哪些重点议案？',
            '全年安全与环保隐患排查共发现多少项，整改闭环率是否保持100%？',
            '外包施工及第三方运维人员是否已全部纳入公司统一EHS管理与入厂安全考核？',
          ]),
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
          main_question: formatQuestionList([
            `${period}年各生产基地有没有受到持续高温、暴雨内涝、台风或限电等极端天气影响？`,
            '上述极端天气是否导致过产线停工、交付延期或夏季制冷能耗显著上升？',
            '公司针对极端天气与突发环境事件制定了哪些应急预案，全年开展了多少次实战演练？',
            '面对欧盟CBAM碳关税或国内碳市场扩容，EHS侧已启动哪些应对动作或技改储备？',
            '各车间今年实施了哪些重点节能或节水技改项目，投入金额与年节能量分别是多少？',
            '公司是否开展过1.5℃/2℃气候情景分析，或计划如何评估气候风险对运营成本的影响？',
          ]),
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
          main_question: formatQuestionList([
            `${period}年公司范围一、范围二温室气体排放总量及单位产值碳排放强度同比变化如何？`,
            '本年度碳盘查的组织边界是否已覆盖全部新投产子公司、基地及仓库？',
            '温室气体核算具体采用了哪一版国家电网/区域电网排放因子及核算标准（ISO 14064/GHG Protocol）？',
            `${period}年各基地屋顶光伏装机容量、自发自用电量及外购绿电/绿证电量分别是多少？`,
            '公司是否已启动范围三（如外购原材料、上下游运输）碳排放盘查或产品碳足迹核算？',
            '本年度温室气体排放数据是否已安排第三方权威机构开展独立核查并出具核查声明？',
          ]),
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
          main_question: formatQuestionList([
            '公司内部是否已明确2030年碳达峰、单位产值碳排下降或绿电占比提升的阶段性定量目标？',
            '明年及“十五五”期间在零碳工厂、绿色工厂创建及能源数字化方面有哪些重点规划？',
            `${period}年最值得写入ESG报告专题的环保节能或本质安全技改案例是哪一个？`,
            '该亮点技改项目的立项背景、投运月份、资金投入及年节约电/水/天然气量分别是多少？',
            '未来1-3年预计在环保技改、光伏储能或低碳设备升级上的资本开支预算安排如何？',
          ]),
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
          main_question: formatQuestionList([
            `${period}年各生产基地的总取水量、市政供水/地表水占比及万元营收水耗强度是多少？`,
            '公司现有生产基地中，是否有基地位于水资源高压力区或面临取水指标限制？',
            `${period}年工业循环用水量、中水回用率同比有何提升，具体落地了哪些节水技改项目？`,
            '生产废水与生活污水的处理工艺、回用去向及COD/氨氮等主要污染物达标排放情况如何？',
            '是否制定了中长期节水目标及水资源消耗异常预警监测机制？',
          ]),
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
          main_question: formatQuestionList([
            `${period}年危险废物（如废机油、废溶剂、污泥等）产生总量与100%合规转移处置情况如何？`,
            `${period}年一般工业固废（边角料、废包材等）产生量、回收综合利用率及填埋占比是多少？`,
            '各基地在源头减废、废料再制造或“无废工厂”创建方面今年落地了哪些具体措施？',
            '危废暂存间规范化管理、电子联单追溯及处置单位资质年审是否全部闭环？',
            '报告期内是否发生过环保行政处罚、超标排放通报或周边社区环保投诉事件？',
          ]),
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
          main_question: formatQuestionList([
            `近三年（含${period}年）公司及承包商是否发生因工亡故事件，百万工时可记录工伤率（TRIR）和损工天数分别是多少？`,
            `${period}年接害岗位职业健康体检覆盖率、职业病新增病例数及劳保用品配备核查情况如何？`,
            '全年安全教育培训覆盖率、总学时以及特种作业人员持证上岗率是否达到100%？',
            '针对火灾、危化品泄漏、机械伤害等高风险场景，本年度共组织了多少场应急演练及参演人次？',
            '公司在产线自动化防呆、双重预防机制建设或安全文化激励方面有哪些年度亮点做法？',
          ]),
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
          main_question: formatQuestionList([
            '新供应商准入评审中是否已将环保合规、安全生产、劳工权益与商业道德作为必审项或一票否决项？',
            `${period}年一级核心供应商签署《供应商行为准则》或ESG合规承诺书的覆盖率是多少？`,
            '供应商年度绩效考评体系中，ESG/质量/合规指标具体占多少权重，考评结果如何与订单份额挂钩？',
            '针对化工原料、表面处理、物流运输等高环境/安全风险供应商，是否设定了更高的认证或准入门槛？',
            '本年度是否修订过供应商管理制度或新增绿色采购标准条款？',
          ]),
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
          main_question: formatQuestionList([
            `${period}年共对多少家供应商开展了ESG问卷自评或EHS现场稽核，覆盖采购金额比例是多少？`,
            '现场审核中共识别出多少项ESG不符合项，整改完成率与复核闭环情况如何？',
            '报告期内是否存在因环保、安全或劳工不达标而暂停合作或淘汰的供应商案例？',
            '在循环周转箱推广、包材减量化或FSC认证纸箱使用方面，本年度具体取得了哪些量化成果？',
            '上游原材料配送是否推进了新能源货运、满载拼车或就近仓配等绿色物流降碳举措？',
          ]),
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
          main_question: formatQuestionList([
            `采购台账能否按物料品类导出${period}年主要原材料（如钢材、铝材、塑料、元器件等）的年度采购重量（吨）及采购金额？`,
            '前十大高碳排放原料供应商的产地分布、运输方式（汽运/铁运/海运）及平均运距数据是否齐全？',
            '目前已有多少家核心供应商能够提供产品碳足迹（PCF）报告或工厂级碳排放数据？',
            '公司在采购端是否已优先选用再生金属、再生塑料或低碳原料，其采购占比是多少？',
            '明年是否计划将碳排放数据报送或减碳承诺纳入核心供应商年度合作要求？',
          ]),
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
          main_question: formatQuestionList([
            `${period}年面向供应商组织了多少场双碳核算、EHS合规、质量提升或商业道德专题培训，覆盖多少家供应商？`,
            '针对ESG评分较低的中小供应商，采购部是否提供帮扶指导、整改模板或联合辅导机制？',
            '公司是否推动核心供应商获取ISO 14001/45001或EcoVadis评估，当前取证比例是多少？',
            '内部采购员全年是否接受过可持续采购、反舞弊及欧盟供应链合规培训，覆盖率如何？',
            '今年在携手供应商协同降碳或工艺改进方面，有哪些可对外展示的共赢案例？',
          ]),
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
          main_question: formatQuestionList([
            `截至${period}年底，公司活跃供应商总数及按地区（境内各区域、港澳台及海外）划分的数量分别是多少？`,
            '各生产基地本地化采购金额占比及供应商数量占比同比有何变化？',
            '关键核心原材料或芯片/零部件是否存在单一供应商依赖风险，备选二供开发进展如何？',
            '面对地缘政治或物流中断风险，供应链端建立了哪些库存预警与弹性保供机制？',
            '中小企业供应商货款结算周期及保障中小供应商合法权益的执行情况如何？',
          ]),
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
          main_question: formatQuestionList([
            '公司产品中是否涉及锡、钽、钨、金（3TG）或钴等受关注矿产，是否已建立冲突矿产管理政策？',
            `${period}年对涉矿供应链开展CMRT/EMRT尽职调查问卷的回收率及合规冶炼厂比例是多少？`,
            '阳光采购与招投标数字化平台覆盖率是多少，如何从流程上防范围标串标与利益输送？',
            `${period}年供应商廉洁合作协议签署率是否达到100%，是否发生过商业贿赂违规或黑名单清退事件？`,
            '供应商违规举报通道是否已在合同及SRM门户显著公示，全年收到并核查了多少起反馈？',
          ]),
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
          main_question: formatQuestionList([
            `${period}年董事会及下设战略/ESG专门委员会共召开了几次会议审议双碳、气候风险或ESG报告议题？`,
            '董事会层面具体审议并批准了哪些ESG战略目标、制度文件或年度报告决议？',
            '公司ESG三级管治架构（决策层-管理层-执行层）本年度是否有职责调整或成员更新？',
            '执行层向董事会/专门委员会汇报ESG工作进展与关键风险的固定频次与机制是什么？',
            '年度ESG报告发布前是否严格履行董事会正式审议并签署董事会ESG管治声明？',
          ]),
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
          main_question: formatQuestionList([
            `${period}年公司共举办了多少场业绩说明会、机构调研、股东大会及互动平台回复？`,
            '资本市场投资者、ESG基金或海外客户在沟通中最常关注哪些ESG议题或评级短板？',
            '公司对MSCI、S&P CSA、Wind、EcoVadis等主流ESG评级是否有专人跟踪及定期复盘机制？',
            '《信息披露事务管理制度》及重大舆情应对预案本年度是否修订，信息披露考核评级结果如何？',
            '公司在保障中小股东表决权、分红回报及防止内幕交易方面有哪些年度具体举措？',
          ]),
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
          main_question: formatQuestionList([
            `${period}年公司是否按照“财务重要性+影响重要性”双重维度重新开展了实质性议题识别与评估？`,
            '本次利益相关方调研覆盖了哪些群体（股东、客户、员工、供应商、监管/社区），共回收多少份有效问卷？',
            '与上一年度相比，本年度高重要性议题排序发生了哪些变化，背后对应的业务或监管动因是什么？',
            '董事会或管理层如何审核确认最终的双重实质性矩阵及财务影响评估结论？',
            '针对识别出的高重要性议题，公司是否均建立了对应的管理目标与定期追踪责任人？',
          ]),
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
          main_question: formatQuestionList([
            `截至${period}年底，董事会总人数、独立董事人数及占比、女性董事人数及占比分别是多少？`,
            '董事会成员中具备ESG、双碳、法律合规、财务审计或行业技术背景的多元化分布情况如何？',
            '公司是否制定了书面《董事会成员多元化政策》，并设定了女性董事比例或多元化可衡量目标？',
            `${period}年全体董事参加ESG、反贪污及上市公司规范运作培训的覆盖率与平均学时是多少？`,
            '审计委员会、提名委员会、薪酬与考核委员会中独立董事担任主任委员及参会出席率情况如何？',
          ]),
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
          main_question: formatQuestionList([
            '公司是否已将安全生产、节能减碳、质量合规或ESG评级提升等指标纳入高管年度KPI考核？',
            'ESG相关绩效指标在高管年度浮动薪酬或绩效奖金中的具体考核权重是多少？',
            '如发生重大环保处罚、安全事故或合规风险事件，高管薪酬是否存在一票否决或追索扣回条款？',
            '中长期股权激励或限制性股票解禁条件中，是否考虑或已引入ESG相关业绩指标？',
            '年度ESG考核目标的拆解、季度追踪及年终兑现由哪个委员会负责审定？',
          ]),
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
          main_question: formatQuestionList([
            `${period}年公司及董监高是否发生重大信息披露违规、行政处罚、重大诉讼或监管问询函事项？`,
            '公司全面风险管理体系是否已将气候变化、供应链中断及数据隐私纳入年度重大风险清单？',
            '针对本年度ESG报告整体或核心温室气体/能源/安全数据，是否计划引入第三方独立鉴证？',
            '内审部门本年度开展了多少次针对关联交易、反舞弊或ESG数据真实性的专项审计？',
            '下一年度在公司治理透明化、ESG数字化管控及评级跃升方面有哪些董事会级重点工作计划？',
          ]),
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
        main_question: formatQuestionList([
          `${period}年在${
            dept.topics.join('、') || dept.deptName
          }方面，新制定或修订了哪些核心管理制度与操作规范？`,
          '上述制度是否已覆盖全部控股子公司、生产基地及海外运营主体？',
          '部门内部在制度执行中如何明确岗位责任分工，并开展常态化合规自查？',
          '制度落地过程中遇到过哪些主要执行难点，是如何推进闭环改进的？',
          '目前制度宣贯覆盖率及员工/相关方知晓率如何验证留痕？',
        ]),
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
        main_question: formatQuestionList([
          `围绕${dept.dutySummary.slice(
            0,
            30,
          )}，${period}年有哪些可对外披露的核心定量数据（投入金额、覆盖率、人次或认证比例）？`,
          '上述核心定量指标近三年的统计口径是否保持一致，是否存在因新并表主体导致的同比波动？',
          '各项数据来源于哪套业务系统或人工台账，数据收集与复核审批流程是如何把关准确性的？',
          '哪些关键定量指标已具备第三方检测报告、审计底稿或权威证书佐证？',
          '目前是否还存在缺失或难以按性别/地区/基地拆分的细颗粒度指标，预计何时能补齐？',
        ]),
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
        main_question: formatQuestionList([
          `${period}年${dept.deptName}最值得作为专栏写入ESG报告的创新实践或标杆改进项目是哪一个？`,
          '该项目立项前存在什么痛点或外部客户/监管诉求，部门采取了哪些关键改造动作？',
          '项目上线后带来了哪些可量化的成果（如降本金额、提效比例、节能量或满意度提升）？',
          '该项目是否获得过行业奖项、客户书面表彰、专利成果或权威媒体报道？',
          '是否有可直接用于报告配图的高清现场照片、架构图或前后对比数据图表？',
        ]),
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
        main_question: formatQuestionList([
          `${period}年在${dept.deptName}负责的业务条线中，是否识别出新的ESG合规风险或监管关注点？`,
          '全年接受外部客户审厂、第三方认证审核或内部审计时，提出了哪些整改要求？',
          '针对发现的偏差或风险点，部门制定了哪些根因预防措施，整改按期闭环率是多少？',
          '本年度是否发生过重大合规违规、客户投诉升级或业务中断事件，处置复盘结论如何？',
          '内部举报、申诉或员工反馈渠道在部门条线中的触达与响应时效如何保障？',
        ]),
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
        main_question: formatQuestionList([
          `${period}年针对${dept.deptName}相关岗位开展了哪些专题培训（合规、专业技能、安全或双碳意识）？`,
          '全年总培训场次、参训总人次、岗位覆盖率及人均培训学时分别是多少？',
          '培训是否按管理层、专业技术岗、一线操作岗或性别维度保留了分类统计台账？',
          '部门如何通过考核认证、实操演练或绩效联动来评估培训转化效果？',
          '在激发员工参与绿色办公、合理化建议或质量/安全改善方面有哪些激励举措？',
        ]),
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
        main_question: formatQuestionList([
          `面向下一年度，${dept.deptName}在核心ESG指标提升上设定了哪些可量化的阶段性目标？`,
          '这些目标是否有明确的基准年、年度拆解里程碑以及对应的责任人？',
          '为达成下一年度目标，预计需要配套多少专项预算、数字化系统建设或人员配置？',
          '在推进过程中需要与哪些兄弟部门（如EHS、采购、IT、财务）建立跨部门协同机制？',
          '结合行业发展趋势，未来3-5年本业务条线最具潜力的ESG能力突破方向是什么？',
        ]),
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
    projectName: '绿源智造 2025年度 ESG 调研访谈',
    companyName: '绿源智造',
    period: '2025',
    industry: '精密制造 / 新能源装备（出海欧洲）',
    listingType: 'A股上市公司（沪深主板/科创板/创业板/北交所）',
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
