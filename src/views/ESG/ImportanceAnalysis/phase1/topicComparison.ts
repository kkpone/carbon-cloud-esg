import I18N from '@src/lang/I18N';

import {
  ListingMarketType,
  Phase1AnalysisProject,
  Phase1TopicItem,
  PriorYearTopicItem,
  TopicComparisonChangeType,
  TopicComparisonInfo,
  TopicPillar,
} from './types';

const CIRCLED_NUMS = [
  '①',
  '②',
  '③',
  '④',
  '⑤',
  '⑥',
  '⑦',
  '⑧',
  '⑨',
  '⑩',
  '⑪',
  '⑫',
  '⑬',
  '⑭',
  '⑮',
  '⑯',
  '⑰',
  '⑱',
  '⑲',
  '⑳',
  '㉑',
  '㉒',
  '㉓',
  '㉔',
  '㉕',
  '㉖',
  '㉗',
  '㉘',
  '㉙',
  '㉚',
];

export const formatCircledOrder = (orderNum: number): string => {
  if (orderNum >= 1 && orderNum <= CIRCLED_NUMS.length) {
    return CIRCLED_NUMS[orderNum - 1];
  }
  return `(${orderNum})`;
};

const getExchangeLabel = (market: ListingMarketType): string => {
  if (market === 'hkex') return '港交所 ESG 指引';
  if (market === 'a_plus_h') return '沪深北交易所 / 港交所指引';
  if (market === 'us_stock') return 'SEC / SASB 披露要求';
  if (market === 'eu_market') return 'EU CSRD / ESRS';
  if (market === 'non_listed') return '财政部可持续披露基本准则';
  return '上交所 / 深交所指引';
};

interface PresetComparisonRule {
  changeType: TopicComparisonChangeType;
  linkedPriorNames?: string[];
  changeSummary?: string;
  benchmarkBasis: string[];
}

const CODE_COMPARISON_PRESETS: Record<string, PresetComparisonRule> = {
  'MAT-E-01-CLIMATE': {
    changeType: 'merge',
    linkedPriorNames: ['温室气体排放管理'],
    changeSummary: '分别披露减缓目标与进展、物理风险及适应措施。',
    benchmarkBasis: [
      'CSA（气候转型与物理风险）',
      '上交所（应对气候变化披露要求）',
      '汇川技术、阳光电源（气候变化减缓与适应）',
    ],
  },
  'MAT-E-05-POLLUTION': {
    changeType: 'add',
    changeSummary:
      '上年报告正文已有零散披露，建议独立列项，集中呈现排放量及治理成效。',
    benchmarkBasis: [
      'MSCI（有毒排放与废弃物管理）',
      'CSA（废弃物与污染物）',
      'EcoVadis（原料、化学品、废弃物）',
    ],
  },
  'MAT-E-05-WASTE': {
    changeType: 'keep',
    benchmarkBasis: [
      'CSA（废弃物与污染物）',
      '上交所（废弃物处理）',
      '阳光电源、隆基绿能（固废及危废合规处置）',
    ],
  },
  'MAT-E-06-BIO': {
    changeType: 'keep',
    benchmarkBasis: [
      'MSCI（生物多样性与土地利用）',
      'SASB（产品设计与生命周期中的生态影响）',
      '上交所（生态系统和生物多样性保护）',
    ],
  },
  'MAT-E-09-ENV-COMPLIANCE': {
    changeType: 'keep',
    benchmarkBasis: [
      'CSA（环境政策与管理）',
      '上交所（环境合规管理）',
    ],
  },
  'MAT-E-03-ENERGY': {
    changeType: 'keep',
    benchmarkBasis: [
      'CSA（能源）、EcoVadis（能源消耗和温室气体）',
      '汇川技术（能源管理）、阳光电源（清洁能源利用）',
    ],
  },
  'MAT-E-04-WATER': {
    changeType: 'keep',
    benchmarkBasis: [
      'CSA、EcoVadis（水资源）',
      '上交所（水资源利用）',
      '隆基绿能（水资源循环利用）',
    ],
  },
  'MAT-E-08-CIRCULAR': {
    changeType: 'rename_optimize',
    linkedPriorNames: ['循环经济'],
    changeSummary: '扩展至材料效率、绿色生态设计、运维延寿及退役回收全生命周期。',
    benchmarkBasis: [
      'SASB（产品设计与生命周期管理、材料采购和效率）',
      'CSA（可持续原材料）',
      '上交所（循环经济）',
    ],
  },
  'MAT-E-02-PCF': {
    changeType: 'add',
    changeSummary:
      '响应欧盟电池法与 CBAM 碳关税要求，新增独立议题披露核心产品碳足迹核查进展。',
    benchmarkBasis: [
      'EU CBAM / ISO 14067（产品碳足迹）',
      'SASB（产品生命周期碳排放）',
      '阳光电源、汇川技术（低碳产品认证）',
    ],
  },
  'MAT-E-10-CHEM': {
    changeType: 'keep',
    benchmarkBasis: [
      'EcoVadis（化学品安全管理）',
      'SASB（有害物质管控与合规）',
    ],
  },
  'MAT-S-05-RURAL': {
    changeType: 'keep',
    benchmarkBasis: [
      '上交所（乡村振兴）',
      '上年 ESG 报告（产业帮扶与乡村振兴实践）',
    ],
  },
  'MAT-S-05-COMMUNITY': {
    changeType: 'merge',
    linkedPriorNames: ['公益活动', '社区共建'],
    changeSummary: '统一披露公益投入、受益群体覆盖及社区共建成效。',
    benchmarkBasis: [
      '上交所（社会贡献）',
      '汇川技术（社会公益）、阳光电源（社区关系）',
    ],
  },
  'MAT-S-03-INNOVATION': {
    changeType: 'keep',
    benchmarkBasis: [
      'CSA（创新管理与研发投入）',
      '上交所（创新驱动）',
      '汇川技术、阳光电源（研发创新与智能制造）',
    ],
  },
  'MAT-S-06-TECH-ETHICS': {
    changeType: 'add',
    changeSummary: '结合数字化与 AI 应用加速趋势，补充科技伦理治理与合规评估机制披露。',
    benchmarkBasis: [
      'CSA（负责任的人工智能）',
      '上交所（科技伦理）',
    ],
  },
  'MAT-S-01-SUPPLY': {
    changeType: 'rename_optimize',
    linkedPriorNames: ['可持续采购'],
    changeSummary: '扩展至供应链安全、关键材料溯源与供应商 ESG 审核整改。',
    benchmarkBasis: [
      'CSA（供应链管理）、SASB（材料采购和效率）',
      'EcoVadis（可持续采购）',
      '上交所（供应链安全）',
    ],
  },
  'MAT-S-07-SME': {
    changeType: 'keep',
    benchmarkBasis: [
      '上交所（平等对待中小企业）',
      'EcoVadis（包容性采购与供应商反歧视）',
    ],
  },
  'MAT-S-08-PRODUCT': {
    changeType: 'keep',
    benchmarkBasis: [
      'CSA（产品与服务质量及安全）',
      'EcoVadis（顾客健康与安全）',
      '上交所（产品和服务安全与质量）',
    ],
  },
  'MAT-G-03-DATA': {
    changeType: 'keep',
    benchmarkBasis: [
      'CSA（信息安全）、EcoVadis（负责任信息管理）',
      '上交所（数据安全与客户隐私保护）',
    ],
  },
  'MAT-S-04-EMPLOYEE': {
    changeType: 'merge',
    linkedPriorNames: ['员工关怀', '员工薪酬福利'],
    changeSummary: '合并员工权益、多元化平等机会、职业健康与培训发展，统一披露体系指标。',
    benchmarkBasis: [
      'MSCI（劳工管理、人力资源发展）、CSA（劳工实践）',
      'EcoVadis（工作条件、员工健康与安全）',
      '上交所（员工）',
    ],
  },
  'MAT-G-05-DUE-DILIGENCE': {
    changeType: 'keep',
    benchmarkBasis: [
      '上交所（尽职调查）',
      'EcoVadis（劳工与人权相关尽职调查）',
    ],
  },
  'MAT-G-06-STAKEHOLDER': {
    changeType: 'keep',
    benchmarkBasis: [
      '上交所（利益相关方沟通）',
      '上年 ESG 报告（利益相关方常态化沟通机制）',
    ],
  },
  'MAT-G-02-ETHICS': {
    changeType: 'keep',
    benchmarkBasis: [
      'MSCI（企业行为）、CSA（公司治理与商业道德）',
      'EcoVadis（商业道德）、上交所（反商业贿赂及反贪污）',
    ],
  },
  'MAT-G-04-FAIR-COMP': {
    changeType: 'keep',
    benchmarkBasis: [
      'CSA（商业道德与公平竞争）',
      '上交所（反不正当竞争）',
    ],
  },
  'MAT-G-06-IP': {
    changeType: 'keep',
    benchmarkBasis: [
      'SASB（知识产权保护）',
      '行业标杆企业（核心技术与专利合规管理）',
    ],
  },
};

export const buildDefaultPriorYearTopics = (
  topics: Phase1TopicItem[],
): PriorYearTopicItem[] => {
  const list: PriorYearTopicItem[] = [];
  let order = 1;
  const pushUnique = (name: string, pillar: TopicPillar, id: string) => {
    if (list.some(item => item.name === name)) return;
    list.push({ id, orderNum: order, name, pillar });
    order += 1;
  };

  topics.forEach(topic => {
    const preset = CODE_COMPARISON_PRESETS[topic.code];
    if (preset?.changeType === 'add') {
      return;
    }
    if (
      preset?.changeType === 'rename_optimize' &&
      preset.linkedPriorNames?.length
    ) {
      preset.linkedPriorNames.forEach((oldName, idx) => {
        pushUnique(
          oldName,
          topic.pillar,
          `prior-${topic.code.toLowerCase()}-${idx}`,
        );
      });
      return;
    }
    pushUnique(topic.name, topic.pillar, `prior-${topic.code.toLowerCase()}`);
    if (preset?.changeType === 'merge' && preset.linkedPriorNames?.length) {
      preset.linkedPriorNames.forEach((extraName, idx) => {
        pushUnique(
          extraName,
          topic.pillar,
          `prior-${topic.code.toLowerCase()}-merge-${idx}`,
        );
      });
    }
  });

  if (topics.length >= 6) {
    pushUnique('绿色办公与低碳出行', 'E', 'prior-legacy-green-office');
  }

  return list;
};

const buildFallbackBasis = (
  topic: Phase1TopicItem,
  market: ListingMarketType,
): string[] => {
  const basis: string[] = [];
  if (topic.isStatutoryBase || topic.sourceTags.includes('exchange_mandatory')) {
    basis.push(`${getExchangeLabel(market)}（${topic.name}）`);
  }
  if (topic.sourceTags.includes('sasb')) {
    basis.push(`SASB / 评级框架（${topic.name}）`);
  }
  if (topic.sourceTags.includes('peer_high_freq')) {
    basis.push(`同业对标企业高频议题（${topic.name}）`);
  }
  if (topic.sourceTags.includes('prior_report')) {
    basis.push(`上年 ESG 报告（${topic.name}）`);
  }
  if (basis.length === 0) {
    basis.push(`企业管理重点与利益相关方关注（${topic.name}）`);
  }
  return basis;
};

export const generateTopicComparisonForProject = (
  project: Phase1AnalysisProject,
  priorTopicsInput?: PriorYearTopicItem[],
): {
  topics: Phase1TopicItem[];
  priorYearTopics: PriorYearTopicItem[];
  removedTopicReasons: Record<string, string>;
} => {
  let priorTopics: PriorYearTopicItem[];
  if (priorTopicsInput && priorTopicsInput.length > 0) {
    priorTopics = priorTopicsInput;
  } else if (project.priorYearTopics && project.priorYearTopics.length > 0) {
    priorTopics = project.priorYearTopics;
  } else {
    priorTopics = buildDefaultPriorYearTopics(project.topics);
  }

  const findPriorByName = (name: string) =>
    priorTopics.find(
      p => p.name.trim() === name.trim() || p.name.includes(name.trim()),
    );

  const nextTopics = project.topics.map(topic => {
    const preset = CODE_COMPARISON_PRESETS[topic.code];
    const exactPrior = findPriorByName(topic.name);

    if (preset) {
      const linkedIds: string[] = [];
      if (preset.changeType === 'merge' && exactPrior) {
        linkedIds.push(exactPrior.id);
      }
      if (preset.linkedPriorNames) {
        preset.linkedPriorNames.forEach(pName => {
          const matched = findPriorByName(pName);
          if (matched && !linkedIds.includes(matched.id)) {
            linkedIds.push(matched.id);
          }
        });
      }
      if (preset.changeType === 'keep' && exactPrior) {
        linkedIds.push(exactPrior.id);
      }

      const comparison: TopicComparisonInfo = {
        changeType: preset.changeType,
        linkedPriorTopicIds: linkedIds,
        changeSummary: preset.changeSummary,
        benchmarkBasis: [...preset.benchmarkBasis],
      };
      return {
        ...topic,
        comparison,
      };
    }

    if (exactPrior) {
      return {
        ...topic,
        comparison: {
          changeType: 'keep' as const,
          linkedPriorTopicIds: [exactPrior.id],
          benchmarkBasis: buildFallbackBasis(topic, project.listingMarket),
        },
      };
    }

    return {
      ...topic,
      comparison: {
        changeType: 'add' as const,
        linkedPriorTopicIds: [],
        changeSummary: `结合 ${project.year} 年度监管披露与行业关注重点新增列项。`,
        benchmarkBasis: buildFallbackBasis(topic, project.listingMarket),
      },
    };
  });

  const nextRemovedReasons: Record<string, string> = {
    ...(project.removedTopicReasons || {}),
  };
  if (
    priorTopics.some(p => p.id === 'prior-legacy-green-office') &&
    !nextRemovedReasons['prior-legacy-green-office']
  ) {
    nextRemovedReasons['prior-legacy-green-office'] =
      '影响力较低且已纳入日常运营能耗管理，本年度不再单独列为重要性议题。';
  }

  return {
    topics: nextTopics,
    priorYearTopics: priorTopics,
    removedTopicReasons: nextRemovedReasons,
  };
};

export const getRemovedPriorYearTopics = (
  priorYearTopics: PriorYearTopicItem[] = [],
  currentTopics: Phase1TopicItem[] = [],
): PriorYearTopicItem[] => {
  const activeTopics = currentTopics.filter(t => t.enabled);
  const coveredPriorIds = new Set<string>();
  const currentNames = new Set(activeTopics.map(t => t.name.trim()));

  activeTopics.forEach(topic => {
    topic.comparison?.linkedPriorTopicIds?.forEach(id =>
      coveredPriorIds.add(id),
    );
  });

  return priorYearTopics.filter(
    prior =>
      !coveredPriorIds.has(prior.id) && !currentNames.has(prior.name.trim()),
  );
};

export const formatLinkedPriorSummary = (
  changeType: TopicComparisonChangeType,
  linkedPriorTopicIds: string[] = [],
  priorYearTopics: PriorYearTopicItem[] = [],
  currentTopicName?: string,
): string => {
  if (linkedPriorTopicIds.length === 0) return '';
  const priorMap = new Map(priorYearTopics.map(p => [p.id, p]));
  const linkedItems = linkedPriorTopicIds
    .map(id => priorMap.get(id))
    .filter((item): item is PriorYearTopicItem => Boolean(item));
  if (linkedItems.length === 0) return '';

  if (changeType === 'merge') {
    const extras = linkedItems.filter(
      item => !currentTopicName || item.name.trim() !== currentTopicName.trim(),
    );
    const displayList = extras.length > 0 ? extras : linkedItems;
    const joined = displayList
      .map(item => `${formatCircledOrder(item.orderNum)}“${item.name}”`)
      .join('、');
    return I18N.template(I18N.esg.phase1CompMergePrefix, { val1: joined });
  }

  if (changeType === 'rename_optimize') {
    const joined = linkedItems
      .map(item => `${formatCircledOrder(item.orderNum)}“${item.name}”`)
      .join('、');
    return I18N.template(I18N.esg.phase1CompRenamePrefix, { val1: joined });
  }

  return '';
};

export const getChangeTypeLabel = (
  changeType: TopicComparisonChangeType,
): string => {
  const map: Record<TopicComparisonChangeType, string> = {
    keep: I18N.esg.phase1CompChangeKeep,
    merge: I18N.esg.phase1CompChangeMerge,
    rename_optimize: I18N.esg.phase1CompChangeRename,
    add: I18N.esg.phase1CompChangeAdd,
  };
  return map[changeType];
};

export const getChangeTypeTagColor = (
  changeType: TopicComparisonChangeType,
): string => {
  const map: Record<TopicComparisonChangeType, string> = {
    keep: 'default',
    merge: 'blue',
    rename_optimize: 'gold',
    add: 'green',
  };
  return map[changeType];
};
