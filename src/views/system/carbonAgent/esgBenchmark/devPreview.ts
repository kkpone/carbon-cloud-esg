import dayjs from 'dayjs';

import {
  buildCrawledPeerReports,
  buildGeneratedBenchmarks,
  buildRecommendedPeers,
} from '@/views/ESG/PreResearch/mockService';
import type { AgentConversationMessage, AgentMessageCard } from '../service';
import { getEsgBenchmarkCard, parsePeerMutationFromText } from './data';
import type {
  EsgBenchmarkDetail,
  EsgBenchmarkRecommendedPeer,
  EsgBenchmarkResultCardData,
  EsgBenchmarkSetupCardData,
} from './types';

export const ESG_BENCHMARK_DEMO_QUERY_KEY = 'esgBenchmarkDemo';

export const isEsgBenchmarkDemoEnabled = (search: string) =>
  new URLSearchParams(search).get(ESG_BENCHMARK_DEMO_QUERY_KEY) === '1';

export const buildDemoSetupCardData = (
  companyName = '华峰精密制造股份有限公司',
  period = '2025',
): EsgBenchmarkSetupCardData => {
  const recommendedPeers: EsgBenchmarkRecommendedPeer[] = buildRecommendedPeers(
    period,
  ).map((peer, idx) => ({
    peerId: peer.id,
    companyId: peer.id,
    name: peer.name,
    tag: peer.tag,
    listingMarket: peer.listingMarket,
    ratingSummary: peer.ratingSummary,
    recommendReason: peer.recommendReason,
    reportFileName: peer.reportFileName,
    selected: idx < 3,
  }));

  return {
    cardType: 'esg_benchmark_setup',
    draftId: 'demo-esg-draft-2025',
    company: {
      companyId: 'demo-self-company',
      name: companyName,
      industry: '精密制造 / 新能源装备',
      listingType: 'A股主板',
      selfReportMatched: {
        fileName: `${companyName}_2024年度ESG报告.pdf`,
        year: '2024',
        source: '巨潮资讯网',
      },
    },
    period,
    availableYears: ['2025', '2024', '2023'],
    recommendedPeers,
    maxPeerCount: 5,
    status: 'pending',
  };
};

export const buildDemoResultCardAndDetail = ({
  companyName,
  period,
  peers,
}: {
  companyName: string;
  period: string;
  peers: Array<{ peerId?: string; id?: string; name: string; tag?: string }>;
}): {
  resultCard: EsgBenchmarkResultCardData;
  detail: EsgBenchmarkDetail;
} => {
  const recommendedMap = new Map(
    buildRecommendedPeers(period).map(item => [item.name, item]),
  );
  const normalizedPeers = peers.map((peer, idx) => {
    const matched = recommendedMap.get(peer.name);
    return {
      id: peer.peerId || peer.id || `demo-peer-${idx + 1}`,
      name: peer.name,
      tag: peer.tag || matched?.tag || '同业对标',
      listingMarket: matched?.listingMarket || 'A股',
      ratingSummary: matched?.ratingSummary || 'Wind ESG A',
      reportFileName:
        matched?.reportFileName || `${peer.name}_${period}年度ESG报告.pdf`,
    };
  });

  const { benchmarkRows, highlightCases } = buildGeneratedBenchmarks({
    companyName,
    peers: normalizedPeers,
  });
  const crawledReports = buildCrawledPeerReports(
    { period, peers: normalizedPeers },
    'done',
  );
  const blindSpots = benchmarkRows.filter(row => row.isPeerBlindSpot);
  const benchmarkId = `demo-esg-bm-${Date.now()}`;

  const detail: EsgBenchmarkDetail = {
    benchmarkId,
    companyName,
    period,
    peers: normalizedPeers,
    benchmarkRows,
    highlightCases,
    crawledReports,
    updatedAt: dayjs().format('YYYY-MM-DD HH:mm'),
  };

  const resultCard: EsgBenchmarkResultCardData = {
    cardType: 'esg_benchmark_result',
    benchmarkId,
    companyName,
    period,
    peers: normalizedPeers,
    summary: {
      totalDimensions: benchmarkRows.length,
      blindSpotCount: blindSpots.length,
      highlightCaseCount: highlightCases.length,
      topFindings: blindSpots
        .slice(0, 3)
        .map(row => `${row.metricName}：${row.aiDiagnosis}`),
    },
    crawledReports,
    benchmarkRows,
    highlightCases,
  };

  return { resultCard, detail };
};

export const createDemoInitialMessages = (): AgentConversationMessage[] => {
  const now = dayjs().format('YYYY-MM-DD HH:mm:ss');
  const setupCardData = buildDemoSetupCardData();
  const setupCard: AgentMessageCard = {
    card: setupCardData as unknown as Record<string, unknown>,
    cardType: 'esg_benchmark_setup',
    messageId: 'demo-msg-setup',
    orderNo: 10,
  };

  return [
    {
      blocks: [],
      cards: [],
      content:
        '帮我做一份华峰精密制造股份有限公司 2025 年度的 ESG 同业对标分析',
      createTime: now,
      id: 'demo-user-1',
      role: 'user',
      toolCalls: [],
    },
    {
      blocks: [
        {
          blockId: 'demo-block-setup',
          blockType: 'markdown',
          content:
            '已识别到 **ESG 同业对标** 需求。我已匹配到主体企业公开 ESG 报告，并按同行业为您筛选了 5 家标杆企业。请在下方卡片确认对标范围，也可直接发消息增删对比企业（例如「添加宁德时代」「去掉直接竞对B」），确认后我将开始多维度矩阵对比分析。',
          messageId: 'demo-msg-setup',
          orderNo: 5,
        },
      ],
      cards: [setupCard],
      content: '',
      createTime: now,
      id: 'demo-msg-setup',
      role: 'assistant',
      toolCalls: [],
    },
  ];
};

const matchesPeerName = (peerName: string, query: string) => {
  const normalizedPeer = peerName.trim().toLowerCase();
  const normalizedQuery = query.trim().toLowerCase();
  if (!normalizedPeer || !normalizedQuery) return false;
  return (
    normalizedPeer === normalizedQuery ||
    normalizedPeer.includes(normalizedQuery) ||
    normalizedQuery.includes(normalizedPeer)
  );
};

const getLatestSetupAndResult = (messages: AgentConversationMessage[]) => {
  let latestSetup: EsgBenchmarkSetupCardData | undefined;
  let latestResult: EsgBenchmarkResultCardData | undefined;
  messages.forEach(message => {
    message.cards.forEach(card => {
      const parsed = getEsgBenchmarkCard(card.card, card.cardType);
      if (!parsed) return;
      if (parsed.type === 'esg_benchmark_setup') {
        latestSetup = parsed.data;
      } else if (parsed.type === 'esg_benchmark_result') {
        latestResult = parsed.data;
      }
    });
  });
  return { latestSetup, latestResult };
};

export const buildDemoConfirmReply = ({
  currentMessages = [],
  displayText,
  formData,
}: {
  currentMessages?: AgentConversationMessage[];
  displayText: string;
  formData: Record<string, unknown>;
}): {
  messages: AgentConversationMessage[];
  detail?: EsgBenchmarkDetail;
} => {
  const now = dayjs().format('YYYY-MM-DD HH:mm:ss');
  const userMsgId = `demo-user-${Date.now()}`;
  const assistantMsgId = `demo-assistant-${Date.now() + 1}`;

  if (formData.esgBenchmarkAction === 'confirm_setup') {
    const companyName =
      typeof formData.companyName === 'string' && formData.companyName.trim()
        ? formData.companyName.trim()
        : '华峰精密制造股份有限公司';
    const period =
      typeof formData.period === 'string' && formData.period.trim()
        ? formData.period.trim()
        : '2025';
    const rawPeers = Array.isArray(formData.peers) ? formData.peers : [];
    const peers = rawPeers
      .map(item =>
        item && typeof item === 'object'
          ? (item as Record<string, unknown>)
          : {},
      )
      .map(item => ({
        peerId: typeof item.peerId === 'string' ? item.peerId : undefined,
        name: typeof item.name === 'string' ? item.name.trim() : '',
        tag: typeof item.tag === 'string' ? item.tag : undefined,
      }))
      .filter(item => item.name);

    const { resultCard, detail } = buildDemoResultCardAndDetail({
      companyName,
      period,
      peers,
    });
    const cardItem: AgentMessageCard = {
      card: resultCard as unknown as Record<string, unknown>,
      cardType: 'esg_benchmark_result',
      messageId: assistantMsgId,
      orderNo: 10,
    };
    return {
      detail,
      messages: [
        {
          blocks: [],
          cards: [],
          content: displayText,
          createTime: now,
          id: userMsgId,
          role: 'user',
          toolCalls: [],
        },
        {
          blocks: [
            {
              blockId: `demo-block-${assistantMsgId}`,
              blockType: 'markdown',
              content: `已完成 **${companyName}** ${period} 年度 ESG 同业对标分析，共覆盖 **${resultCard.summary.totalDimensions} 项对标维度**，识别出 **${resultCard.summary.blindSpotCount} 项重点提升盲区** 与 **${resultCard.summary.highlightCaseCount} 个行业亮点案例**。右侧已自动打开完整矩阵，也可直接发消息添加或删除对比企业（如「添加宁德时代」「去掉直接竞对B」）。`,
              messageId: assistantMsgId,
              orderNo: 5,
            },
          ],
          cards: [cardItem],
          content: '',
          createTime: now,
          id: assistantMsgId,
          role: 'assistant',
          toolCalls: [],
        },
      ],
    };
  }

  const mutation = parsePeerMutationFromText(displayText);
  if (mutation.addNames.length > 0 || mutation.removeNames.length > 0) {
    const { latestSetup, latestResult } =
      getLatestSetupAndResult(currentMessages);
    const actionSummary: string[] = [];
    if (mutation.addNames.length > 0) {
      actionSummary.push(`添加 **${mutation.addNames.join('、')}**`);
    }
    if (mutation.removeNames.length > 0) {
      actionSummary.push(`移除 **${mutation.removeNames.join('、')}**`);
    }

    if (latestResult) {
      const remainingPeers = latestResult.peers.filter(
        peer =>
          !mutation.removeNames.some(query =>
            matchesPeerName(peer.name, query),
          ),
      );
      const nextPeers = [...remainingPeers];
      mutation.addNames.forEach((name, idx) => {
        const exists = nextPeers.some(peer => matchesPeerName(peer.name, name));
        if (!exists && nextPeers.length < 5) {
          nextPeers.push({
            id: `custom-chat-${Date.now()}-${idx}`,
            name,
            tag: '自定义标杆',
          });
        }
      });

      if (nextPeers.length === 0) {
        return {
          messages: [
            {
              blocks: [],
              cards: [],
              content: displayText,
              createTime: now,
              id: userMsgId,
              role: 'user',
              toolCalls: [],
            },
            {
              blocks: [
                {
                  blockId: `demo-block-${assistantMsgId}`,
                  blockType: 'markdown',
                  content:
                    '至少需要保留 1 家对标企业才能生成同业对标矩阵，请补充要保留或新增的对比企业。',
                  messageId: assistantMsgId,
                  orderNo: 5,
                },
              ],
              cards: [],
              content: '',
              createTime: now,
              id: assistantMsgId,
              role: 'assistant',
              toolCalls: [],
            },
          ],
        };
      }

      const { resultCard, detail } = buildDemoResultCardAndDetail({
        companyName: latestResult.companyName,
        period: latestResult.period,
        peers: nextPeers,
      });
      const cardItem: AgentMessageCard = {
        card: resultCard as unknown as Record<string, unknown>,
        cardType: 'esg_benchmark_result',
        messageId: assistantMsgId,
        orderNo: 10,
      };
      return {
        detail,
        messages: [
          {
            blocks: [],
            cards: [],
            content: displayText,
            createTime: now,
            id: userMsgId,
            role: 'user',
            toolCalls: [],
          },
          {
            blocks: [
              {
                blockId: `demo-block-${assistantMsgId}`,
                blockType: 'markdown',
                content: `已为您${actionSummary.join('、')}，并重新生成 **${
                  detail.companyName
                }** ${detail.period} 年度 ESG 同业对标矩阵（当前共 ${
                  detail.peers.length
                } 家对标企业）。右侧预览已同步更新。`,
                messageId: assistantMsgId,
                orderNo: 5,
              },
            ],
            cards: [cardItem],
            content: '',
            createTime: now,
            id: assistantMsgId,
            role: 'assistant',
            toolCalls: [],
          },
        ],
      };
    }

    if (latestSetup) {
      const maxPeerCount = latestSetup.maxPeerCount || 5;
      const nextPeers = latestSetup.recommendedPeers
        .map(peer => ({ ...peer }))
        .filter(
          peer =>
            !mutation.removeNames.some(query =>
              matchesPeerName(peer.name, query),
            ),
        );
      mutation.addNames.forEach((name, idx) => {
        const existing = nextPeers.find(peer =>
          matchesPeerName(peer.name, name),
        );
        if (existing) {
          existing.selected =
            existing.selected ||
            nextPeers.filter(item => item.selected).length < maxPeerCount;
          return;
        }
        const canSelect =
          nextPeers.filter(item => item.selected).length < maxPeerCount;
        nextPeers.push({
          peerId: `custom-chat-${Date.now()}-${idx}`,
          name,
          tag: '对话新增标杆',
          ratingSummary: '已加入对比',
          reportFileName: `${name}_${latestSetup.period}年度ESG报告.pdf`,
          selected: canSelect,
        });
      });

      const nextSetupData: EsgBenchmarkSetupCardData = {
        ...latestSetup,
        draftId: `demo-esg-draft-${Date.now()}`,
        recommendedPeers: nextPeers,
        status: 'pending',
      };
      const setupCardItem: AgentMessageCard = {
        card: nextSetupData as unknown as Record<string, unknown>,
        cardType: 'esg_benchmark_setup',
        messageId: assistantMsgId,
        orderNo: 10,
      };
      return {
        messages: [
          {
            blocks: [],
            cards: [],
            content: displayText,
            createTime: now,
            id: userMsgId,
            role: 'user',
            toolCalls: [],
          },
          {
            blocks: [
              {
                blockId: `demo-block-${assistantMsgId}`,
                blockType: 'markdown',
                content: `已为您${actionSummary.join('、')}。当前已勾选 **${
                  nextPeers.filter(item => item.selected).length
                } 家**对标企业，确认无误后点击下方按钮即可开始对标分析。`,
                messageId: assistantMsgId,
                orderNo: 5,
              },
            ],
            cards: [setupCardItem],
            content: '',
            createTime: now,
            id: assistantMsgId,
            role: 'assistant',
            toolCalls: [],
          },
        ],
      };
    }
  }

  return {
    messages: [
      {
        blocks: [],
        cards: [],
        content: displayText,
        createTime: now,
        id: userMsgId,
        role: 'user',
        toolCalls: [],
      },
      {
        blocks: [
          {
            blockId: `demo-block-${assistantMsgId}`,
            blockType: 'markdown',
            content: [
              '（本地演示模式）已收到您的追问。基于当前同业对标矩阵，建议分三个季度落地：',
              '',
              '1. **Q1 补齐治理与边界**：建立跨部门 ESG 工作组，明确核算边界与关键 KPI 口径。',
              '2. **Q2 推进核心披露与第三方核查**：优先补齐范围一/二温室气体核查及核心议题定量趋势数据。',
              '3. **Q3 形成标杆专题与对外沟通**：对照行业头部做法完善年度特色专题与双语报告披露。',
            ].join('\n'),
            messageId: assistantMsgId,
            orderNo: 5,
          },
        ],
        cards: [],
        content: '',
        createTime: now,
        id: assistantMsgId,
        role: 'assistant',
        toolCalls: [],
      },
    ],
  };
};
