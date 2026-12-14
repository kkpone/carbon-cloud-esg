import { EyeOutlined } from '@ant-design/icons';
import I18N from '@src/lang/I18N';
import { Button } from 'antd';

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
  if (!onOpenPreview) return null;

  const snapshot = buildDetailSnapshotFromResultCard(data);
  const title = I18N.template(I18N.carbonAgent.esgBenchmarkResultTitle, {
    company: data.companyName,
    period: data.period,
  });

  const handleOpenPreview = () => {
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
    <div className={styles.actions} data-esg-benchmark-id={data.benchmarkId}>
      <Button
        type='primary'
        icon={<EyeOutlined />}
        disabled={disabled}
        onClick={handleOpenPreview}
      >
        {I18N.carbonAgent.esgBenchmarkViewMatrix}
      </Button>
    </div>
  );
};

export default EsgBenchmarkResultCard;
