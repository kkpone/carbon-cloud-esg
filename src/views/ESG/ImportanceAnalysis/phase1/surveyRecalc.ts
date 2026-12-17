import dayjs from 'dayjs';

import {
  MatrixThresholds,
  Phase1AnalysisProject,
  Phase1TopicItem,
  SurveyCleaningRules,
  SurveyResponseRecord,
  SurveyResponseTopicScore,
  TopicPillar,
} from './types';

const PILLAR_ORDER: Record<TopicPillar, number> = {
  E: 1,
  S: 2,
  G: 3,
};

const clampScore = (val: number, maxVal: number): number =>
  Number(Math.min(maxVal, Math.max(0.2, val)).toFixed(2));

export const sortTopicsByEsgRule = (
  topics: Phase1TopicItem[],
): Phase1TopicItem[] =>
  [...topics]
    .sort((a, b) => {
      const pDiff = PILLAR_ORDER[a.pillar] - PILLAR_ORDER[b.pillar];
      if (pDiff !== 0) return pDiff;
      if (a.isStatutoryBase !== b.isStatutoryBase) {
        return a.isStatutoryBase ? -1 : 1;
      }
      return a.orderNum - b.orderNum;
    })
    .map((item, idx) => ({ ...item, orderNum: idx + 1 }));

const hashString = (input: string): number => {
  let hash = 0;
  for (let i = 0; i < input.length; i += 1) {
    hash = (hash * 31 + input.charCodeAt(i)) % 10000;
  }
  return hash;
};

export const buildDeterministicTopicScores = (
  record: SurveyResponseRecord,
  topics: Phase1TopicItem[],
  scale: 5 | 10,
): SurveyResponseTopicScore[] => {
  if (record.topicScores && record.topicScores.length > 0) {
    return record.topicScores;
  }
  const seed = hashString(record.id + record.respondentCode);
  return topics.map((topic, idx) => {
    if (!record.valid) {
      const flat = scale === 10 ? 6 : 3;
      return {
        topicId: topic.id,
        financialScore: flat,
        impactScore: flat,
      };
    }
    const baseFin = Math.round(
      Math.min(scale, Math.max(1, topic.initialFinancialScore || topic.financialScore)),
    );
    const baseImp = Math.round(
      Math.min(scale, Math.max(1, topic.initialImpactScore || topic.impactScore)),
    );
    const deltaFin = ((seed + idx * 7) % 3) - 1;
    const deltaImp = ((seed + idx * 11) % 3) - 1;
    return {
      topicId: topic.id,
      financialScore: Math.min(scale, Math.max(1, baseFin + deltaFin)),
      impactScore: Math.min(scale, Math.max(1, baseImp + deltaImp)),
    };
  });
};

/**
 * PRD 6.2: Filter invalid responses -> group by stakeholder role -> average per role
 * -> weighted sum with financialWeight / impactWeight (auto-renormalizing over active roles).
 */
export const recalculateTopicsFromSurvey = (
  project: Phase1AnalysisProject,
  applyToFinal = false,
): Phase1TopicItem[] => {
  const { survey } = project;
  if (!survey) {
    return project.topics;
  }
  const validResponses = survey.responses.filter(r => r.valid);
  if (validResponses.length === 0) {
    return project.topics.map(topic => ({ ...topic, surveyScore: undefined }));
  }

  const enabledTopics = project.topics.filter(t => t.enabled);
  const roleWeightMap = new Map(
    survey.roles.map(r => [
      r.id,
      { fin: Math.max(0, r.financialWeight), imp: Math.max(0, r.impactWeight) },
    ]),
  );

  // Build score lookup per response
  const respScoreMap = new Map<string, Map<string, SurveyResponseTopicScore>>();
  validResponses.forEach(resp => {
    const scores = buildDeterministicTopicScores(
      resp,
      enabledTopics,
      project.scoreScale,
    );
    respScoreMap.set(
      resp.id,
      new Map(scores.map(item => [item.topicId, item])),
    );
  });

  // Group valid responses by roleId
  const byRole = new Map<string, SurveyResponseRecord[]>();
  validResponses.forEach(resp => {
    const arr = byRole.get(resp.roleId) || [];
    arr.push(resp);
    byRole.set(resp.roleId, arr);
  });

  return project.topics.map(topic => {
    if (!topic.enabled) return topic;

    let finNumerator = 0;
    let finWeightSum = 0;
    let impNumerator = 0;
    let impWeightSum = 0;

    byRole.forEach((records, roleId) => {
      const weights = roleWeightMap.get(roleId) || { fin: 10, imp: 10 };
      let roleFinSum = 0;
      let roleFinCount = 0;
      let roleImpSum = 0;
      let roleImpCount = 0;

      records.forEach(rec => {
        const s = respScoreMap.get(rec.id)?.get(topic.id);
        if (!s) return;
        roleFinSum += s.financialScore;
        roleFinCount += 1;
        roleImpSum += s.impactScore;
        roleImpCount += 1;
      });

      if (roleFinCount > 0 && weights.fin > 0) {
        finNumerator += (roleFinSum / roleFinCount) * weights.fin;
        finWeightSum += weights.fin;
      }
      if (roleImpCount > 0 && weights.imp > 0) {
        impNumerator += (roleImpSum / roleImpCount) * weights.imp;
        impWeightSum += weights.imp;
      }
    });

    const nextFin =
      finWeightSum > 0
        ? clampScore(finNumerator / finWeightSum, project.scoreScale)
        : topic.financialScore;
    const nextImp =
      impWeightSum > 0
        ? clampScore(impNumerator / impWeightSum, project.scoreScale)
        : topic.impactScore;

    return {
      ...topic,
      surveyScore: { x: nextFin, y: nextImp },
      ...(applyToFinal
        ? { financialScore: nextFin, impactScore: nextImp }
        : {}),
    };
  });
};

/**
 * PRD 6.4: Synchronously rescale thresholds, scores, and prevYear baselines when switching 5/10 scale.
 */
export const rescaleProjectForScoreScale = (
  project: Phase1AnalysisProject,
  nextScale: 5 | 10,
): Phase1AnalysisProject => {
  if (project.scoreScale === nextScale) {
    return project;
  }
  const ratio = nextScale / project.scoreScale;
  const scaleVal = (v: number) => clampScore(v * ratio, nextScale);

  const nextThresholds: MatrixThresholds = {
    x: scaleVal(project.thresholds.x),
    y: scaleVal(project.thresholds.y),
    nineGridXLow: scaleVal(project.thresholds.nineGridXLow),
    nineGridXHigh: scaleVal(project.thresholds.nineGridXHigh),
    nineGridYLow: scaleVal(project.thresholds.nineGridYLow),
    nineGridYHigh: scaleVal(project.thresholds.nineGridYHigh),
  };

  const nextTopics: Phase1TopicItem[] = project.topics.map(t => ({
    ...t,
    financialScore: scaleVal(t.financialScore),
    impactScore: scaleVal(t.impactScore),
    initialFinancialScore: scaleVal(t.initialFinancialScore),
    initialImpactScore: scaleVal(t.initialImpactScore),
    aiScore: t.aiScore
      ? { x: scaleVal(t.aiScore.x), y: scaleVal(t.aiScore.y) }
      : undefined,
    surveyScore: t.surveyScore
      ? { x: scaleVal(t.surveyScore.x), y: scaleVal(t.surveyScore.y) }
      : undefined,
    prevYear: t.prevYear
      ? {
          ...t.prevYear,
          x: scaleVal(t.prevYear.x),
          y: scaleVal(t.prevYear.y),
        }
      : undefined,
    aiSuggestion: t.aiSuggestion
      ? {
          ...t.aiSuggestion,
          suggestedX: scaleVal(t.aiSuggestion.suggestedX),
          suggestedY: scaleVal(t.aiSuggestion.suggestedY),
        }
      : undefined,
  }));

  const nextSurvey = project.survey
    ? {
        ...project.survey,
        responses: project.survey.responses.map(r => ({
          ...r,
          topicScores: r.topicScores?.map(s => ({
            ...s,
            financialScore: Math.min(
              nextScale,
              Math.max(1, Math.round(s.financialScore * ratio)),
            ),
            impactScore: Math.min(
              nextScale,
              Math.max(1, Math.round(s.impactScore * ratio)),
            ),
          })),
        })),
      }
    : undefined;

  return {
    ...project,
    scoreScale: nextScale,
    thresholds: nextThresholds,
    topics: nextTopics,
    survey: nextSurvey,
  };
};

export const DEFAULT_CLEANING_RULES: SurveyCleaningRules = {
  minDurationEnabled: true,
  minDurationSec: 45,
  straightLineEnabled: true,
  exemptExecStraightLine: true,
  duplicateWindowEnabled: true,
  duplicateWindowMin: 5,
  maxIpSubmitsEnabled: true,
  maxIpSubmits: 3,
  missingRateEnabled: true,
  maxMissingRatePct: 20,
  minRoleSampleEnabled: true,
  minRoleSampleCount: 3,
};

export interface CleaningReasonMessages {
  minDuration: (sec: number) => string;
  straightLine: () => string;
  duplicate: (mins: number) => string;
  maxIpSubmits?: (limit: number) => string;
  missing: (pct: number) => string;
}

const isExecRole = (roleId: string, roleName: string): boolean =>
  roleId === 'role-exec' || /董事|高管|高级管理|Executive|Board/i.test(roleName);

const checkStraightLine = (record: SurveyResponseRecord): boolean => {
  if (typeof record.isStraightLine === 'boolean') {
    return record.isStraightLine;
  }
  if (record.topicScores && record.topicScores.length > 1) {
    const first = record.topicScores[0];
    return record.topicScores.every(
      s =>
        s.financialScore === first.financialScore &&
        s.impactScore === first.impactScore,
    );
  }
  return false;
};

export const applySurveyCleaningRules = (
  responses: SurveyResponseRecord[],
  rules: SurveyCleaningRules,
  messages: CleaningReasonMessages,
): SurveyResponseRecord[] => {
  const duplicateIds = new Set<string>();
  const ipLimitIds = new Set<string>();
  if (rules.duplicateWindowEnabled && rules.duplicateWindowMin > 0) {
    const byIp = new Map<string, SurveyResponseRecord[]>();
    responses.forEach(r => {
      if (!r.submitIp) return;
      const list = byIp.get(r.submitIp) || [];
      list.push(r);
      byIp.set(r.submitIp, list);
    });
    byIp.forEach(list => {
      if (list.length < 2) return;
      const sorted = [...list].sort(
        (a, b) => dayjs(b.submittedAt).valueOf() - dayjs(a.submittedAt).valueOf(),
      );
      for (let i = 1; i < sorted.length; i += 1) {
        const latestTime = dayjs(sorted[i - 1].submittedAt).valueOf();
        const currTime = dayjs(sorted[i].submittedAt).valueOf();
        const diffMin = Math.abs(latestTime - currTime) / 60000;
        if (diffMin <= rules.duplicateWindowMin) {
          duplicateIds.add(sorted[i].id);
        }
      }
    });
  }

  const ipLimit = rules.maxIpSubmits ?? 3;
  if (rules.maxIpSubmitsEnabled && ipLimit > 0) {
    const byIp = new Map<string, SurveyResponseRecord[]>();
    responses.forEach(r => {
      if (!r.submitIp) return;
      const list = byIp.get(r.submitIp) || [];
      list.push(r);
      byIp.set(r.submitIp, list);
    });
    byIp.forEach(list => {
      if (list.length <= ipLimit) return;
      const sorted = [...list].sort(
        (a, b) => dayjs(b.submittedAt).valueOf() - dayjs(a.submittedAt).valueOf(),
      );
      for (let i = ipLimit; i < sorted.length; i += 1) {
        ipLimitIds.add(sorted[i].id);
      }
    });
  }

  return responses.map(record => {
    const reasons: string[] = [];

    if (rules.minDurationEnabled && record.durationSec < rules.minDurationSec) {
      reasons.push(messages.minDuration(rules.minDurationSec));
    }

    if (rules.straightLineEnabled && checkStraightLine(record)) {
      const exempt =
        rules.exemptExecStraightLine &&
        isExecRole(record.roleId, record.roleName);
      if (!exempt) {
        reasons.push(messages.straightLine());
      }
    }

    if (duplicateIds.has(record.id)) {
      reasons.push(messages.duplicate(rules.duplicateWindowMin));
    }

    if (ipLimitIds.has(record.id) && messages.maxIpSubmits) {
      reasons.push(messages.maxIpSubmits(ipLimit));
    }

    if (rules.missingRateEnabled) {
      const missingRole = !record.roleId;
      const missingRate = record.missingRatePct ?? 0;
      if (missingRole || missingRate > rules.maxMissingRatePct) {
        reasons.push(messages.missing(rules.maxMissingRatePct));
      }
    }

    if (reasons.length > 0) {
      return {
        ...record,
        valid: false,
        invalidReason: reasons[0],
      };
    }

    return {
      ...record,
      valid: true,
      invalidReason: undefined,
    };
  });
};
