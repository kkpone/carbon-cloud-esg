import { CopyOutlined } from '@ant-design/icons';
import I18N from '@src/lang/I18N';
import { Button, Input, Modal, QRCode } from 'antd';
import { FC, useRef } from 'react';

import { RouteMaps } from '@/router/route-paths';
import { downloadFile, Toast } from '@/utils';
import { copyToClipboard } from '@/utils/clipboard';

import styles from './index.module.less';

interface SurveyShareModalProps {
  open: boolean;
  projectId: string;
  onCancel: () => void;
}

const buildSurveyShareUrl = (projectId: string): string => {
  const basePath = (process.env.PUBLIC_URL || '').replace(/\/+$/, '');
  const fillPath = RouteMaps.ESGImportanceAnalysisFill.replace(
    ':id',
    projectId,
  );
  return `${window.location.origin}${basePath}${fillPath}`;
};

export const SurveyShareModal: FC<SurveyShareModalProps> = ({
  open,
  projectId,
  onCancel,
}) => {
  const qrWrapRef = useRef<HTMLDivElement>(null);
  const shareUrl = buildSurveyShareUrl(projectId);

  return (
    <Modal
      open={open}
      width={480}
      footer={null}
      title={I18N.questionnaire.shareQuestionnaire}
      onCancel={onCancel}
    >
      <div className={styles.shareBody}>
        <div className={styles.shareUrlRow}>
          <Input value={shareUrl} readOnly />
          <Button
            type='primary'
            icon={<CopyOutlined />}
            onClick={() =>
              copyToClipboard(shareUrl).then(() =>
                Toast('success', I18N.carbonFootprint3.copySuccessful),
              )
            }
          >
            {I18N.carbonFootprint.copy}
          </Button>
        </div>
        <div className={styles.qrSection}>
          <div ref={qrWrapRef} className={styles.qrWrap}>
            <QRCode value={shareUrl} size={172} bordered={false} />
          </div>
          <Button
            type='link'
            onClick={() => {
              const canvas =
                qrWrapRef.current?.querySelector<HTMLCanvasElement>('canvas');
              if (canvas) {
                downloadFile(canvas.toDataURL(), 'qrcode.png');
              }
            }}
          >
            {I18N.carbonFootprint3.downloadQrCode}
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default SurveyShareModal;
