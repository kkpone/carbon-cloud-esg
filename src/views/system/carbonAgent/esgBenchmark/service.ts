import { baseURL, request } from '@src/api/request';
import I18N from '@src/lang/I18N';
import axios from 'axios';
import saveAs from 'file-saver';

import {
  exportPeerBenchmarkDatasetExcel,
  exportPeerBenchmarkDatasetWord,
} from '@/views/ESG/components/PeerBenchmarkMatrix/exportUtils';
import { normalizeEsgBenchmarkDetail, normalizeRecommendedPeers } from './data';
import type { EsgBenchmarkDetail, EsgBenchmarkRecommendedPeer } from './types';

const API_PREFIX = '/ai/agent/esg/benchmark';

const asRecord = (value: unknown): Record<string, unknown> =>
  value !== null && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};

export const esgBenchmarkError = (reason: unknown, fallback: string) => {
  const err = asRecord(reason);
  const responseData = asRecord(asRecord(err.response).data);
  const message = responseData.msg || responseData.message || err.message;
  return typeof message === 'string' && message.trim() ? message : fallback;
};

export const fetchEsgBenchmarkDetail = async (
  benchmarkId: string,
  options?: {
    sessionId?: string;
    shareId?: string;
    signal?: AbortSignal;
  },
): Promise<EsgBenchmarkDetail> => {
  const response = await request<{
    code?: number;
    data?: unknown;
    msg?: string;
  }>({
    url: `${API_PREFIX}/detail`,
    method: 'GET',
    params: {
      benchmarkId,
      ...(options?.sessionId ? { sessionId: options.sessionId } : {}),
      ...(options?.shareId ? { shareId: options.shareId } : {}),
    },
    signal: options?.signal,
    silentResponseError: true,
  });

  const payload = asRecord(response.data);
  if (payload.code != null && payload.code !== 200) {
    throw new Error(
      typeof payload.msg === 'string' && payload.msg.trim()
        ? payload.msg
        : I18N.carbonAgent.esgBenchmarkLoadFailed,
    );
  }
  const detail = normalizeEsgBenchmarkDetail(
    payload.data ?? payload,
    benchmarkId,
  );
  if (!detail) {
    throw new Error(I18N.carbonAgent.esgBenchmarkLoadFailed);
  }
  return detail;
};

export const recommendEsgBenchmarkPeers = async (
  params: {
    companyId?: string;
    companyName: string;
    period?: string;
    industry?: string;
    excludePeerNames?: string[];
  },
  signal?: AbortSignal,
): Promise<EsgBenchmarkRecommendedPeer[]> => {
  const response = await request<{
    code?: number;
    data?: unknown;
    msg?: string;
  }>({
    url: `${API_PREFIX}/recommend-peers`,
    method: 'POST',
    data: params,
    signal,
    silentResponseError: true,
  });

  const payload = asRecord(response.data);
  if (payload.code != null && payload.code !== 200) {
    throw new Error(
      typeof payload.msg === 'string' && payload.msg.trim()
        ? payload.msg
        : I18N.carbonAgent.esgBenchmarkRecommendFailed,
    );
  }
  const inner = asRecord(payload.data);
  const rawList = Array.isArray(payload.data)
    ? payload.data
    : inner.peers || inner.recommendedPeers || inner.records;
  return normalizeRecommendedPeers(rawList);
};

export const exportEsgBenchmarkFile = async (
  benchmarkId: string,
  format: 'xlsx' | 'docx',
  fallbackDetail?: EsgBenchmarkDetail,
) => {
  try {
    const response = await axios.request<Blob>({
      baseURL,
      url: `${API_PREFIX}/export`,
      method: 'GET',
      params: { benchmarkId, format },
      responseType: 'blob',
      silentResponseError: true,
    });
    const blob = response.data;
    if (blob?.size && !/json|html|text\/plain/i.test(blob.type || '')) {
      const ext = format === 'xlsx' ? 'xlsx' : 'docx';
      const baseName = fallbackDetail?.companyName
        ? `${fallbackDetail.companyName}_${fallbackDetail.period}_ESG_Benchmark`
        : `esg-benchmark-${benchmarkId}`;
      saveAs(blob, `${baseName}.${ext}`);
      return;
    }
  } catch {
    // 后端未就绪或不可用时，若有本地矩阵数据则降级使用前端导出。
  }

  if (fallbackDetail?.benchmarkRows.length) {
    const dataset = {
      companyName: fallbackDetail.companyName,
      period: fallbackDetail.period,
      peers: fallbackDetail.peers,
      benchmarkRows: fallbackDetail.benchmarkRows,
      highlightCases: fallbackDetail.highlightCases,
      crawledPeerReports: fallbackDetail.crawledReports,
    };
    if (format === 'xlsx') {
      exportPeerBenchmarkDatasetExcel(dataset);
    } else {
      exportPeerBenchmarkDatasetWord(dataset);
    }
    return;
  }

  throw new Error(I18N.carbonAgent.esgBenchmarkExportFailed);
};
