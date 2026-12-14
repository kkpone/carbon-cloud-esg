import { EyeOutlined } from '@ant-design/icons';
import I18N from '@src/lang/I18N';
import { Button, Tag } from 'antd';
import classNames from 'classnames';

import { buildDetailSnapshotFromResultCard } from '../../data';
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

      {onOpenPreview ? (
        <div className={styles.actions}>
          <Button
            type='primary'
            icon={<EyeOutlined />}
            disabled={disabled}
            onClick={handleOpenPreview}
          >
            {I18N.carbonAgent.esgBenchmarkViewMatrix}
          </Button>
        </div>
      ) : null}
    </section>
  );
};

export default EsgBenchmarkResultCard;
