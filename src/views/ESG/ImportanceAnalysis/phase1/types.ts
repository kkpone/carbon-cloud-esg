export type ListingMarketType =
  | 'a_share'
  | 'hkex'
  | 'a_plus_h'
  | 'us_stock'
  | 'eu_market'
  | 'non_listed';

export type EvaluationModeType = 'questionnaire' | 'non_questionnaire';

export type NonSurveyInitStrategy = 'history_matrix' | 'fresh_multi_source';

export type TopicPillar = 'E' | 'S' | 'G';

export type TopicSourceTag =
  | 'exchange_mandatory'
  | 'sasb'
  | 'peer_high_freq'
  | 'interview_pain'
  | 'prior_report'
  | 'custom';

export type ImpactBoundaryType = 'own' | 'upstream' | 'downstream';

export type AiSuggestionAction = 'add' | 'upgrade' | 'downgrade' | 'keep';

export type AiSuggestionStatus = 'pending' | 'accepted' | 'rejected';

export type MatrixViewMode = 'quadrant' | 'nine_grid' | 'sector_bullseye';

export type MatrixVersionKey = 'final' | 'prior_year' | 'ai_suggested' | 'survey';

export type DisclosureLevelType =
  | 'four_pillar_double'
  | 'four_pillar_financial'
  | 'five_step_impact'
  | 'article_7_explain'
  | 'internal_only'
  | 'hkex_mandatory_climate'
  | 'hkex_comply_or_explain';

export interface ListingRuleSpec {
  market: ListingMarketType;
  frameworkNameKey: string;
  xAxisLabelKey: string;
  yAxisLabelKey: string;
  basePoolDescKey: string;
  disclosureImpactKey: string;
  usesDoubleMateriality: boolean;
  requiresArticle7Explanation: boolean;
}

export interface TopicAiReason {
  source: 'policy' | 'peer' | 'interview' | 'self';
  summary: string;
}

export interface TopicAiSuggestion {
  action: AiSuggestionAction;
  suggestedX: number;
  suggestedY: number;
  reasons: TopicAiReason[];
  status: AiSuggestionStatus;
}

export interface TopicPrevYearBaseline {
  x: number;
  y: number;
  zoneLabel: string;
}

export interface TopicAuditLogEntry {
  id: string;
  topicId: string;
  topicCode: string;
  topicName: string;
  beforeX: number;
  beforeY: number;
  beforeDisclosure: DisclosureLevelType;
  afterX: number;
  afterY: number;
  afterDisclosure: DisclosureLevelType;
  reasonTags: string[];
  reasonText: string;
  operator: string;
  operatedAt: string;
  triggerType: 'ai_accept' | 'table_edit' | 'canvas_drag' | 'threshold_drag';
}

export type TopicComparisonChangeType =
  | 'keep'
  | 'merge'
  | 'rename_optimize'
  | 'add';

export interface PriorYearTopicItem {
  id: string;
  orderNum: number;
  name: string;
  pillar: TopicPillar;
}

export interface TopicComparisonInfo {
  changeType: TopicComparisonChangeType;
  linkedPriorTopicIds?: string[];
  changeSummary?: string;
  benchmarkBasis?: string[];
}

export interface Phase1TopicItem {
  id: string;
  code: string;
  orderNum: number;
  name: string;
  nameEn: string;
  pillar: TopicPillar;
  enabled: boolean;
  isStatutoryBase: boolean;
  sourceTags: TopicSourceTag[];
  impactBoundary: ImpactBoundaryType[];
  definition: string;
  definitionEn: string;
  iroSummary: string;
  financialScore: number;
  impactScore: number;
  initialFinancialScore: number;
  initialImpactScore: number;
  aiScore?: { x: number; y: number };
  surveyScore?: { x: number; y: number };
  disclosureNote?: string;
  disclosureOverride?: DisclosureLevelType;
  prevYear?: TopicPrevYearBaseline;
  aiSuggestion?: TopicAiSuggestion;
  comparison?: TopicComparisonInfo;
}

export interface MatrixThresholds {
  x: number;
  y: number;
  nineGridXLow: number;
  nineGridXHigh: number;
  nineGridYLow: number;
  nineGridYHigh: number;
}

export interface SurveyRoleConfig {
  id: string;
  name: string;
  financialWeight: number;
  impactWeight: number;
  submittedCount: number;
  recommendedCount: number;
}

export interface SurveyOpenQuestion {
  id: string;
  question: string;
}

export interface SurveyResponseTopicScore {
  topicId: string;
  financialScore: number;
  impactScore: number;
}

export interface SurveyResponseRecord {
  id: string;
  respondentCode: string;
  roleId: string;
  roleName: string;
  submittedAt: string;
  durationSec: number;
  valid: boolean;
  invalidReason?: string;
  openAnswer?: string;
  topicScores?: SurveyResponseTopicScore[];
  isStraightLine?: boolean;
  missingRatePct?: number;
  submitIp?: string;
}

export interface SurveyCleaningRules {
  minDurationEnabled: boolean;
  minDurationSec: number;
  straightLineEnabled: boolean;
  exemptExecStraightLine: boolean;
  duplicateWindowEnabled: boolean;
  duplicateWindowMin: number;
  maxIpSubmitsEnabled?: boolean;
  maxIpSubmits?: number;
  missingRateEnabled: boolean;
  maxMissingRatePct: number;
  minRoleSampleEnabled: boolean;
  minRoleSampleCount: number;
}

export interface ReferenceDocItem {
  id: string;
  name: string;
  docType: 'prior_esg' | 'peer_benchmark' | 'interview' | 'policy';
  uploadedAt: string;
}

export interface SurveyStepState {
  title: string;
  introduction: string;
  published: boolean;
  publishedAt?: string;
  roles: SurveyRoleConfig[];
  openQuestions: SurveyOpenQuestion[];
  responses: SurveyResponseRecord[];
  cleaningRules?: SurveyCleaningRules;
}

export interface Phase1AnalysisProject {
  id: string;
  name: string;
  companyName: string;
  year: number;
  description?: string;
  preResearchId?: string;
  preResearchName?: string;
  listingMarket: ListingMarketType;
  industrySector?: string;
  industrySubSector?: string;
  evaluationMode: EvaluationModeType;
  nonSurveyStrategy: NonSurveyInitStrategy;
  scoreScale: 5 | 10;
  currentStep?: 0 | 1 | 2;
  status: 'draft' | 'in_progress' | 'approved';
  approvedVersion?: string;
  approvedAt?: string;
  thresholds: MatrixThresholds;
  topics: Phase1TopicItem[];
  priorYearTopics?: PriorYearTopicItem[];
  removedTopicReasons?: Record<string, string>;
  auditLogs: TopicAuditLogEntry[];
  survey?: SurveyStepState;
  referenceDocs?: ReferenceDocItem[];
  processStatement: string;
  updatedAt: string;
}
