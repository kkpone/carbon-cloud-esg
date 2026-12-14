import {
  DownloadOutlined,
  EyeOutlined,
  FileTextOutlined,
} from '@ant-design/icons';
import I18N from '@src/lang/I18N';
import { Button, Tag, message as antdMessage } from 'antd';
import classNames from 'classnames';
import { useState } from 'react';

import { buildDetailSnapshotFromResultCard } from '../../data';
import { esgBenchmarkError, exportEsgBenchmarkFile } from '../../service';
import type {
  EsgBenchmarkPreviewTarget,
  EsgBenchmarkResultCardData,
} from '../../types';
import styles from './index.module.less';

type EsgBenchmarkResultCardProps = {
  data: EsgBenchmarkResultCardData;
  disabled?: boolean;
  onOpenPreview?: (target: EsgBenchmarkPreviewTarget) => void;
};

export const EsgBenchmarkResultCard = ({
  data,
  disabled = false,
  onOpenPreview,
}: EsgBenchmarkResultCardProps) => {
  const [exportingFormat, setExportingFormat] = useState<
    'xlsx' | 'docx' | null
  >(null);
  const snapshot = buildDetailSnapshotFromResultCard(data);
  const title = I18N.template(I18N.carbonAgent.esgBenchmarkResultTitle, {
    company: data.companyName,
    period: data.period,
  });

  const handleOpenPreview = () => {
    if (!onOpenPreview) return;
    onOpenPreview({
      type: 'esgBenchmark',
      benchmarkId: data.benchmarkId,
      companyName: data.companyName,
      period: data.period,
      snapshot,
      title,
    });
  };

  const handleExport = async (format: 'xlsx' | 'docx') => {
    if (exportingFormat) return;
    setExportingFormat(format);
    try {
      await exportEsgBenchmarkFile(data.benchmarkId, format, snapshot);
    } catch (reason) {
      antdMessage.error(
        esgBenchmarkError(reason, I18N.carbonAgent.esgBenchmarkExportFailed),
      );
    } finally {
      setExportingFormat(null);
    }
  };

  return (
    <section className={styles.card} data-esg-benchmark-id={data.benchmarkId}>
      <div className={styles.header}>
        <h3 className={styles.title}>{title}</h3>
      </div>

      {data.peers.length > 0 ? (
        <div className={styles.peerTags}>
          {data.peers.map(peer => (
            <Tag key={peer.id} color='cyan'>
              {peer.name}
              {peer.ratingSummary ? ` · ${peer.ratingSummary}` : ''}
            </Tag>
          ))}
        </div>
      ) : null}

      <div className={styles.statsGrid}>
        <div className={styles.statItem}>
          <span className={styles.statValue}>
            {data.summary.totalDimensions}
          </span>
          <span className={styles.statLabel}>
            {I18N.carbonAgent.esgBenchmarkSummaryDimensions}
          </span>
        </div>
        <div className={styles.statItem}>
          <span
            className={classNames(styles.statValue, {
              [styles.statValueAlert]: data.summary.blindSpotCount > 0,
            })}
          >
            {data.summary.blindSpotCount}
          </span>
          <span className={styles.statLabel}>
            {I18N.carbonAgent.esgBenchmarkSummaryBlindSpots}
          </span>
        </div>
        <div className={styles.statItem}>
          <span className={styles.statValue}>
            {data.summary.highlightCaseCount}
          </span>
          <span className={styles.statLabel}>
            {I18N.carbonAgent.esgBenchmarkSummaryCases}
          </span>
        </div>
      </div>

      {data.summary.topFindings.length > 0 ? (
        <div className={styles.section}>
          <span className={styles.sectionLabel}>
            {I18N.carbonAgent.esgBenchmarkKeyFindings}
          </span>
          <ul className={styles.findingList}>
            {data.summary.topFindings.map(item => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      ) : null}

      {data.crawledReports.length > 0 ? (
        <div className={styles.section}>
          <span className={styles.sectionLabel}>
            {I18N.carbonAgent.esgBenchmarkReportSources}
          </span>
          <div className={styles.reportChips}>
            {data.crawledReports.map(report => (
              <Tag
                key={report.id || `${report.peerId}-${report.reportTitle}`}
                icon={<FileTextOutlined />}
              >
                {report.peerName
                  ? `${report.peerName} · ${report.reportTitle}`
                  : report.reportTitle}
              </Tag>
            ))}
          </div>
        </div>
      ) : null}

      <div className={styles.actions}>
        {onOpenPreview ? (
          <Button
            type='primary'
            icon={<EyeOutlined />}
            disabled={disabled}
            onClick={handleOpenPreview}
          >
            {I18N.carbonAgent.esgBenchmarkViewMatrix}
          </Button>
        ) : null}
        <Button
          icon={<DownloadOutlined />}
          loading={exportingFormat === 'xlsx'}
          disabled={disabled}
          onClick={() => handleExport('xlsx')}
        >
          {I18N.esg.preResearchExportExcel}
        </Button>
        <Button
          icon={<DownloadOutlined />}
          loading={exportingFormat === 'docx'}
          disabled={disabled}
          onClick={() => handleExport('docx')}
        >
          {I18N.esg.preResearchExportWord}
        </Button>
      </div>
    </section>
  );
};

export default EsgBenchmarkResultCard;
