import {
  DownloadOutlined,
  HistoryOutlined,
  ThunderboltOutlined,
} from '@ant-design/icons';
import I18N from '@src/lang/I18N';
import {
  Button,
  Checkbox,
  Input,
  InputNumber,
  Modal,
  Space,
  Table,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import classNames from 'classnames';
import dayjs from 'dayjs';
import { FC, useMemo, useState } from 'react';

import { Toast } from '@/utils';

import styles from './index.module.less';
import { ReferenceMatrixStrip } from './components/ReferenceMatrixStrip';
import { AuditLogDrawer } from '../AuditLogDrawer';
import { MatrixCanvas } from '../MatrixCanvas';
import { exportPhase1WorkpaperExcel } from '../../phase1/exportUtils';
import {
  PEER_MATRIX_PROFILES,
  synthesizeMatrixFromPeers,
} from '../../phase1/peerMatrices';
import {
  buildAutoProcessStatement,
  getAxisLabels,
  resolveDisclosureLevel,
} from '../../phase1/rules';
import {
  MatrixThresholds,
  MatrixVersionKey,
  Phase1AnalysisProject,
  Phase1TopicItem,
  TopicAuditLogEntry,
  TopicPillar,
} from '../../phase1/types';

interface MatrixResultStepProps {
  project: Phase1AnalysisProject;
  onChange: (next: Phase1AnalysisProject) => void;
}

interface PendingAdjustment {
  topic: Phase1TopicItem;
  nextX: number;
  nextY: number;
  triggerType: TopicAuditLogEntry['triggerType'];
  defaultReasonText: string;
  acceptAiSuggestion?: boolean;
}

const PILLAR_ORDER: TopicPillar[] = ['E', 'S', 'G'];

const getPillarLabel = (pillar: TopicPillar): string => {
  if (pillar === 'E') return I18N.esg.environment;
  if (pillar === 'S') return I18N.esg.society;
  return I18N.esg.governance;
};

export const MatrixResultStep: FC<MatrixResultStepProps> = ({
  project,
  onChange,
}) => {
  const [selectedTopicId, setSelectedTopicId] = useState<string | undefined>();
  const [auditDrawerOpen, setAuditDrawerOpen] = useState(false);
  const [pendingAdj, setPendingAdj] = useState<PendingAdjustment | null>(null);
  const [reasonTags, setReasonTags] = useState<string[]>([]);
  const [reasonText, setReasonText] = useState('');
  const [generatingFromDocs, setGeneratingFromDocs] = useState(false);

  const { xLabel, yLabel } = getAxisLabels(project.listingMarket);
  const enabledTopics = useMemo(
    () => project.topics.filter(t => t.enabled),
    [project.topics],
  );

  const hasPriorData = useMemo(
    () => enabledTopics.some(t => Boolean(t.prevYear)),
    [enabledTopics],
  );

  const validSurveyCount = useMemo(
    () => (project.survey?.responses || []).filter(r => r.valid).length,
    [project.survey?.responses],
  );

  const priorTopics = useMemo<Phase1TopicItem[]>(
    () =>
      project.topics
        .filter(t => Boolean(t.prevYear))
        .map(t => ({
          ...t,
          financialScore: t.prevYear!.x,
          impactScore: t.prevYear!.y,
        })),
    [project.topics],
  );

  const surveyTopics = useMemo<Phase1TopicItem[]>(() => {
    if (validSurveyCount === 0) return [];
    return project.topics
      .filter(t => Boolean(t.surveyScore))
      .map(t => ({
        ...t,
        financialScore: t.surveyScore!.x,
        impactScore: t.surveyScore!.y,
      }));
  }, [project.topics, validSurveyCount]);

  const aiTopics = useMemo<Phase1TopicItem[]>(() => {
    const synthesized = synthesizeMatrixFromPeers(
      project.topics,
      PEER_MATRIX_PROFILES,
      project.scoreScale,
    );
    return project.topics.map((topic, idx) => ({
      ...topic,
      financialScore: topic.aiScore?.x ?? synthesized[idx].financialScore,
      impactScore: topic.aiScore?.y ?? synthesized[idx].impactScore,
    }));
  }, [project.topics, project.scoreScale]);

  const selectedTopicName = useMemo(
    () => enabledTopics.find(t => t.id === selectedTopicId)?.name,
    [enabledTopics, selectedTopicId],
  );

  const groupedTopics = useMemo(
    () =>
      PILLAR_ORDER.map(pillar => ({
        pillar,
        label: getPillarLabel(pillar),
        items: enabledTopics.filter(t => t.pillar === pillar),
      })).filter(group => group.items.length > 0),
    [enabledTopics],
  );

  const presetReasonTags = useMemo(
    () => [
      I18N.esg.phase1AuditTagManagement,
      I18N.esg.phase1AuditTagInterview,
      I18N.esg.phase1AuditTagPeer,
      I18N.esg.phase1AuditTagPolicy,
    ],
    [],
  );

  const openAdjustmentDialog = (adj: PendingAdjustment) => {
    setPendingAdj(adj);
    setReasonTags([presetReasonTags[0]]);
    setReasonText(adj.defaultReasonText);
  };

  const commitAdjustment = () => {
    if (!pendingAdj) return;
    const { topic, nextX, nextY, triggerType, acceptAiSuggestion } = pendingAdj;
    const beforeDisclosure = resolveDisclosureLevel(
      topic,
      project.listingMarket,
      project.thresholds,
    );
    const updatedTopic: Phase1TopicItem = {
      ...topic,
      financialScore: nextX,
      impactScore: nextY,
      aiSuggestion:
        acceptAiSuggestion && topic.aiSuggestion
          ? { ...topic.aiSuggestion, status: 'accepted' }
          : topic.aiSuggestion,
    };
    const afterDisclosure = resolveDisclosureLevel(
      updatedTopic,
      project.listingMarket,
      project.thresholds,
    );

    const logEntry: TopicAuditLogEntry = {
      id: `log-${Date.now()}`,
      topicId: topic.id,
      topicCode: topic.code,
      topicName: topic.name,
      beforeX: topic.financialScore,
      beforeY: topic.impactScore,
      beforeDisclosure,
      afterX: nextX,
      afterY: nextY,
      afterDisclosure,
      reasonTags: reasonTags.length > 0 ? reasonTags : [presetReasonTags[0]],
      reasonText: reasonText.trim(),
      operator: I18N.esg.phase1DefaultOperator,
      operatedAt: dayjs().format('YYYY-MM-DD HH:mm:ss'),
      triggerType,
    };

    const nextProject: Phase1AnalysisProject = {
      ...project,
      status: project.status === 'approved' ? 'approved' : 'in_progress',
      topics: project.topics.map(item =>
        item.id === topic.id ? updatedTopic : item,
      ),
      auditLogs: [logEntry, ...project.auditLogs],
    };
    nextProject.processStatement = buildAutoProcessStatement(nextProject);
    onChange(nextProject);
    setPendingAdj(null);
    Toast('success', I18N.esg.phase1AdjustSavedTip);
  };

  const handleGenerateAiMatrix = () => {
    setGeneratingFromDocs(true);
    setTimeout(() => {
      const synthesized = synthesizeMatrixFromPeers(
        project.topics,
        PEER_MATRIX_PROFILES,
        project.scoreScale,
      );
      const nextTopics = project.topics.map((topic, idx) => {
        const nextX =
          topic.aiSuggestion?.suggestedX ?? synthesized[idx].financialScore;
        const nextY =
          topic.aiSuggestion?.suggestedY ?? synthesized[idx].impactScore;
        return {
          ...topic,
          aiScore: { x: nextX, y: nextY },
          financialScore: nextX,
          impactScore: nextY,
        };
      });
      const nextProject: Phase1AnalysisProject = {
        ...project,
        topics: nextTopics,
      };
      nextProject.processStatement = buildAutoProcessStatement(nextProject);
      onChange(nextProject);
      setGeneratingFromDocs(false);
      Toast('success', I18N.esg.phase1PeerAiSynthesizedTip);
    }, 350);
  };

  const handleAdoptVersionIntoFinal = (
    version: Exclude<MatrixVersionKey, 'final'>,
  ) => {
    const scoreMap = new Map<string, { x: number; y: number }>();
    if (version === 'prior_year') {
      project.topics.forEach(t => {
        if (t.prevYear) scoreMap.set(t.id, { x: t.prevYear.x, y: t.prevYear.y });
      });
    } else if (version === 'ai_suggested') {
      aiTopics.forEach(t => {
        scoreMap.set(t.id, { x: t.financialScore, y: t.impactScore });
      });
    } else if (version === 'survey') {
      project.topics.forEach(t => {
        if (t.surveyScore) {
          scoreMap.set(t.id, { x: t.surveyScore.x, y: t.surveyScore.y });
        }
      });
    }

    if (scoreMap.size === 0) {
      Toast(
        'warn',
        version === 'survey'
          ? I18N.esg.phase1NoSurveyScoresTip
          : I18N.esg.phase1NoPriorMatrixTip,
      );
      return;
    }

    const nextTopics = project.topics.map(t => {
      const target = scoreMap.get(t.id);
      if (!target) return t;
      return {
        ...t,
        financialScore: target.x,
        impactScore: target.y,
      };
    });
    const nextProject: Phase1AnalysisProject = {
      ...project,
      status: project.status === 'approved' ? 'approved' : 'in_progress',
      topics: nextTopics,
    };
    nextProject.processStatement = buildAutoProcessStatement(nextProject);
    onChange(nextProject);

    const verLabelMap: Record<Exclude<MatrixVersionKey, 'final'>, string> = {
      prior_year: I18N.esg.phase1MatrixVerPriorShort,
      ai_suggested: I18N.esg.phase1MatrixVerAiShort,
      survey: I18N.esg.phase1MatrixVerSurveyShort,
    };
    Toast(
      'success',
      version === 'survey'
        ? I18N.esg.phase1ImportSurveyScoresTip
        : I18N.template(I18N.esg.phase1AdoptVersionTip, {
            val1: verLabelMap[version],
          }),
    );
  };

  const handleChangeThresholds = (nextThresholds: MatrixThresholds) => {
    const nextProject: Phase1AnalysisProject = {
      ...project,
      thresholds: nextThresholds,
    };
    nextProject.processStatement = buildAutoProcessStatement(nextProject);
    onChange(nextProject);
  };

  const topicColumns: ColumnsType<Phase1TopicItem> = [
    {
      title: I18N.esg.topicName,
      dataIndex: 'name',
      width: 170,
      fixed: 'left',
      render: (_, record) => (
        <div
          className={styles.topicCell}
          onClick={() => setSelectedTopicId(record.id)}
        >
          <span className={styles.orderBadge}>{record.orderNum}</span>
          <span className={styles.topicName}>{record.name}</span>
        </div>
      ),
    },
    {
      title: I18N.esg.phase1ColRefScores,
      key: 'refScores',
      width: 112,
      render: (_, record) => (
        <div className={styles.refScoreList}>
          <span>
            {record.prevYear
              ? `${record.prevYear.x.toFixed(1)} / ${record.prevYear.y.toFixed(1)}`
              : '-'}
          </span>
          <span>
            {record.surveyScore && validSurveyCount > 0
              ? `${record.surveyScore.x.toFixed(1)} / ${record.surveyScore.y.toFixed(1)}`
              : '-'}
          </span>
        </div>
      ),
    },
    {
      title: xLabel,
      dataIndex: 'financialScore',
      width: 86,
      render: (val: number, record) => (
        <InputNumber
          size='small'
          min={0.2}
          max={project.scoreScale}
          step={0.1}
          value={val}
          style={{ width: 70 }}
          onBlur={e => {
            const parsed = Number(e.target.value);
            if (!Number.isNaN(parsed) && parsed !== val) {
              openAdjustmentDialog({
                topic: record,
                nextX: Number(
                  Math.min(project.scoreScale, Math.max(0.2, parsed)).toFixed(
                    2,
                  ),
                ),
                nextY: record.impactScore,
                triggerType: 'table_edit',
                defaultReasonText: '',
              });
            }
          }}
        />
      ),
    },
    {
      title: yLabel,
      dataIndex: 'impactScore',
      width: 86,
      render: (val: number, record) => (
        <InputNumber
          size='small'
          min={0.2}
          max={project.scoreScale}
          step={0.1}
          value={val}
          style={{ width: 70 }}
          onBlur={e => {
            const parsed = Number(e.target.value);
            if (!Number.isNaN(parsed) && parsed !== val) {
              openAdjustmentDialog({
                topic: record,
                nextX: record.financialScore,
                nextY: Number(
                  Math.min(project.scoreScale, Math.max(0.2, parsed)).toFixed(
                    2,
                  ),
                ),
                triggerType: 'table_edit',
                defaultReasonText: '',
              });
            }
          }}
        />
      ),
    },
  ];

  return (
    <div className={styles.wrapper}>
      <div className={styles.matrixSection}>
        <ReferenceMatrixStrip
          listingMarket={project.listingMarket}
          thresholds={project.thresholds}
          scoreScale={project.scoreScale}
          priorTopics={priorTopics}
          surveyTopics={surveyTopics}
          aiTopics={aiTopics}
          validSurveyCount={validSurveyCount}
          selectedTopicId={selectedTopicId}
          selectedTopicName={selectedTopicName}
          onSelectTopic={setSelectedTopicId}
          onAdoptVersion={handleAdoptVersionIntoFinal}
        />

        <div className={styles.actionRow}>
          <Space wrap size={10}>
            <span className={styles.currentSectionTitle}>
              {I18N.esg.phase1CurrentMatrixSectionTitle}
            </span>
          </Space>
          <Space wrap>
            <Button
              size='small'
              icon={<ThunderboltOutlined />}
              loading={generatingFromDocs}
              onClick={handleGenerateAiMatrix}
            >
              {I18N.esg.phase1AiGenerateMatrixBtn}
            </Button>
            <Button
              size='small'
              icon={<HistoryOutlined />}
              onClick={() => setAuditDrawerOpen(true)}
            >
              {I18N.template(I18N.esg.phase1AuditBtnWithCount, {
                val1: String(project.auditLogs.length),
              })}
            </Button>
            <Button
              size='small'
              type='primary'
              icon={<DownloadOutlined />}
              onClick={() => exportPhase1WorkpaperExcel(project)}
            >
              {I18N.esg.phase1ExportExcelBtn}
            </Button>
          </Space>
        </div>

        <div className={styles.splitGrid}>
          <div className={styles.canvasCol}>
            <MatrixCanvas
              topics={project.topics}
              listingMarket={project.listingMarket}
              thresholds={project.thresholds}
              scoreScale={project.scoreScale}
              selectedTopicId={selectedTopicId}
              allowHistoryBaseline={hasPriorData}
              onSelectTopic={setSelectedTopicId}
              onDragTopicScore={(topicId, nextX, nextY) => {
                const target = project.topics.find(t => t.id === topicId);
                if (!target) return;
                openAdjustmentDialog({
                  topic: target,
                  nextX,
                  nextY,
                  triggerType: 'canvas_drag',
                  defaultReasonText: '',
                });
              }}
              onChangeThresholds={handleChangeThresholds}
            />
          </div>
          <div className={styles.tableCol}>
            <div className={styles.pillarGroupList}>
              {groupedTopics.map(group => (
                <div key={group.pillar} className={styles.pillarGroup}>
                  <div
                    className={classNames(styles.pillarHeader, {
                      [styles.pillarHeaderE]: group.pillar === 'E',
                      [styles.pillarHeaderS]: group.pillar === 'S',
                      [styles.pillarHeaderG]: group.pillar === 'G',
                    })}
                  >
                    <span>
                      {group.pillar} · {group.label}（{group.items.length}）
                    </span>
                  </div>
                  <Table
                    rowKey='id'
                    size='small'
                    columns={topicColumns}
                    dataSource={group.items}
                    pagination={false}
                    scroll={{ x: 460 }}
                    rowClassName={record =>
                      record.id === selectedTopicId ? styles.selectedRow : ''
                    }
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <Modal
        open={!!pendingAdj}
        title={I18N.esg.phase1AdjustModalTitle}
        onCancel={() => setPendingAdj(null)}
        onOk={commitAdjustment}
      >
        {pendingAdj && (
          <div className={styles.adjustModalBody}>
            <div className={styles.adjustSummary}>
              <strong>{pendingAdj.topic.name}</strong>
              <div>
                {xLabel}: {pendingAdj.topic.financialScore.toFixed(2)} →{' '}
                {pendingAdj.nextX.toFixed(2)} ｜ {yLabel}:{' '}
                {pendingAdj.topic.impactScore.toFixed(2)} →{' '}
                {pendingAdj.nextY.toFixed(2)}
              </div>
            </div>
            <div>
              <div className={styles.fieldLabel}>
                {I18N.esg.phase1AdjustReasonTagLabel}
              </div>
              <Checkbox.Group
                options={presetReasonTags}
                value={reasonTags}
                onChange={vals => setReasonTags(vals as string[])}
              />
            </div>
            <div>
              <div className={styles.fieldLabel}>
                {I18N.esg.phase1AdjustReasonTextLabel}
              </div>
              <Input.TextArea
                rows={3}
                value={reasonText}
                placeholder={I18N.esg.phase1AdjustReasonPlaceholder}
                onChange={e => setReasonText(e.target.value)}
              />
            </div>
          </div>
        )}
      </Modal>

      <AuditLogDrawer
        open={auditDrawerOpen}
        project={project}
        onClose={() => setAuditDrawerOpen(false)}
      />
    </div>
  );
};

export default MatrixResultStep;
