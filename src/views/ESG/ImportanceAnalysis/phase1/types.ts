export type ListingMarketType = 'a_share' | 'hkex' | 'a_plus_h' | 'non_listed';

export type EvaluationModeType = 'questionnaire' | 'non_questionnaire';

export type NonSurveyInitStrategy = 'history_matrix' | 'fresh_multi_source';

export type TopicPillar = 'E' | 'S' | 'G';

export type TopicSourceTag =
  | 'exchange_mandatory'
  | 'sasb'
  | 'peer_high_freq'
  | 'interview_pain'
  | 'custom';

export type ImpactBoundaryType = 'own' | 'upstream' | 'downstream';

export type AiSuggestionAction = 'add' | 'upgrade' | 'downgrade' | 'keep';

export type AiSuggestionStatus = 'pending' | 'accepted' | 'rejected';

export type MatrixViewMode = 'quadrant' | 'nine_grid' | 'list';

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
  prevYear?: TopicPrevYearBaseline;
  aiSuggestion?: TopicAiSuggestion;
}

export interface MatrixThresholds {
  x: number;
  y: number;
  nineGridXLow: number;
  nineGridXHigh: number;
  nineGridYLow: number;
  nineGridYHigh: number;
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
  evaluationMode: EvaluationModeType;
  nonSurveyStrategy: NonSurveyInitStrategy;
  scoreScale: 5 | 10;
  status: 'draft' | 'in_progress' | 'approved';
  approvedVersion?: string;
  approvedAt?: string;
  thresholds: MatrixThresholds;
  topics: Phase1TopicItem[];
  auditLogs: TopicAuditLogEntry[];
  processStatement: string;
  updatedAt: string;
}
