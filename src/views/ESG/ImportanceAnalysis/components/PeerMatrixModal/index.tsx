import { CheckOutlined, ThunderboltOutlined } from '@ant-design/icons';
import I18N from '@src/lang/I18N';
import { Button, Modal, Space, Tag, Tooltip } from 'antd';
import { FC, useState } from 'react';

import styles from './index.module.less';
import {
  PEER_MATRIX_PROFILES,
  PeerMatrixProfile,
} from '../../phase1/peerMatrices';
import { getAxisLabels } from '../../phase1/rules';
import { ListingMarketType, TopicPillar } from '../../phase1/types';

interface PeerMatrixModalProps {
  open: boolean;
  listingMarket: ListingMarketType;
  activePeerId?: string;
  onCancel: () => void;
  onApplyPeer: (peer: PeerMatrixProfile) => void;
  onGenerateFromPeers: (peers: PeerMatrixProfile[]) => void;
}

const PILLAR_COLORS: Record<TopicPillar, string> = {
  E: '#3ab86e',
  S: '#d9a422',
  G: '#4b86d4',
};

const renderMiniMatrix = (peer: PeerMatrixProfile) => {
  const tx = (peer.thresholds.x / 5) * 100;
  const ty = ((5 - peer.thresholds.y) / 5) * 100;

  return (
    <div className={styles.miniPlot}>
      <div
        className={styles.miniQ1}
        style={{ left: `${tx}%`, width: `${100 - tx}%`, height: `${ty}%` }}
      />
      <div className={styles.miniLineX} style={{ left: `${tx}%` }} />
      <div className={styles.miniLineY} style={{ top: `${ty}%` }} />
      {peer.points.map((pt, idx) => {
        const left = (pt.x / 5) * 100;
        const top = ((5 - pt.y) / 5) * 100;
        return (
          <Tooltip
            key={pt.code}
            title={`${idx + 1}. ${pt.name} (X: ${pt.x.toFixed(
              2,
            )}, Y: ${pt.y.toFixed(2)})`}
          >
            <div
              className={styles.miniDot}
              style={{
                left: `${left}%`,
                top: `${top}%`,
                background: PILLAR_COLORS[pt.pillar],
              }}
            >
              {idx + 1}
            </div>
          </Tooltip>
        );
      })}
    </div>
  );
};

export const PeerMatrixModal: FC<PeerMatrixModalProps> = ({
  open,
  listingMarket,
  activePeerId,
  onCancel,
  onApplyPeer,
  onGenerateFromPeers,
}) => {
  const [generating, setGenerating] = useState(false);
  const { xLabel, yLabel } = getAxisLabels(listingMarket);

  const handleSynthesize = () => {
    setGenerating(true);
    setTimeout(() => {
      onGenerateFromPeers(PEER_MATRIX_PROFILES);
      setGenerating(false);
    }, 350);
  };

  return (
    <Modal
      open={open}
      width={1040}
      footer={null}
      title={I18N.esg.phase1PeerMatrixModalTitle}
      onCancel={onCancel}
    >
      <div className={styles.modalBody}>
        <div className={styles.topBar}>
          <Space size={16}>
            <span className={styles.axisMeta}>
              X: {xLabel} / Y: {yLabel}
            </span>
            <span className={styles.legend}>
              <i style={{ background: PILLAR_COLORS.E }} />
              {I18N.esg.environment}
            </span>
            <span className={styles.legend}>
              <i style={{ background: PILLAR_COLORS.S }} />
              {I18N.esg.society}
            </span>
            <span className={styles.legend}>
              <i style={{ background: PILLAR_COLORS.G }} />
              {I18N.esg.governance}
            </span>
          </Space>
          <Button
            type='primary'
            icon={<ThunderboltOutlined />}
            loading={generating}
            onClick={handleSynthesize}
          >
            {I18N.esg.phase1PeerAiGenerateOwnBtn}
          </Button>
        </div>

        <div className={styles.cardGrid}>
          {PEER_MATRIX_PROFILES.map(peer => {
            const topTopics = [...peer.points]
              .filter(p => p.x >= peer.thresholds.x && p.y >= peer.thresholds.y)
              .sort((a, b) => b.x + b.y - (a.x + a.y))
              .slice(0, 4);
            const isSelected = activePeerId === peer.id;

            return (
              <div
                key={peer.id}
                className={
                  isSelected
                    ? `${styles.peerCard} ${styles.peerCardActive}`
                    : styles.peerCard
                }
              >
                <div className={styles.cardHeader}>
                  <div className={styles.companyName}>{peer.companyName}</div>
                  <Tag color='cyan'>{peer.tag}</Tag>
                </div>
                <div className={styles.reportTitle}>{peer.reportTitle}</div>
                {renderMiniMatrix(peer)}
                <div className={styles.topTopics}>
                  {topTopics.map(t => (
                    <Tag key={t.code} className={styles.topicTag}>
                      {t.name}
                    </Tag>
                  ))}
                </div>
                <div className={styles.highlight}>{peer.highlight}</div>
                <Button
                  block
                  type={isSelected ? 'primary' : 'default'}
                  icon={isSelected ? <CheckOutlined /> : undefined}
                  onClick={() => onApplyPeer(peer)}
                >
                  {isSelected
                    ? I18N.esg.phase1PeerAppliedBtn
                    : I18N.esg.phase1PeerUseAsBaseBtn}
                </Button>
              </div>
            );
          })}
        </div>
      </div>
    </Modal>
  );
};

export default PeerMatrixModal;
