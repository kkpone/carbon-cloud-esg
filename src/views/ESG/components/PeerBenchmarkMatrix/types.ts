export type BenchmarkEsgPillar = 'E' | 'S' | 'G';

export interface BenchmarkPeerItem {
  id: string;
  name: string;
  tag?: string;
  listingMarket?: string;
  ratingSummary?: string;
  recommendReason?: string;
  reportFileName?: string;
  reportUrl?: string;
}

export interface BenchmarkRowItem {
  id: string;
  dimensionGroup: string;
  metricName: string;
  selfValue: string;
  peerValues: Record<string, string>;
  isPeerBlindSpot: boolean;
  aiDiagnosis: string;
}

export interface BenchmarkHighlightCaseItem {
  id: string;
  peerName: string;
  title: string;
  esgPillar: BenchmarkEsgPillar;
  summary: string;
  adoptedForReport?: boolean;
}

export interface BenchmarkReportSourceItem {
  id?: string;
  peerId: string;
  peerName: string;
  reportYear: string;
  reportTitle: string;
  fileName?: string;
  source?: string;
  pages?: number;
  language?: string;
  crawledAt?: string;
  status?: 'crawling' | 'done';
}

export interface PeerBenchmarkDataset {
  companyName: string;
  period: string;
  peers: BenchmarkPeerItem[];
  benchmarkRows: BenchmarkRowItem[];
  highlightCases?: BenchmarkHighlightCaseItem[];
  crawledPeerReports?: BenchmarkReportSourceItem[];
}
