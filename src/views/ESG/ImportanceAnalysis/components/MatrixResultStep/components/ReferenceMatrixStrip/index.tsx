import {
  DownOutlined,
  ExpandOutlined,
  InfoCircleOutlined,
  UpOutlined,
} from '@ant-design/icons';
import I18N from '@src/lang/I18N';
import {
  Button,
  Empty,
  Modal,
  Segmented,
  Space,
  Table,
  Tag,
  Tooltip,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import classNames from 'classnames';
import { FC, useState } from 'react';

import styles from './index.module.less';
import { MatrixCanvas } from '../../../MatrixCanvas';
import {
  PEER_MATRIX_PROFILES,
  PeerMatrixProfile,
} from '../../../../phase1/peerMatrices';
import {
  getAxisLabels,
  getDisclosureLabel,
  getDisclosureTagColor,
  resolveDisclosureLevel,
} from '../../../../phase1/rules';
import {
  AiSuggestionAction,
  ListingMarketType,
  MatrixThresholds,
  MatrixVersionKey,
  Phase1TopicItem,
  TopicPillar,
} from '../../../../phase1/types';

interface ReferenceMatrixStripProps {
  listingMarket: ListingMarketType;
  thresholds: MatrixThresholds;
  scoreScale: 5 | 10;
  priorTopics: Phase1TopicItem[];
  surveyTopics: Phase1TopicItem[];
  aiTopics: Phase1TopicItem[];
  validSurveyCount: number;
  selectedTopicId?: string;
  selectedTopicName?: string;
  onSelectTopic: (topicId: string) => void;
  onAdoptVersion: (version: Exclude<MatrixVersionKey, 'final'>) => void;
}

const PILLAR_COLORS: Record<TopicPillar, string> = {
  E: '#3ab86e',
  S: '#d9a422',
  G: '#4b86d4',
};

const ACTION_COLOR: Record<AiSuggestionAction, string> = {
  add: 'blue',
  upgrade: 'red',
  downgrade: 'default',
  keep: 'green',
};

const getActionLabel = (action: AiSuggestionAction): string => {
  const map: Record<AiSuggestionAction, string> = {
    add: I18N.esg.phase1ActionAdd,
    upgrade: I18N.esg.phase1ActionUpgrade,
    downgrade: I18N.esg.phase1ActionDowngrade,
    keep: I18N.esg.phase1ActionKeep,
  };
  return map[action];
};

export const getAiReasonSummary = (topic: Phase1TopicItem): string => {
  if (topic.aiSuggestion?.reasons?.length) {
    return topic.aiSuggestion.reasons.map(r => r.summary).join('；');
  }
  if (topic.isStatutoryBase) {
    return I18N.esg.phase1AiDefaultReasonPolicy;
  }
  return I18N.esg.phase1AiDefaultReasonPeer;
};

export const ReferenceMatrixStrip: FC<ReferenceMatrixStripProps> = ({
  listingMarket,
  thresholds,
  scoreScale,
  priorTopics,
  surveyTopics,
  aiTopics,
  validSurveyCount,
  selectedTopicId,
  selectedTopicName,
  onSelectTopic,
  onAdoptVersion,
}) => {
  const [activeGroup, setActiveGroup] = useState<'reference' | 'peer'>(
    'reference',
  );
  const [collapsed, setCollapsed] = useState(false);
  const [zoomKey, setZoomKey] = useState<
    Exclude<MatrixVersionKey, 'final'> | null
  >(null);
  const [zoomPeer, setZoomPeer] = useState<PeerMatrixProfile | null>(null);
  const [reasonsOpen, setReasonsOpen] = useState(false);

  const { xLabel, yLabel } = getAxisLabels(listingMarket);
  const tx = (thresholds.x / scoreScale) * 100;
  const ty = ((scoreScale - thresholds.y) / scoreScale) * 100;

  const cards: Array<{
    key: Exclude<MatrixVersionKey, 'final'>;
    title: string;
    topics: Phase1TopicItem[];
    emptyText: string;
    showAiReason?: boolean;
  }> = [
    {
      key: 'prior_year',
      title: I18N.esg.phase1MatrixVerPriorShort,
      topics: priorTopics,
      emptyText: I18N.esg.phase1NoPriorMatrixTip,
    },
    {
      key: 'survey',
      title: `${I18N.esg.phase1MatrixVerSurveyShort}（${validSurveyCount}）`,
      topics: surveyTopics,
      emptyText: I18N.esg.phase1NoSurveyScoresTip,
    },
    {
      key: 'ai_suggested',
      title: I18N.esg.phase1MatrixVerAiShort,
      topics: aiTopics,
      emptyText: I18N.esg.phase1NoPriorMatrixTip,
      showAiReason: true,
    },
  ];

  const activeZoomCard = cards.find(c => c.key === zoomKey) || null;

  const aiReasonColumns: ColumnsType<Phase1TopicItem> = [
    {
      title: I18N.carbonFootprint.number,
      dataIndex: 'orderNum',
      width: 56,
    },
    {
      title: I18N.esg.topicName,
      dataIndex: 'name',
      width: 170,
      render: (name: string, record) => (
        <Space size={6}>
          <Tag color={PILLAR_COLORS[record.pillar]} style={{ marginInlineEnd: 0 }}>
            {record.pillar}
          </Tag>
          <span>{name}</span>
        </Space>
      ),
    },
    {
      title: xLabel,
      dataIndex: 'financialScore',
      width: 84,
      render: (v: number) => v.toFixed(2),
    },
    {
      title: yLabel,
      dataIndex: 'impactScore',
      width: 84,
      render: (v: number) => v.toFixed(2),
    },
    {
      title: I18N.esg.phase1ColDisclosure,
      key: 'disclosure',
      width: 150,
      render: (_, record) => {
        const level = resolveDisclosureLevel(record, listingMarket, thresholds);
        return (
          <Tag color={getDisclosureTagColor(level)}>
            {getDisclosureLabel(level)}
          </Tag>
        );
      },
    },
    {
      title: I18N.esg.phase1AiReasonColTitle,
      key: 'reason',
      render: (_, record) => (
        <Space direction='vertical' size={2}>
          {record.aiSuggestion && (
            <Tag
              color={ACTION_COLOR[record.aiSuggestion.action]}
              style={{ marginInlineEnd: 0 }}
            >
              {getActionLabel(record.aiSuggestion.action)}
            </Tag>
          )}
          <span>{getAiReasonSummary(record)}</span>
        </Space>
      ),
    },
  ];

  return (
    <div className={styles.panel}>
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <Segmented
            size='small'
            value={activeGroup}
            options={[
              {
                value: 'reference',
                label: I18N.esg.phase1RefMatrixSectionTitle,
              },
              {
                value: 'peer',
                label: I18N.esg.phase1PeerRecommendLabel,
              },
            ]}
            onChange={val => {
              setActiveGroup(val as 'reference' | 'peer');
              setCollapsed(false);
            }}
          />
          {selectedTopicName && (
            <Tag color='cyan' style={{ marginInlineEnd: 0 }}>
              {I18N.template(I18N.esg.phase1RefMatrixSyncSelectedTag, {
                val1: selectedTopicName,
              })}
            </Tag>
          )}
        </div>
        <Button
          size='small'
          type='link'
          className={styles.inlineBtn}
          icon={collapsed ? <DownOutlined /> : <UpOutlined />}
          onClick={() => setCollapsed(prev => !prev)}
        >
          {collapsed
            ? I18N.esg.phase1RefMatrixExpand
            : I18N.esg.phase1RefMatrixCollapse}
        </Button>
      </div>

      {!collapsed && activeGroup === 'reference' && (
        <div className={styles.grid}>
          {cards.map(card => {
            const enabledItems = card.topics.filter(t => t.enabled);
            const isEmpty = enabledItems.length === 0;
            return (
              <div key={card.key} className={styles.card}>
                <div className={styles.cardHeader}>
                  <span className={styles.cardTitle}>{card.title}</span>
                  <Space size={8}>
                    {card.showAiReason && (
                      <Button
                        size='small'
                        type='link'
                        className={styles.inlineBtn}
                        icon={<InfoCircleOutlined />}
                        onClick={() => setReasonsOpen(true)}
                      >
                        {I18N.esg.phase1RefMatrixReasonsBtn}
                      </Button>
                    )}
                    {!isEmpty && (
                      <Button
                        size='small'
                        type='link'
                        className={styles.inlineBtn}
                        icon={<ExpandOutlined />}
                        onClick={() => setZoomKey(card.key)}
                      >
                        {I18N.esg.phase1RefMatrixZoomBtn}
                      </Button>
                    )}
                  </Space>
                </div>

                {isEmpty ? (
                  <div className={styles.emptyPlot}>
                    <Empty
                      image={Empty.PRESENTED_IMAGE_SIMPLE}
                      description={card.emptyText}
                    />
                  </div>
                ) : (
                  <div className={styles.plot}>
                    <div
                      className={styles.q1}
                      style={{
                        left: `${tx}%`,
                        width: `${100 - tx}%`,
                        height: `${ty}%`,
                      }}
                    />
                    <div className={styles.lineX} style={{ left: `${tx}%` }} />
                    <div className={styles.lineY} style={{ top: `${ty}%` }} />
                    {enabledItems.map(topic => {
                      const rawLeft = (topic.financialScore / scoreScale) * 100;
                      const rawTop =
                        ((scoreScale - topic.impactScore) / scoreScale) * 100;
                      const left = Math.min(94, Math.max(6, rawLeft));
                      const top = Math.min(93, Math.max(7, rawTop));
                      const isSelected = topic.id === selectedTopicId;
                      const tip = card.showAiReason
                        ? `${topic.orderNum}. ${topic.name} (${xLabel}: ${topic.financialScore.toFixed(
                            2,
                          )}, ${yLabel}: ${topic.impactScore.toFixed(
                            2,
                          )})｜${getAiReasonSummary(topic)}`
                        : `${topic.orderNum}. ${topic.name} (${xLabel}: ${topic.financialScore.toFixed(
                            2,
                          )}, ${yLabel}: ${topic.impactScore.toFixed(2)})`;
                      return (
                        <Tooltip key={topic.id} title={tip}>
                          <div
                            className={classNames(styles.dot, {
                              [styles.dotSelected]: isSelected,
                            })}
                            style={{
                              left: `${left}%`,
                              top: `${top}%`,
                              background: PILLAR_COLORS[topic.pillar],
                            }}
                            onClick={() => onSelectTopic(topic.id)}
                          >
                            {topic.orderNum}
                          </div>
                        </Tooltip>
                      );
                    })}
                  </div>
                )}

                <div className={styles.cardFooter}>
                  <span />
                  <Button
                    size='small'
                    disabled={isEmpty}
                    onClick={() => onAdoptVersion(card.key)}
                  >
                    {I18N.esg.phase1AdoptVersionBtn}
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {!collapsed && activeGroup === 'peer' && (
        <div className={styles.grid}>
          {PEER_MATRIX_PROFILES.map(peer => {
            const peerTx = (peer.thresholds.x / 5) * 100;
            const peerTy = ((5 - peer.thresholds.y) / 5) * 100;
            return (
              <div key={peer.id} className={styles.card}>
                <div className={styles.cardHeader}>
                  <Space size={6} wrap>
                    <span className={styles.cardTitle}>{peer.companyName}</span>
                    <Tag color='cyan' style={{ marginInlineEnd: 0 }}>
                      {peer.tag}
                    </Tag>
                  </Space>
                  <Button
                    size='small'
                    type='link'
                    className={styles.inlineBtn}
                    icon={<ExpandOutlined />}
                    onClick={() => setZoomPeer(peer)}
                  >
                    {I18N.esg.phase1RefMatrixZoomBtn}
                  </Button>
                </div>

                <div className={styles.plot}>
                  <div
                    className={styles.q1}
                    style={{
                      left: `${peerTx}%`,
                      width: `${100 - peerTx}%`,
                      height: `${peerTy}%`,
                    }}
                  />
                  <div
                    className={styles.lineX}
                    style={{ left: `${peerTx}%` }}
                  />
                  <div
                    className={styles.lineY}
                    style={{ top: `${peerTy}%` }}
                  />
                  {peer.points.map((pt, idx) => {
                    const left = Math.min(94, Math.max(6, (pt.x / 5) * 100));
                    const top = Math.min(
                      93,
                      Math.max(7, ((5 - pt.y) / 5) * 100),
                    );
                    return (
                      <Tooltip
                        key={pt.code}
                        title={`${idx + 1}. ${pt.name} (${xLabel}: ${pt.x.toFixed(
                          2,
                        )}, ${yLabel}: ${pt.y.toFixed(2)})`}
                      >
                        <div
                          className={styles.dot}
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

                <div className={styles.peerReport}>{peer.reportTitle}</div>
              </div>
            );
          })}
        </div>
      )}

      <Modal
        open={!!activeZoomCard}
        width={760}
        footer={null}
        title={activeZoomCard?.title}
        onCancel={() => setZoomKey(null)}
      >
        {activeZoomCard && (
          <MatrixCanvas
            topics={activeZoomCard.topics}
            listingMarket={listingMarket}
            thresholds={thresholds}
            scoreScale={scoreScale}
            selectedTopicId={selectedTopicId}
            allowHistoryBaseline={false}
            readOnly
            onSelectTopic={onSelectTopic}
            onDragTopicScore={() => {}}
            onChangeThresholds={() => {}}
          />
        )}
      </Modal>

      <Modal
        open={!!zoomPeer}
        width={760}
        footer={null}
        title={zoomPeer ? `${zoomPeer.companyName} · ${zoomPeer.reportTitle}` : ''}
        onCancel={() => setZoomPeer(null)}
      >
        {zoomPeer && (
          <MatrixCanvas
            topics={zoomPeer.points.map((pt, idx) => ({
              id: pt.code,
              code: pt.code,
              orderNum: idx + 1,
              name: pt.name,
              nameEn: pt.name,
              pillar: pt.pillar,
              enabled: true,
              isStatutoryBase: false,
              sourceTags: ['peer_high_freq'],
              impactBoundary: ['own'],
              definition: '',
              definitionEn: '',
              iroSummary: '',
              financialScore: pt.x,
              impactScore: pt.y,
              initialFinancialScore: pt.x,
              initialImpactScore: pt.y,
            }))}
            listingMarket={listingMarket}
            thresholds={zoomPeer.thresholds}
            scoreScale={5}
            allowHistoryBaseline={false}
            readOnly
            onDragTopicScore={() => {}}
            onChangeThresholds={() => {}}
          />
        )}
      </Modal>

      <Modal
        open={reasonsOpen}
        width={920}
        footer={null}
        title={I18N.esg.phase1RefMatrixAiReasonsModalTitle}
        onCancel={() => setReasonsOpen(false)}
      >
        <Table
          rowKey='id'
          size='small'
          columns={aiReasonColumns}
          dataSource={aiTopics.filter(t => t.enabled)}
          pagination={false}
          scroll={{ y: 420 }}
        />
      </Modal>
    </div>
  );
};

export default ReferenceMatrixStrip;
