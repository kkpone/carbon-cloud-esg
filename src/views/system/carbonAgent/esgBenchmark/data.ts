import dayjs from 'dayjs';

import type {
  BenchmarkEsgPillar,
  BenchmarkHighlightCaseItem,
  BenchmarkPeerItem,
  BenchmarkReportSourceItem,
  BenchmarkRowItem,
} from '@/views/ESG/components/PeerBenchmarkMatrix/types';
import type { AgentMessageCard } from '../service';
import type {
  EsgBenchmarkDetail,
  EsgBenchmarkRecommendedPeer,
  EsgBenchmarkResultCardData,
  EsgBenchmarkSetupCardData,
  ParsedEsgBenchmarkCard,
} from './types';

const asRecord = (value: unknown): Record<string, unknown> =>
  value !== null && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};

const getString = (value: unknown): string => {
  if (typeof value === 'string') return value.trim();
  if (typeof value === 'number' && Number.isFinite(value)) return String(value);
  return '';
};

const getOptionalString = (value: unknown): string | undefined => {
  const text = getString(value);
  return text || undefined;
};

const getPositiveInt = (value: unknown, fallback: number): number => {
  const num = Number(value);
  return Number.isInteger(num) && num > 0 ? num : fallback;
};

const getNonNegativeInt = (value: unknown, fallback: number): number => {
  const num = Number(value);
  return Number.isInteger(num) && num >= 0 ? num : fallback;
};

const normalizePillar = (value: unknown): BenchmarkEsgPillar => {
  const text = getString(value).toUpperCase();
  if (text === 'S' || text === 'G') return text;
  return 'E';
};

export const normalizeBenchmarkPeers = (
  value: unknown,
): BenchmarkPeerItem[] => {
  if (!Array.isArray(value)) return [];
  return value
    .map((item, index) => {
      const row = asRecord(item);
      const name = getString(row.name || row.companyName);
      if (!name) return null;
      return {
        id:
          getString(row.id || row.peerId || row.companyId) ||
          `peer-${index + 1}`,
        name,
        tag: getOptionalString(row.tag),
        listingMarket: getOptionalString(row.listingMarket),
        ratingSummary: getOptionalString(row.ratingSummary),
        recommendReason: getOptionalString(row.recommendReason),
        reportFileName: getOptionalString(row.reportFileName),
        reportUrl: getOptionalString(row.reportUrl),
      };
    })
    .filter((item): item is BenchmarkPeerItem => Boolean(item));
};

export const normalizeBenchmarkRows = (value: unknown): BenchmarkRowItem[] => {
  if (!Array.isArray(value)) return [];
  return value
    .map((item, index) => {
      const row = asRecord(item);
      const metricName = getString(row.metricName);
      if (!metricName) return null;
      const peerValuesRaw = asRecord(row.peerValues);
      const peerValues = Object.entries(peerValuesRaw).reduce<
        Record<string, string>
      >((acc, [key, cellValue]) => {
        acc[key] = getString(cellValue);
        return acc;
      }, {});
      return {
        id: getString(row.id) || `bm-${index + 1}`,
        dimensionGroup: getString(row.dimensionGroup),
        metricName,
        selfValue: getString(row.selfValue),
        peerValues,
        isPeerBlindSpot: Boolean(row.isPeerBlindSpot),
        aiDiagnosis: getString(row.aiDiagnosis),
      };
    })
    .filter((item): item is BenchmarkRowItem => Boolean(item));
};

export const normalizeHighlightCases = (
  value: unknown,
): BenchmarkHighlightCaseItem[] => {
  if (!Array.isArray(value)) return [];
  return value
    .map((item, index) => {
      const row = asRecord(item);
      const title = getString(row.title);
      if (!title) return null;
      return {
        id: getString(row.id) || `case-${index + 1}`,
        peerName: getString(row.peerName),
        title,
        esgPillar: normalizePillar(row.esgPillar),
        summary: getString(row.summary),
        adoptedForReport:
          typeof row.adoptedForReport === 'boolean'
            ? row.adoptedForReport
            : undefined,
      };
    })
    .filter((item): item is BenchmarkHighlightCaseItem => Boolean(item));
};

export const normalizeReportSources = (
  value: unknown,
): BenchmarkReportSourceItem[] => {
  if (!Array.isArray(value)) return [];
  return value
    .map((item, index) => {
      const row = asRecord(item);
      const peerName = getString(row.peerName);
      const reportTitle = getString(
        row.reportTitle || row.title || row.fileName,
      );
      if (!peerName && !reportTitle) return null;
      return {
        id: getOptionalString(row.id) || `report-${index + 1}`,
        peerId: getString(row.peerId || row.id) || `peer-${index + 1}`,
        peerName,
        reportYear: getString(row.reportYear || row.year),
        reportTitle,
        fileName: getOptionalString(row.fileName),
        source: getOptionalString(row.source),
        pages:
          typeof row.pages === 'number' && Number.isFinite(row.pages)
            ? row.pages
            : undefined,
        language: getOptionalString(row.language),
        crawledAt: getOptionalString(row.crawledAt),
        status: row.status === 'crawling' ? 'crawling' : 'done',
      };
    })
    .filter((item): item is BenchmarkReportSourceItem => Boolean(item));
};

export const normalizeRecommendedPeers = (
  value: unknown,
): EsgBenchmarkRecommendedPeer[] => {
  if (!Array.isArray(value)) return [];
  return value
    .map((item, index) => {
      const row = asRecord(item);
      const name = getString(row.name || row.companyName);
      if (!name) return null;
      return {
        peerId:
          getString(row.peerId || row.id || row.companyId) ||
          `peer-${index + 1}`,
        companyId: getOptionalString(row.companyId),
        name,
        tag: getOptionalString(row.tag),
        listingMarket: getOptionalString(row.listingMarket),
        ratingSummary: getOptionalString(row.ratingSummary),
        recommendReason: getOptionalString(row.recommendReason),
        reportFileName: getOptionalString(row.reportFileName),
        selected: row.selected !== false,
      };
    })
    .filter((item): item is EsgBenchmarkRecommendedPeer => Boolean(item));
};

export const normalizeEsgBenchmarkCardPayload = (
  value: unknown,
):
  | (Record<string, unknown> & { card: Record<string, unknown> })
  | undefined => {
  const root = asRecord(value);
  const safePayload = asRecord(root.safePayload);
  const wrapper = Object.keys(safePayload).length
    ? { ...safePayload, ...root }
    : root;
  const nestedCard = asRecord(wrapper.card);
  const card = Object.keys(nestedCard).length ? nestedCard : wrapper;
  const cardType = getString(
    card.cardType || card.card_type || wrapper.cardType || wrapper.card_type,
  );
  if (
    cardType !== 'esg_benchmark_setup' &&
    cardType !== 'esg_benchmark_result'
  ) {
    return undefined;
  }
  return {
    ...wrapper,
    card: {
      ...card,
      cardType,
    },
  };
};

export const getEsgBenchmarkCard = (
  value: unknown,
  outerCardType?: string,
): ParsedEsgBenchmarkCard | undefined => {
  const root = asRecord(value);
  const normalized = normalizeEsgBenchmarkCardPayload(
    outerCardType && !root.cardType && !asRecord(root.card).cardType
      ? { ...root, cardType: outerCardType }
      : root,
  );
  if (!normalized) return undefined;

  const { card } = normalized;
  const cardData = asRecord(card.data);
  const cardSnapshot = asRecord(card.snapshot);
  let data = card;
  if (Object.keys(cardData).length) {
    data = cardData;
  } else if (Object.keys(cardSnapshot).length) {
    data = cardSnapshot;
  }
  const bizRef = asRecord(card.bizRef);
  const sessionId = getString(normalized.sessionId || card.sessionId);

  if (card.cardType === 'esg_benchmark_setup') {
    const companyRaw = asRecord(data.company);
    const companyName = getString(
      companyRaw.name || data.companyName || bizRef.companyName,
    );
    const draftId =
      getString(
        data.draftId || card.draftId || bizRef.draftId || card.cardId,
      ) || `esg-draft-${companyName || 'default'}`;
    const selfReportRaw = asRecord(companyRaw.selfReportMatched);
    const selfReportMatched = getString(selfReportRaw.fileName)
      ? {
          fileName: getString(selfReportRaw.fileName),
          year: getOptionalString(selfReportRaw.year),
          source: getOptionalString(selfReportRaw.source),
        }
      : null;

    const setupData: EsgBenchmarkSetupCardData = {
      cardType: 'esg_benchmark_setup',
      draftId,
      company: {
        companyId: getOptionalString(companyRaw.companyId || data.companyId),
        name: companyName,
        industry: getOptionalString(companyRaw.industry || data.industry),
        listingType: getOptionalString(
          companyRaw.listingType || data.listingType,
        ),
        selfReportMatched,
      },
      period: getString(data.period || data.year) || String(dayjs().year() - 1),
      availableYears: Array.isArray(data.availableYears)
        ? data.availableYears.map(getString).filter(Boolean)
        : undefined,
      recommendedPeers: normalizeRecommendedPeers(
        data.recommendedPeers || data.peers,
      ),
      maxPeerCount: getPositiveInt(data.maxPeerCount, 5),
      status: data.status === 'submitted' ? 'submitted' : 'pending',
    };

    return {
      type: 'esg_benchmark_setup',
      blockId:
        getString(normalized.blockId || card.blockId) ||
        `esg_benchmark_setup_${draftId}`,
      sessionId,
      data: setupData,
    };
  }

  const benchmarkId = getString(
    data.benchmarkId ||
      card.benchmarkId ||
      bizRef.benchmarkId ||
      bizRef.bizId ||
      card.cardId,
  );
  if (!benchmarkId) return undefined;

  const peers = normalizeBenchmarkPeers(data.peers);
  const benchmarkRows = normalizeBenchmarkRows(data.benchmarkRows);
  const highlightCases = normalizeHighlightCases(data.highlightCases);
  const crawledReports = normalizeReportSources(
    data.crawledReports || data.crawledPeerReports,
  );
  const summaryRaw = asRecord(data.summary);
  const topFindings = Array.isArray(summaryRaw.topFindings)
    ? summaryRaw.topFindings.map(getString).filter(Boolean)
    : [];

  const resultData: EsgBenchmarkResultCardData = {
    cardType: 'esg_benchmark_result',
    benchmarkId,
    companyName: getString(data.companyName || bizRef.companyName),
    period: getString(data.period || data.year) || String(dayjs().year() - 1),
    peers,
    summary: {
      totalDimensions: getNonNegativeInt(
        summaryRaw.totalDimensions,
        benchmarkRows.length,
      ),
      blindSpotCount: getNonNegativeInt(
        summaryRaw.blindSpotCount,
        benchmarkRows.filter(row => row.isPeerBlindSpot).length,
      ),
      highlightCaseCount: getNonNegativeInt(
        summaryRaw.highlightCaseCount,
        highlightCases.length,
      ),
      topFindings,
    },
    crawledReports,
    benchmarkRows: benchmarkRows.length ? benchmarkRows : undefined,
    highlightCases: highlightCases.length ? highlightCases : undefined,
  };

  return {
    type: 'esg_benchmark_result',
    blockId:
      getString(normalized.blockId || card.blockId) ||
      `esg_benchmark_result_${benchmarkId}`,
    sessionId,
    data: resultData,
  };
};

export const isEsgBenchmarkCard = (card: AgentMessageCard) =>
  Boolean(getEsgBenchmarkCard(card.card, card.cardType));

export const buildDetailSnapshotFromResultCard = (
  data: EsgBenchmarkResultCardData,
): EsgBenchmarkDetail | undefined => {
  if (!data.benchmarkRows?.length) return undefined;
  return {
    benchmarkId: data.benchmarkId,
    companyName: data.companyName,
    period: data.period,
    peers: data.peers,
    benchmarkRows: data.benchmarkRows,
    highlightCases: data.highlightCases || [],
    crawledReports: data.crawledReports,
  };
};

export const normalizeEsgBenchmarkDetail = (
  value: unknown,
  fallbackId = '',
): EsgBenchmarkDetail | undefined => {
  const root = asRecord(value);
  const benchmarkId = getString(root.benchmarkId || root.id || fallbackId);
  const companyName = getString(root.companyName);
  const benchmarkRows = normalizeBenchmarkRows(root.benchmarkRows);
  if (!benchmarkId || (!companyName && !benchmarkRows.length)) {
    return undefined;
  }
  return {
    benchmarkId,
    companyName,
    period: getString(root.period || root.year) || String(dayjs().year() - 1),
    peers: normalizeBenchmarkPeers(root.peers),
    benchmarkRows,
    highlightCases: normalizeHighlightCases(root.highlightCases),
    crawledReports: normalizeReportSources(
      root.crawledReports || root.crawledPeerReports,
    ),
    updatedAt: getOptionalString(root.updatedAt),
  };
};

export const buildEsgBenchmarkSetupFormPayload = ({
  draftId,
  companyId,
  companyName,
  period,
  peers,
  message,
  lang,
}: {
  draftId: string;
  companyId?: string;
  companyName: string;
  period: string;
  peers: EsgBenchmarkRecommendedPeer[];
  message: string;
  lang: string;
}) => ({
  message,
  lang,
  formData: {
    esgBenchmarkAction: 'confirm_setup',
    draftId,
    companyId: companyId || undefined,
    companyName,
    period,
    peers: peers.map(peer => ({
      peerId: peer.peerId,
      companyId: peer.companyId,
      name: peer.name,
      tag: peer.tag,
    })),
  },
});

export type EsgBenchmarkActiveContext = {
  mode: 'setup' | 'result';
  draftId?: string;
  benchmarkId?: string;
  companyId?: string;
  companyName: string;
  period: string;
  peers: Array<{
    peerId: string;
    companyId?: string;
    name: string;
    tag?: string;
    selected: boolean;
  }>;
  maxPeerCount?: number;
};

/** 提取当前会话最新 ESG 同业对标上下文，供自然语言增删对比企业透传给后端。 */
export const getLatestEsgBenchmarkContextFromCards = (
  cards: AgentMessageCard[],
): EsgBenchmarkActiveContext | undefined => {
  for (let index = cards.length - 1; index >= 0; index -= 1) {
    const parsed = getEsgBenchmarkCard(
      cards[index].card,
      cards[index].cardType,
    );
    if (parsed?.type === 'esg_benchmark_result') {
      return {
        mode: 'result',
        benchmarkId: parsed.data.benchmarkId,
        companyName: parsed.data.companyName,
        period: parsed.data.period,
        peers: parsed.data.peers.map(peer => ({
          peerId: peer.id,
          name: peer.name,
          tag: peer.tag,
          selected: true,
        })),
        maxPeerCount: 5,
      };
    }
    if (parsed?.type === 'esg_benchmark_setup') {
      return {
        mode: 'setup',
        draftId: parsed.data.draftId,
        companyId: parsed.data.company.companyId,
        companyName: parsed.data.company.name,
        period: parsed.data.period,
        peers: parsed.data.recommendedPeers.map(peer => ({
          peerId: peer.peerId,
          companyId: peer.companyId,
          name: peer.name,
          tag: peer.tag,
          selected: peer.selected,
        })),
        maxPeerCount: parsed.data.maxPeerCount,
      };
    }
  }
  return undefined;
};

export type ParsedPeerChatMutation = {
  addNames: string[];
  removeNames: string[];
};

const cleanCompanyPhrase = (raw: string) =>
  raw
    .replace(
      /^(?:对标企业|对比企业|标杆企业|企业|公司|标杆|竞对|把|将|一下|再|一个|一家|的)+/g,
      '',
    )
    .replace(
      /(?:加入对标|加入对比|放进对比|放到对比|进来|加进来|去掉|删掉|删除|移除|取消|吧|呢|啊|吗|的对比|的对标|这家企业|这家公司|这几家)+$/g,
      '',
    )
    .replace(/^[「『“"'（(]+|[」』”"'）)]+$/g, '')
    .trim();

const splitCompanyNames = (raw: string) =>
  raw
    .split(
      /[、,，;；/]|(?:\s+和\s+)|(?:\s+与\s+)|(?:\s+及\s+)|(?:\s+以及\s+)|(?:\s+还有\s+)|和|与|以及|还有/,
    )
    .map(cleanCompanyPhrase)
    .filter(name => name.length >= 2 && name.length <= 40);

/** 解析自然语言中的添加/删除/替换对比企业指令。 */
export const parsePeerMutationFromText = (
  text: string,
): ParsedPeerChatMutation => {
  const normalized = text.trim();
  if (!normalized) return { addNames: [], removeNames: [] };

  const addSet = new Set<string>();
  const removeSet = new Set<string>();

  const replaceRegex =
    /(?:把|将)\s*([^，。；！？\n]+?)\s*(?:换成|替换为|改成|换为)\s*([^，。；！？\n]+)/g;
  let replaceMatch = replaceRegex.exec(normalized);
  while (replaceMatch) {
    splitCompanyNames(replaceMatch[1]).forEach(name => removeSet.add(name));
    splitCompanyNames(replaceMatch[2]).forEach(name => addSet.add(name));
    replaceMatch = replaceRegex.exec(normalized);
  }

  const clauses = normalized
    .split(/[。！？\n;；，,]/)
    .map(item => item.trim())
    .filter(Boolean);

  clauses.forEach(clause => {
    if (/(?:换成|替换为|改成|换为)/.test(clause)) return;

    const removePrefixMatch =
      /^(?:请|帮我|帮忙)?(?:删除|删掉|去掉|移除|剔除|取消对比|取消对标|不要|排除|减去)\s*(.+)$/.exec(
        clause,
      );
    if (removePrefixMatch) {
      splitCompanyNames(removePrefixMatch[1]).forEach(name =>
        removeSet.add(name),
      );
      return;
    }

    const removeBaMatch =
      /(?:把|将)\s*(.+?)\s*(?:删除|删掉|去掉|移除|剔除|取消|排除)/.exec(clause);
    if (removeBaMatch) {
      splitCompanyNames(removeBaMatch[1]).forEach(name => removeSet.add(name));
      return;
    }

    const addPrefixMatch =
      /^(?:请|帮我|帮忙)?(?:再)?(?:添加|新增|增加|加上|加入|补充|拉入)\s*(.+)$/.exec(
        clause,
      );
    if (addPrefixMatch) {
      splitCompanyNames(addPrefixMatch[1]).forEach(name => addSet.add(name));
      return;
    }

    const addBaMatch =
      /(?:把|将)\s*(.+?)\s*(?:添加|新增|加入|加进来|放进|补充)/.exec(clause);
    if (addBaMatch) {
      splitCompanyNames(addBaMatch[1]).forEach(name => addSet.add(name));
      return;
    }

    const enAddMatch = /^(?:add|include)\s+(.+)$/i.exec(clause);
    if (enAddMatch) {
      enAddMatch[1]
        .split(/,|\band\b/i)
        .map(item => item.trim())
        .filter(item => item.length >= 2)
        .forEach(name => addSet.add(name));
      return;
    }

    const enRemoveMatch = /^(?:remove|delete|drop|exclude)\s+(.+)$/i.exec(
      clause,
    );
    if (enRemoveMatch) {
      enRemoveMatch[1]
        .split(/,|\band\b/i)
        .map(item => item.trim())
        .filter(item => item.length >= 2)
        .forEach(name => removeSet.add(name));
    }
  });

  return {
    addNames: Array.from(addSet),
    removeNames: Array.from(removeSet),
  };
};
