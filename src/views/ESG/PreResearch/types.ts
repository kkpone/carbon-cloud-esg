export type EsgPillar = 'E' | 'S' | 'G';

export type GapClientStatus =
  | 'compliant'
  | 'partial'
  | 'missing'
  | 'not_applicable';

export type GapPriority = 'P0' | 'P1' | 'P2';

export type GapCompareFramework =
  | 'a_share'
  | 'hkex'
  | 'eu_csrd'
  | 'mof'
  | 'issb'
  | 'gri'
  | 'ecovadis'
  | 'msci'
  | 'cdp'
  | 'sbti';

export type InterviewStageGroup =
  | 'governance_policy'
  | 'actions_gap_closure'
  | 'quantitative_scope'
  | 'cases_next_plan';

export type PreResearchProjectStatus = 'draft' | 'in_progress' | 'completed';

export interface UploadedMaterialItem {
  id: string;
  name: string;
  url?: string;
  fileSize?: string;
  category: 'esg_report' | 'annual_report' | 'org_doc' | 'peer_report';
  source?: 'uploaded' | 'crawled';
  sourceChannel?: string;
  status?: 'crawling' | 'done';
  uploadedAt: string;
}

export interface DepartmentDutyItem {
  id: string;
  deptCode: string;
  deptName: string;
  pillars: EsgPillar[];
  topics: string[];
  dutySummary: string;
  contactRole?: string;
}

export interface DepartmentSourceItem {
  id: string;
  type: 'url' | 'file';
  title: string;
  url?: string;
  fileSize?: string;
  addedAt: string;
}

export interface PeerCompanyItem {
  id: string;
  name: string;
  tag: string;
  listingMarket: string;
  ratingSummary: string;
  recommendReason?: string;
  reportFileName?: string;
  reportUrl?: string;
  selected?: boolean;
}

export interface CrawledPeerReportItem {
  id: string;
  peerId: string;
  peerName: string;
  reportYear: string;
  reportTitle: string;
  fileName: string;
  source: string;
  pages: number;
  language: string;
  crawledAt: string;
  status: 'crawling' | 'done';
}

export interface GapDiagnosisItem {
  gap_id: string;
  esg_pillar: EsgPillar;
  framework?: GapCompareFramework;
  topic_name: string;
  standard_source: string;
  requirement_type: string;
  requirement_detail: string;
  client_status: GapClientStatus;
  evidence_ref: string;
  gap_description: string;
  priority: GapPriority;
  action_suggestion: string;
  owner_dept: string;
  selectedForInterview: boolean;
}

export interface PeerBenchmarkRow {
  id: string;
  dimensionGroup: string;
  metricName: string;
  selfValue: string;
  peerValues: Record<string, string>;
  isPeerBlindSpot: boolean;
  aiDiagnosis: string;
}

export interface HighlightCaseItem {
  id: string;
  peerName: string;
  title: string;
  esgPillar: EsgPillar;
  summary: string;
  adoptedForReport: boolean;
}

export interface InterviewQuestionItem {
  question_id: string;
  target_dept: string;
  stage_group: InterviewStageGroup;
  esg_topic: string;
  priority_level: GapPriority;
  question_origin: string;
  main_question: string;
  follow_up_prompts: string[];
  expected_materials: string[];
}

export interface PreResearchProject {
  id: string;
  projectName: string;
  companyName: string;
  period: string;
  industry: string;
  listingType: string;
  status: PreResearchProjectStatus;
  updatedAt: string;
  /** 看自身 */
  selfMaterials: UploadedMaterialItem[];
  websiteHighlights: string;
  annualReportClues: string;
  departments: DepartmentDutyItem[];
  departmentSources?: DepartmentSourceItem[];
  /** 看监管与评级 */
  standards: string[];
  ratings: string[];
  gapFrameworks?: GapCompareFramework[];
  /** 看同业 */
  peers: PeerCompanyItem[];
  crawledPeerReports?: CrawledPeerReportItem[];
  /** 交付物 1 */
  gapItems: GapDiagnosisItem[];
  /** 交付物 2 */
  benchmarkRows: PeerBenchmarkRow[];
  highlightCases: HighlightCaseItem[];
  /** 交付物 3 */
  interviewQuestions: InterviewQuestionItem[];
  interviewPrompt?: string;
}
