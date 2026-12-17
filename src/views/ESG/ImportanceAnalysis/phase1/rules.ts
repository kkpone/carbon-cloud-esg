import I18N from '@src/lang/I18N';

import {
  DisclosureLevelType,
  ListingMarketType,
  ListingRuleSpec,
  MatrixThresholds,
  Phase1AnalysisProject,
  Phase1TopicItem,
} from './types';

export const LISTING_RULES: Record<ListingMarketType, ListingRuleSpec> = {
  a_share: {
    market: 'a_share',
    frameworkNameKey: 'phase1RuleAShareFramework',
    xAxisLabelKey: 'phase1AxisFinancial',
    yAxisLabelKey: 'phase1AxisImpact',
    basePoolDescKey: 'phase1RuleAShareBasePool',
    disclosureImpactKey: 'phase1RuleAShareDisclosure',
    usesDoubleMateriality: true,
    requiresArticle7Explanation: true,
  },
  hkex: {
    market: 'hkex',
    frameworkNameKey: 'phase1RuleHkexFramework',
    xAxisLabelKey: 'phase1AxisBusiness',
    yAxisLabelKey: 'phase1AxisStakeholder',
    basePoolDescKey: 'phase1RuleHkexBasePool',
    disclosureImpactKey: 'phase1RuleHkexDisclosure',
    usesDoubleMateriality: false,
    requiresArticle7Explanation: false,
  },
  a_plus_h: {
    market: 'a_plus_h',
    frameworkNameKey: 'phase1RuleAPlusHFramework',
    xAxisLabelKey: 'phase1AxisFinancial',
    yAxisLabelKey: 'phase1AxisImpact',
    basePoolDescKey: 'phase1RuleAPlusHBasePool',
    disclosureImpactKey: 'phase1RuleAPlusHDisclosure',
    usesDoubleMateriality: true,
    requiresArticle7Explanation: true,
  },
  us_stock: {
    market: 'us_stock',
    frameworkNameKey: 'phase1RuleUsFramework',
    xAxisLabelKey: 'phase1AxisFinancial',
    yAxisLabelKey: 'phase1AxisImpact',
    basePoolDescKey: 'phase1RuleUsBasePool',
    disclosureImpactKey: 'phase1RuleUsDisclosure',
    usesDoubleMateriality: true,
    requiresArticle7Explanation: false,
  },
  eu_market: {
    market: 'eu_market',
    frameworkNameKey: 'phase1RuleEuFramework',
    xAxisLabelKey: 'phase1AxisFinancial',
    yAxisLabelKey: 'phase1AxisImpact',
    basePoolDescKey: 'phase1RuleEuBasePool',
    disclosureImpactKey: 'phase1RuleEuDisclosure',
    usesDoubleMateriality: true,
    requiresArticle7Explanation: false,
  },
  non_listed: {
    market: 'non_listed',
    frameworkNameKey: 'phase1RuleNonListedFramework',
    xAxisLabelKey: 'phase1AxisFinancial',
    yAxisLabelKey: 'phase1AxisImpact',
    basePoolDescKey: 'phase1RuleNonListedBasePool',
    disclosureImpactKey: 'phase1RuleNonListedDisclosure',
    usesDoubleMateriality: true,
    requiresArticle7Explanation: false,
  },
};

export const getAxisLabels = (
  market: ListingMarketType,
): { xLabel: string; yLabel: string } => {
  if (market === 'hkex') {
    return {
      xLabel: I18N.esg.phase1AxisBusiness,
      yLabel: I18N.esg.phase1AxisStakeholder,
    };
  }
  return {
    xLabel: I18N.esg.phase1AxisFinancial,
    yLabel: I18N.esg.phase1AxisImpact,
  };
};

export const resolveQuadrantIndex = (
  x: number,
  y: number,
  thresholds: MatrixThresholds,
): 1 | 2 | 3 | 4 => {
  const highX = x >= thresholds.x;
  const highY = y >= thresholds.y;
  if (highX && highY) return 1;
  if (!highX && highY) return 2;
  if (highX && !highY) return 3;
  return 4;
};

export const resolveDisclosureLevel = (
  topic: Pick<
    Phase1TopicItem,
    | 'financialScore'
    | 'impactScore'
    | 'isStatutoryBase'
    | 'code'
    | 'name'
    | 'disclosureOverride'
  >,
  market: ListingMarketType,
  thresholds: MatrixThresholds,
): DisclosureLevelType => {
  if (topic.disclosureOverride) {
    return topic.disclosureOverride;
  }
  const quadrant = resolveQuadrantIndex(
    topic.financialScore,
    topic.impactScore,
    thresholds,
  );

  if (market === 'hkex') {
    const isClimateOrGov =
      topic.code.includes('CLIMATE') ||
      topic.code.includes('GOV') ||
      topic.code === 'MAT-HK-A4-CLIMATE';
    if (isClimateOrGov) {
      return 'hkex_mandatory_climate';
    }
    if (quadrant === 1) {
      return 'four_pillar_double';
    }
    if (quadrant === 4) {
      return 'hkex_comply_or_explain';
    }
    return 'five_step_impact';
  }

  if (quadrant === 1) {
    return 'four_pillar_double';
  }
  if (quadrant === 3) {
    return 'four_pillar_financial';
  }
  if (quadrant === 2) {
    return 'five_step_impact';
  }
  if (
    LISTING_RULES[market].requiresArticle7Explanation &&
    topic.isStatutoryBase
  ) {
    return 'article_7_explain';
  }
  return 'internal_only';
};

export const getDisclosureLabel = (level: DisclosureLevelType): string => {
  const map: Record<DisclosureLevelType, string> = {
    four_pillar_double: I18N.esg.phase1DisclosureDoubleFourPillar,
    four_pillar_financial: I18N.esg.phase1DisclosureFinancialFourPillar,
    five_step_impact: I18N.esg.phase1DisclosureImpactFiveStep,
    article_7_explain: I18N.esg.phase1DisclosureArticle7,
    internal_only: I18N.esg.phase1DisclosureInternalOnly,
    hkex_mandatory_climate: I18N.esg.phase1DisclosureHkexMandatory,
    hkex_comply_or_explain: I18N.esg.phase1DisclosureHkexComplyExplain,
  };
  return map[level];
};

export const getDisclosureTagColor = (level: DisclosureLevelType): string => {
  const map: Record<DisclosureLevelType, string> = {
    four_pillar_double: 'red',
    four_pillar_financial: 'orange',
    five_step_impact: 'cyan',
    article_7_explain: 'purple',
    internal_only: 'default',
    hkex_mandatory_climate: 'volcano',
    hkex_comply_or_explain: 'gold',
  };
  return map[level];
};

export const getQuadrantLabel = (quadrant: 1 | 2 | 3 | 4): string => {
  const map: Record<1 | 2 | 3 | 4, string> = {
    1: I18N.esg.phase1Quadrant1,
    2: I18N.esg.phase1Quadrant2,
    3: I18N.esg.phase1Quadrant3,
    4: I18N.esg.phase1Quadrant4,
  };
  return map[quadrant];
};

export const getNineGridBucket = (
  score: number,
  low: number,
  high: number,
): 'low' | 'mid' | 'high' => {
  if (score >= high) return 'high';
  if (score >= low) return 'mid';
  return 'low';
};

export const buildAutoProcessStatement = (
  project: Phase1AnalysisProject,
): string => {
  const enabledTopics = project.topics.filter(t => t.enabled);
  const doubleCount = enabledTopics.filter(
    t =>
      resolveDisclosureLevel(t, project.listingMarket, project.thresholds) ===
      'four_pillar_double',
  ).length;
  const article7Topics = enabledTopics
    .filter(
      t =>
        resolveDisclosureLevel(t, project.listingMarket, project.thresholds) ===
        'article_7_explain',
    )
    .map(t => t.name);

  if (project.evaluationMode === 'questionnaire') {
    return I18N.template(I18N.esg.phase1StatementSurveyTemplate, {
      val1: project.companyName,
      val2: String(project.year),
      val3: String(enabledTopics.length),
      val4: String(doubleCount),
      val5:
        article7Topics.length > 0
          ? article7Topics.join('、')
          : I18N.esg.phase1None,
    });
  }

  if (project.nonSurveyStrategy === 'history_matrix') {
    const upgraded = enabledTopics
      .filter(
        t =>
          t.prevYear &&
          (t.financialScore > t.prevYear.x + 0.3 ||
            t.impactScore > t.prevYear.y + 0.3),
      )
      .map(t => t.name);
    const added = enabledTopics.filter(t => !t.prevYear).map(t => t.name);
    return I18N.template(I18N.esg.phase1StatementHistoryTemplate, {
      val1: project.companyName,
      val2: String(project.year),
      val3: String(enabledTopics.length),
      val4: String(doubleCount),
      val5: added.length > 0 ? added.join('、') : I18N.esg.phase1None,
      val6: upgraded.length > 0 ? upgraded.join('、') : I18N.esg.phase1None,
      val7:
        article7Topics.length > 0
          ? article7Topics.join('、')
          : I18N.esg.phase1None,
    });
  }

  return I18N.template(I18N.esg.phase1StatementFreshTemplate, {
    val1: project.companyName,
    val2: String(project.year),
    val3: String(enabledTopics.length),
    val4: String(doubleCount),
    val5:
      article7Topics.length > 0
        ? article7Topics.join('、')
        : I18N.esg.phase1None,
  });
};
