import {
  DownOutlined,
  ExpandOutlined,
  InfoCircleOutlined,
  UpOutlined,
} from '@ant-design/icons';
import I18N from '@src/lang/I18N';
import { Alert, Button, Empty, Modal, Space, Table, Tag, Tooltip } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import classNames from 'classnames';
import { FC, useState } from 'react';

import styles from './index.module.less';
import { MatrixCanvas } from '../../../MatrixCanvas';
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
  const [collapsed, setCollapsed] = useState(false);
  const [zoomKey, setZoomKey] = useState<
    Exclude<MatrixVersionKey, 'final'> | null
  >(null);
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
      title: `1. ${I18N.esg.phase1MatrixVerPriorShort}`,
      topics: priorTopics,
      emptyText: I18N.esg.phase1NoPriorMatrixTip,
    },
    {
      key: 'survey',
      title: `2. ${I18N.esg.phase1MatrixVerSurveyShort}（${validSurveyCount}）`,
      topics: surveyTopics,
      emptyText: I18N.esg.phase1NoSurveyScoresTip,
    },
    {
      key: 'ai_suggested',
      title: `3. ${I18N.esg.phase1MatrixVerAiShort}`,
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
          <span className={styles.title}>
            {I18N.esg.phase1RefMatrixSectionTitle}
          </span>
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

      {!collapsed && (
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
                      const left = (topic.financialScore / scoreScale) * 100;
                      const top =
                        ((scoreScale - topic.impactScore) / scoreScale) * 100;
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
        open={reasonsOpen}
        width={920}
        footer={null}
        title={I18N.esg.phase1RefMatrixAiReasonsModalTitle}
        onCancel={() => setReasonsOpen(false)}
      >
        <Alert
          type='info'
          showIcon
          className={styles.aiReasonBanner}
          message={I18N.esg.phase1AiReasonBannerTitle}
          description={I18N.esg.phase1AiReasonBannerDesc}
        />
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
