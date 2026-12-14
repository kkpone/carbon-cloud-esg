import type {
  BenchmarkHighlightCaseItem,
  BenchmarkPeerItem,
  BenchmarkReportSourceItem,
  BenchmarkRowItem,
} from '@/views/ESG/components/PeerBenchmarkMatrix/types';

export type EsgBenchmarkCardType =
  | 'esg_benchmark_setup'
  | 'esg_benchmark_result';

export type EsgBenchmarkSelfReportMatch = {
  fileName: string;
  year?: string;
  source?: string;
};

export type EsgBenchmarkSetupCompany = {
  companyId?: string;
  name: string;
  industry?: string;
  listingType?: string;
  selfReportMatched?: EsgBenchmarkSelfReportMatch | null;
};

export type EsgBenchmarkRecommendedPeer = {
  peerId: string;
  companyId?: string;
  name: string;
  tag?: string;
  listingMarket?: string;
  ratingSummary?: string;
  recommendReason?: string;
  reportFileName?: string;
  selected: boolean;
};

export type EsgBenchmarkSelfAttachment = {
  fileId?: string;
  name: string;
  url?: string;
  size?: number;
};

export type EsgBenchmarkSetupCardData = {
  cardType: 'esg_benchmark_setup';
  draftId: string;
  company: EsgBenchmarkSetupCompany;
  period: string;
  availableYears?: string[];
  recommendedPeers: EsgBenchmarkRecommendedPeer[];
  maxPeerCount: number;
  status?: 'pending' | 'submitted';
  selfFiles?: EsgBenchmarkSelfAttachment[];
};

export type EsgBenchmarkResultSummary = {
  totalDimensions: number;
  blindSpotCount: number;
  highlightCaseCount: number;
  topFindings: string[];
};

export type EsgBenchmarkResultCardData = {
  cardType: 'esg_benchmark_result';
  benchmarkId: string;
  companyName: string;
  period: string;
  peers: BenchmarkPeerItem[];
  summary: EsgBenchmarkResultSummary;
  crawledReports: BenchmarkReportSourceItem[];
  benchmarkRows?: BenchmarkRowItem[];
  highlightCases?: BenchmarkHighlightCaseItem[];
};

export type EsgBenchmarkDetail = {
  benchmarkId: string;
  companyName: string;
  period: string;
  peers: BenchmarkPeerItem[];
  benchmarkRows: BenchmarkRowItem[];
  highlightCases: BenchmarkHighlightCaseItem[];
  crawledReports: BenchmarkReportSourceItem[];
  updatedAt?: string;
};

export type ParsedEsgBenchmarkCard =
  | {
      type: 'esg_benchmark_setup';
      blockId: string;
      sessionId: string;
      data: EsgBenchmarkSetupCardData;
    }
  | {
      type: 'esg_benchmark_result';
      blockId: string;
      sessionId: string;
      data: EsgBenchmarkResultCardData;
    };

export type EsgBenchmarkPreviewTarget = {
  benchmarkId: string;
  companyName?: string;
  period?: string;
  snapshot?: EsgBenchmarkDetail;
  title?: string;
  type: 'esgBenchmark';
};
