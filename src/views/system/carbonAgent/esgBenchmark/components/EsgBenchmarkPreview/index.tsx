import I18N from '@src/lang/I18N';
import {
  Alert,
  Button,
  Empty,
  Spin,
  Tabs,
  Tag,
  message as antdMessage,
} from 'antd';
import { useCallback, useEffect, useState } from 'react';

import { useMobile } from '@/hooks/use-mobile';
import PeerBenchmarkMatrix from '@/views/ESG/components/PeerBenchmarkMatrix';
import type { BenchmarkRowItem } from '@/views/ESG/components/PeerBenchmarkMatrix/types';
import {
  esgBenchmarkError,
  exportEsgBenchmarkFile,
  fetchEsgBenchmarkDetail,
} from '../../service';
import type { EsgBenchmarkDetail } from '../../types';
import styles from './index.module.less';

type EsgBenchmarkPreviewProps = {
  benchmarkId: string;
  initialSnapshot?: EsgBenchmarkDetail;
  readonly?: boolean;
  sessionId?: string;
  shareId?: string;
  onAskDimension?: (prompt: string) => void;
};

export const EsgBenchmarkPreview = ({
  benchmarkId,
  initialSnapshot,
  readonly = false,
  sessionId,
  shareId,
  onAskDimension,
}: EsgBenchmarkPreviewProps) => {
  const isMobile = useMobile();
  const [detail, setDetail] = useState<EsgBenchmarkDetail | undefined>(
    initialSnapshot,
  );
  const [loading, setLoading] = useState(!initialSnapshot);
  const [error, setError] = useState('');

  const loadDetail = useCallback(
    async (signal?: AbortSignal) => {
      if (!benchmarkId) return;
      setLoading(prev => prev || !initialSnapshot);
      setError('');
      try {
        const nextDetail = await fetchEsgBenchmarkDetail(benchmarkId, {
          sessionId,
          shareId,
          signal,
        });
        if (!signal?.aborted) {
          setDetail(nextDetail);
        }
      } catch (reason) {
        if (!signal?.aborted && !initialSnapshot) {
          setError(
            esgBenchmarkError(reason, I18N.carbonAgent.esgBenchmarkLoadFailed),
          );
        }
      } finally {
        if (!signal?.aborted) {
          setLoading(false);
        }
      }
    },
    [benchmarkId, initialSnapshot, sessionId, shareId],
  );

  useEffect(() => {
    setDetail(initialSnapshot);
    if (benchmarkId.startsWith('demo-esg-bm-') && initialSnapshot) {
      setLoading(false);
      return undefined;
    }
    const controller = new AbortController();
    loadDetail(controller.signal);
    return () => controller.abort();
  }, [benchmarkId, initialSnapshot, loadDetail]);

  const handleAskRow = (row: BenchmarkRowItem) => {
    if (!onAskDimension || !detail || readonly) return;
    const prompt = I18N.template(I18N.carbonAgent.esgBenchmarkAskPrompt, {
      company: detail.companyName,
      period: detail.period,
      dimension: row.dimensionGroup,
      metric: row.metricName,
      selfValue: row.selfValue || '-',
      diagnosis: row.aiDiagnosis || '-',
    });
    onAskDimension(prompt);
  };

  const handleExport = async (format: 'xlsx' | 'docx') => {
    if (!detail) return;
    try {
      await exportEsgBenchmarkFile(detail.benchmarkId, format, detail);
    } catch (reason) {
      antdMessage.error(
        esgBenchmarkError(reason, I18N.carbonAgent.esgBenchmarkExportFailed),
      );
    }
  };

  if (loading && !detail) {
    return (
      <div className={styles.stateBox}>
        <Spin />
      </div>
    );
  }

  if (error && !detail) {
    return (
      <div className={styles.stateBox}>
        <Alert type='error' message={error} showIcon />
        <Button onClick={() => loadDetail()}>
          {I18N.carbonAgent.esgBenchmarkRetry}
        </Button>
      </div>
    );
  }

  if (!detail) {
    return (
      <div className={styles.stateBox}>
        <Empty description={I18N.esg.preResearchBenchmarkEmptyTip} />
      </div>
    );
  }

  const title = I18N.template(I18N.carbonAgent.esgBenchmarkResultTitle, {
    company: detail.companyName,
    period: detail.period,
  });

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div className={styles.titleRow}>
          <h2 className={styles.title}>{title}</h2>
        </div>
        {detail.peers.length > 0 ? (
          <div className={styles.peerStrip}>
            {detail.peers.map(peer => (
              <Tag key={peer.id} color='cyan'>
                {peer.name}
                {peer.ratingSummary ? ` · ${peer.ratingSummary}` : ''}
              </Tag>
            ))}
          </div>
        ) : null}
      </div>

      <Tabs
        defaultActiveKey='matrix'
        items={[
          {
            key: 'matrix',
            label: I18N.carbonAgent.esgBenchmarkMatrixTab,
            children: (
              <PeerBenchmarkMatrix
                dataset={{
                  companyName: detail.companyName,
                  period: detail.period,
                  peers: detail.peers,
                  benchmarkRows: detail.benchmarkRows,
                  highlightCases: detail.highlightCases,
                  crawledPeerReports: detail.crawledReports,
                }}
                mobile={isMobile}
                showWordExport
                askActionLabel={
                  !readonly && onAskDimension
                    ? I18N.carbonAgent.esgBenchmarkAskDimension
                    : undefined
                }
                onAskRow={
                  !readonly && onAskDimension ? handleAskRow : undefined
                }
                onExportExcel={() => handleExport('xlsx')}
                onExportWord={() => handleExport('docx')}
              />
            ),
          },
          {
            key: 'cases',
            label: I18N.carbonAgent.esgBenchmarkCasesTab,
            children: (
              <div className={styles.secondarySection}>
                <div>
                  <div className={styles.blockTitle}>
                    {I18N.esg.preResearchHighlightPool}
                  </div>
                  {detail.highlightCases.length === 0 ? (
                    <Empty description={I18N.carbonAgent.esgBenchmarkNoCases} />
                  ) : (
                    <div className={styles.caseList}>
                      {detail.highlightCases.map(item => (
                        <div key={item.id} className={styles.caseCard}>
                          <div className={styles.caseHead}>
                            <span className={styles.caseTitle}>
                              {item.title}
                            </span>
                            <div>
                              <Tag color='blue'>{item.esgPillar}</Tag>
                              {item.peerName ? (
                                <Tag>{item.peerName}</Tag>
                              ) : null}
                              <Tag
                                color={
                                  item.adoptedForReport ? 'success' : 'default'
                                }
                              >
                                {item.adoptedForReport
                                  ? I18N.carbonAgent.esgBenchmarkAdoptedTag
                                  : I18N.carbonAgent.esgBenchmarkCandidateTag}
                              </Tag>
                            </div>
                          </div>
                          <div className={styles.caseSummary}>
                            {item.summary}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <div className={styles.blockTitle}>
                    {I18N.carbonAgent.esgBenchmarkReportSources}
                  </div>
                  {detail.crawledReports.length === 0 ? (
                    <Empty
                      description={I18N.carbonAgent.esgBenchmarkNoReports}
                    />
                  ) : (
                    <div className={styles.reportList}>
                      {detail.crawledReports.map(report => (
                        <div
                          key={
                            report.id ||
                            `${report.peerId}-${report.reportTitle}`
                          }
                          className={styles.reportItem}
                        >
                          <div className={styles.reportMain}>
                            <span className={styles.reportName}>
                              {report.reportTitle}
                            </span>
                            <span className={styles.reportMeta}>
                              {[
                                report.peerName,
                                report.reportYear,
                                report.source,
                                report.pages ? `${report.pages}p` : undefined,
                                report.language,
                              ]
                                .filter(Boolean)
                                .join(' · ')}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ),
          },
        ]}
      />
    </div>
  );
};

export default EsgBenchmarkPreview;
