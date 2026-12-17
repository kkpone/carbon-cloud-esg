import { MatrixThresholds, Phase1TopicItem, TopicPillar } from './types';

export interface PeerMatrixPoint {
  code: string;
  name: string;
  pillar: TopicPillar;
  x: number;
  y: number;
}

export interface PeerMatrixProfile {
  id: string;
  companyName: string;
  tag: string;
  reportTitle: string;
  highlight: string;
  thresholds: { x: number; y: number };
  points: PeerMatrixPoint[];
}

export const PEER_MATRIX_PROFILES: PeerMatrixProfile[] = [
  {
    id: 'peer-a',
    companyName: '汇川技术',
    tag: 'A股科创/工控龙头',
    reportTitle: '2025年度可持续发展报告',
    highlight: '气候变化、创新研发、产品碳足迹与供应链居双重重大区首位',
    thresholds: { x: 3.8, y: 3.8 },
    points: [
      {
        code: 'MAT-E-01-CLIMATE',
        name: '应对气候变化',
        pillar: 'E',
        x: 4.82,
        y: 4.78,
      },
      {
        code: 'MAT-E-02-PCF',
        name: '产品碳足迹',
        pillar: 'E',
        x: 4.64,
        y: 4.45,
      },
      {
        code: 'MAT-E-03-ENERGY',
        name: '能源利用与绿色电力',
        pillar: 'E',
        x: 4.35,
        y: 4.32,
      },
      {
        code: 'MAT-E-04-WATER',
        name: '水资源利用',
        pillar: 'E',
        x: 3.05,
        y: 3.92,
      },
      {
        code: 'MAT-E-05-WASTE',
        name: '污染物排放与废弃物处置',
        pillar: 'E',
        x: 3.38,
        y: 4.15,
      },
      {
        code: 'MAT-E-06-BIO',
        name: '生态系统和生物多样性保护',
        pillar: 'E',
        x: 1.85,
        y: 2.05,
      },
      {
        code: 'MAT-S-01-SUPPLY',
        name: '可持续供应链管理',
        pillar: 'S',
        x: 4.58,
        y: 4.48,
      },
      {
        code: 'MAT-S-02-OHS',
        name: '职业健康与安全生产',
        pillar: 'S',
        x: 4.25,
        y: 4.55,
      },
      {
        code: 'MAT-S-03-INNOVATION',
        name: '创新驱动发展',
        pillar: 'S',
        x: 4.9,
        y: 4.22,
      },
      {
        code: 'MAT-S-04-EMPLOYEE',
        name: '员工权益与人才发展',
        pillar: 'S',
        x: 3.95,
        y: 4.28,
      },
      {
        code: 'MAT-S-05-COMMUNITY',
        name: '社会贡献与乡村振兴',
        pillar: 'S',
        x: 2.48,
        y: 3.86,
      },
      {
        code: 'MAT-G-01-GOV',
        name: '可持续发展治理架构',
        pillar: 'G',
        x: 4.46,
        y: 4.4,
      },
      {
        code: 'MAT-G-02-ETHICS',
        name: '反商业贿赂与商业道德',
        pillar: 'G',
        x: 4.22,
        y: 4.12,
      },
      {
        code: 'MAT-G-03-DATA',
        name: '数据安全与客户隐私保护',
        pillar: 'G',
        x: 4.3,
        y: 3.52,
      },
      {
        code: 'MAT-E-07-OFFICE',
        name: '日常绿色办公倡导',
        pillar: 'E',
        x: 1.52,
        y: 1.92,
      },
    ],
  },
  {
    id: 'peer-b',
    companyName: '阳光电源',
    tag: '出海欧盟/零碳标杆',
    reportTitle: '2025年度ESG报告',
    highlight: '突出欧盟CBAM、范围三供应链减碳、绿电替代与安全合规',
    thresholds: { x: 3.75, y: 3.75 },
    points: [
      {
        code: 'MAT-E-01-CLIMATE',
        name: '应对气候变化',
        pillar: 'E',
        x: 4.92,
        y: 4.88,
      },
      {
        code: 'MAT-E-02-PCF',
        name: '产品碳足迹',
        pillar: 'E',
        x: 4.78,
        y: 4.62,
      },
      {
        code: 'MAT-E-03-ENERGY',
        name: '能源利用与绿色电力',
        pillar: 'E',
        x: 4.6,
        y: 4.55,
      },
      {
        code: 'MAT-E-04-WATER',
        name: '水资源利用',
        pillar: 'E',
        x: 3.18,
        y: 4.02,
      },
      {
        code: 'MAT-E-05-WASTE',
        name: '污染物排放与废弃物处置',
        pillar: 'E',
        x: 3.56,
        y: 4.24,
      },
      {
        code: 'MAT-E-06-BIO',
        name: '生态系统和生物多样性保护',
        pillar: 'E',
        x: 2.15,
        y: 2.42,
      },
      {
        code: 'MAT-S-01-SUPPLY',
        name: '可持续供应链管理',
        pillar: 'S',
        x: 4.72,
        y: 4.66,
      },
      {
        code: 'MAT-S-02-OHS',
        name: '职业健康与安全生产',
        pillar: 'S',
        x: 4.4,
        y: 4.72,
      },
      {
        code: 'MAT-S-03-INNOVATION',
        name: '创新驱动发展',
        pillar: 'S',
        x: 4.62,
        y: 3.68,
      },
      {
        code: 'MAT-S-04-EMPLOYEE',
        name: '员工权益与人才发展',
        pillar: 'S',
        x: 3.62,
        y: 4.18,
      },
      {
        code: 'MAT-S-05-COMMUNITY',
        name: '社会贡献与乡村振兴',
        pillar: 'S',
        x: 2.75,
        y: 3.98,
      },
      {
        code: 'MAT-G-01-GOV',
        name: '可持续发展治理架构',
        pillar: 'G',
        x: 4.52,
        y: 4.44,
      },
      {
        code: 'MAT-G-02-ETHICS',
        name: '反商业贿赂与商业道德',
        pillar: 'G',
        x: 4.15,
        y: 4.05,
      },
      {
        code: 'MAT-G-03-DATA',
        name: '数据安全与客户隐私保护',
        pillar: 'G',
        x: 4.05,
        y: 3.28,
      },
      {
        code: 'MAT-E-07-OFFICE',
        name: '日常绿色办公倡导',
        pillar: 'E',
        x: 1.68,
        y: 2.1,
      },
    ],
  },
  {
    id: 'peer-c',
    companyName: '三一重工',
    tag: '大型装备制造/稳健披露',
    reportTitle: '2025年度可持续发展报告',
    highlight: '侧重安全生产、产品质量、绿色智造、合规治理与员工发展',
    thresholds: { x: 3.8, y: 3.8 },
    points: [
      {
        code: 'MAT-E-01-CLIMATE',
        name: '应对气候变化',
        pillar: 'E',
        x: 4.68,
        y: 4.52,
      },
      {
        code: 'MAT-E-02-PCF',
        name: '产品碳足迹',
        pillar: 'E',
        x: 4.18,
        y: 3.95,
      },
      {
        code: 'MAT-E-03-ENERGY',
        name: '能源利用与绿色电力',
        pillar: 'E',
        x: 4.28,
        y: 4.18,
      },
      {
        code: 'MAT-E-04-WATER',
        name: '水资源利用',
        pillar: 'E',
        x: 3.25,
        y: 4.12,
      },
      {
        code: 'MAT-E-05-WASTE',
        name: '污染物排放与废弃物处置',
        pillar: 'E',
        x: 3.72,
        y: 4.35,
      },
      {
        code: 'MAT-E-06-BIO',
        name: '生态系统和生物多样性保护',
        pillar: 'E',
        x: 1.98,
        y: 2.18,
      },
      {
        code: 'MAT-S-01-SUPPLY',
        name: '可持续供应链管理',
        pillar: 'S',
        x: 4.42,
        y: 4.3,
      },
      {
        code: 'MAT-S-02-OHS',
        name: '职业健康与安全生产',
        pillar: 'S',
        x: 4.74,
        y: 4.84,
      },
      {
        code: 'MAT-S-03-INNOVATION',
        name: '创新驱动发展',
        pillar: 'S',
        x: 4.84,
        y: 3.92,
      },
      {
        code: 'MAT-S-04-EMPLOYEE',
        name: '员工权益与人才发展',
        pillar: 'S',
        x: 4.12,
        y: 4.38,
      },
      {
        code: 'MAT-S-05-COMMUNITY',
        name: '社会贡献与乡村振兴',
        pillar: 'S',
        x: 2.9,
        y: 4.06,
      },
      {
        code: 'MAT-G-01-GOV',
        name: '可持续发展治理架构',
        pillar: 'G',
        x: 4.48,
        y: 4.36,
      },
      {
        code: 'MAT-G-02-ETHICS',
        name: '反商业贿赂与商业道德',
        pillar: 'G',
        x: 4.45,
        y: 4.26,
      },
      {
        code: 'MAT-G-03-DATA',
        name: '数据安全与客户隐私保护',
        pillar: 'G',
        x: 3.92,
        y: 3.4,
      },
      {
        code: 'MAT-E-07-OFFICE',
        name: '日常绿色办公倡导',
        pillar: 'E',
        x: 1.75,
        y: 2.02,
      },
    ],
  },
];

const PEER_CODE_ALIASES: Record<string, string> = {
  'MAT-E-05-POLLUTION': 'MAT-E-05-WASTE',
  'MAT-E-09-ENV-COMPLIANCE': 'MAT-E-05-WASTE',
  'MAT-E-08-CIRCULAR': 'MAT-E-03-ENERGY',
  'MAT-S-05-RURAL': 'MAT-S-05-COMMUNITY',
  'MAT-S-06-TECH-ETHICS': 'MAT-S-03-INNOVATION',
  'MAT-S-07-SME': 'MAT-S-01-SUPPLY',
  'MAT-S-08-PRODUCT': 'MAT-S-02-OHS',
  'MAT-G-05-DUE-DILIGENCE': 'MAT-G-01-GOV',
  'MAT-G-06-STAKEHOLDER': 'MAT-G-01-GOV',
  'MAT-G-04-FAIR-COMP': 'MAT-G-02-ETHICS',
  'MAT-HK-A1-EMISSIONS': 'MAT-E-05-WASTE',
  'MAT-HK-A2-RESOURCES': 'MAT-E-03-ENERGY',
  'MAT-HK-A3-ENV-NATURAL': 'MAT-E-06-BIO',
  'MAT-HK-A4-CLIMATE': 'MAT-E-01-CLIMATE',
  'MAT-HK-B1-EMPLOYMENT': 'MAT-S-04-EMPLOYEE',
  'MAT-HK-B2-OHS': 'MAT-S-02-OHS',
  'MAT-HK-B3-TRAINING': 'MAT-S-04-EMPLOYEE',
  'MAT-HK-B4-LABOR': 'MAT-S-04-EMPLOYEE',
  'MAT-HK-B5-SUPPLY': 'MAT-S-01-SUPPLY',
  'MAT-HK-B6-PRODUCT': 'MAT-S-03-INNOVATION',
  'MAT-HK-B7-ETHICS': 'MAT-G-02-ETHICS',
  'MAT-HK-B8-COMMUNITY': 'MAT-S-05-COMMUNITY',
  'MAT-E-10-CHEM': 'MAT-E-05-WASTE',
  'MAT-G-06-IP': 'MAT-S-03-INNOVATION',
  'MAT-G-05-RISK': 'MAT-G-01-GOV',
};

const findPeerPoint = (
  peer: PeerMatrixProfile,
  topic: Pick<Phase1TopicItem, 'code' | 'name'>,
): PeerMatrixPoint | undefined => {
  const direct = peer.points.find(
    p => p.code === topic.code || p.name === topic.name,
  );
  if (direct) return direct;
  const aliasCode = PEER_CODE_ALIASES[topic.code];
  return aliasCode ? peer.points.find(p => p.code === aliasCode) : undefined;
};

export const applyPeerMatrixToTopics = (
  topics: Phase1TopicItem[],
  peer: PeerMatrixProfile,
  scoreScale: 5 | 10,
): { topics: Phase1TopicItem[]; thresholds: Partial<MatrixThresholds> } => {
  const ratio = scoreScale / 5;
  const nextTopics = topics.map(topic => {
    const matched = findPeerPoint(peer, topic);
    if (!matched) return topic;
    return {
      ...topic,
      financialScore: Number((matched.x * ratio).toFixed(2)),
      impactScore: Number((matched.y * ratio).toFixed(2)),
      aiSuggestion: topic.aiSuggestion
        ? { ...topic.aiSuggestion, status: 'accepted' as const }
        : undefined,
    };
  });
  return {
    topics: nextTopics,
    thresholds: {
      x: Number((peer.thresholds.x * ratio).toFixed(2)),
      y: Number((peer.thresholds.y * ratio).toFixed(2)),
    },
  };
};

export const synthesizeMatrixFromPeers = (
  topics: Phase1TopicItem[],
  peers: PeerMatrixProfile[],
  scoreScale: 5 | 10,
): Phase1TopicItem[] => {
  const ratio = scoreScale / 5;
  return topics.map(topic => {
    const matchedList = peers
      .map(peer => findPeerPoint(peer, topic))
      .filter((p): p is PeerMatrixPoint => Boolean(p));

    if (matchedList.length === 0) return topic;

    const avgX =
      matchedList.reduce((sum, p) => sum + p.x, 0) / matchedList.length;
    const avgY =
      matchedList.reduce((sum, p) => sum + p.y, 0) / matchedList.length;

    const selfWeight = topic.aiSuggestion ? 0.35 : 0.25;
    const selfX = topic.aiSuggestion
      ? topic.aiSuggestion.suggestedX / ratio
      : topic.financialScore / ratio;
    const selfY = topic.aiSuggestion
      ? topic.aiSuggestion.suggestedY / ratio
      : topic.impactScore / ratio;

    const finalX = Number(
      ((avgX * (1 - selfWeight) + selfX * selfWeight) * ratio).toFixed(2),
    );
    const finalY = Number(
      ((avgY * (1 - selfWeight) + selfY * selfWeight) * ratio).toFixed(2),
    );

    return {
      ...topic,
      financialScore: Math.min(scoreScale, Math.max(0.2, finalX)),
      impactScore: Math.min(scoreScale, Math.max(0.2, finalY)),
      aiSuggestion: topic.aiSuggestion
        ? { ...topic.aiSuggestion, status: 'accepted' as const }
        : undefined,
    };
  });
};
