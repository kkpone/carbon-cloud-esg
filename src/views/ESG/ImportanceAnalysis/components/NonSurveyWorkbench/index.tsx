import {
  CheckCircleOutlined,
  CheckOutlined,
  CloseOutlined,
  DownloadOutlined,
  HistoryOutlined,
  ReloadOutlined,
  ThunderboltOutlined,
} from '@ant-design/icons';
import I18N from '@src/lang/I18N';
import {
  Button,
  Card,
  Checkbox,
  Input,
  InputNumber,
  Modal,
  Segmented,
  Space,
  Table,
  Tag,
  Tooltip,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import dayjs from 'dayjs';
import { FC, useMemo, useState } from 'react';

import { Toast } from '@/utils';

import styles from './index.module.less';
import { AuditLogDrawer } from '../AuditLogDrawer';
import { MatrixCanvas } from '../MatrixCanvas';
import { exportPhase1WorkpaperExcel } from '../../phase1/exportUtils';
import { buildCandidateTopicsByMarket } from '../../phase1/mockService';
import {
  buildAutoProcessStatement,
  getAxisLabels,
  getDisclosureLabel,
  getDisclosureTagColor,
  resolveDisclosureLevel,
} from '../../phase1/rules';
import {
  AiSuggestionAction,
  MatrixThresholds,
  NonSurveyInitStrategy,
  Phase1AnalysisProject,
  Phase1TopicItem,
  TopicAuditLogEntry,
} from '../../phase1/types';

interface NonSurveyWorkbenchProps {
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

const ACTION_COLOR_MAP: Record<AiSuggestionAction, string> = {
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

const getReasonSourceLabel = (
  source: 'policy' | 'peer' | 'interview' | 'self',
): string => {
  const map = {
    policy: I18N.esg.phase1ReasonPolicy,
    peer: I18N.esg.phase1ReasonPeer,
    interview: I18N.esg.phase1ReasonInterview,
    self: I18N.esg.phase1ReasonSelf,
  };
  return map[source];
};

export const NonSurveyWorkbench: FC<NonSurveyWorkbenchProps> = ({
  project,
  onChange,
}) => {
  const [selectedTopicId, setSelectedTopicId] = useState<string | undefined>();
  const [auditDrawerOpen, setAuditDrawerOpen] = useState(false);
  const [pendingAdj, setPendingAdj] = useState<PendingAdjustment | null>(null);
  const [reasonTags, setReasonTags] = useState<string[]>([]);
  const [reasonText, setReasonText] = useState('');

  const { xLabel, yLabel } = getAxisLabels(project.listingMarket);
  const enabledTopics = useMemo(
    () => project.topics.filter(t => t.enabled),
    [project.topics],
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

  const pendingSuggestionCount = useMemo(
    () =>
      enabledTopics.filter(t => t.aiSuggestion?.status === 'pending').length,
    [enabledTopics],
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

    const nextTopics = project.topics.map(item =>
      item.id === topic.id ? updatedTopic : item,
    );
    const nextProject: Phase1AnalysisProject = {
      ...project,
      status: 'in_progress',
      topics: nextTopics,
      auditLogs: [logEntry, ...project.auditLogs],
    };
    nextProject.processStatement = buildAutoProcessStatement(nextProject);
    onChange(nextProject);
    setPendingAdj(null);
    Toast('success', I18N.esg.phase1AdjustSavedTip);
  };

  const handleRejectSuggestion = (topic: Phase1TopicItem) => {
    if (!topic.aiSuggestion) return;
    const nextTopics = project.topics.map(item =>
      item.id === topic.id && item.aiSuggestion
        ? {
            ...item,
            aiSuggestion: { ...item.aiSuggestion, status: 'rejected' as const },
          }
        : item,
    );
    onChange({ ...project, topics: nextTopics });
    Toast('info', I18N.esg.phase1SuggestionRejectedTip);
  };

  const handleSwitchStrategy = (nextStrategy: NonSurveyInitStrategy) => {
    const regenerated = buildCandidateTopicsByMarket(
      project.listingMarket,
      nextStrategy,
    );
    const nextProject: Phase1AnalysisProject = {
      ...project,
      nonSurveyStrategy: nextStrategy,
      topics: regenerated,
    };
    nextProject.processStatement = buildAutoProcessStatement(nextProject);
    onChange(nextProject);
    Toast('success', I18N.esg.phase1StrategySwitchedTip);
  };

  const handleChangeThresholds = (nextThresholds: MatrixThresholds) => {
    const nextProject: Phase1AnalysisProject = {
      ...project,
      thresholds: nextThresholds,
    };
    nextProject.processStatement = buildAutoProcessStatement(nextProject);
    onChange(nextProject);
  };

  const handleApproveVersion = () => {
    const version = `v1.0-${dayjs().format('YYYYMMDD-HHmm')}`;
    const nextProject: Phase1AnalysisProject = {
      ...project,
      status: 'approved',
      approvedVersion: version,
      approvedAt: dayjs().format('YYYY-MM-DD HH:mm'),
    };
    nextProject.processStatement = buildAutoProcessStatement(nextProject);
    onChange(nextProject);
    Toast(
      'success',
      I18N.template(I18N.esg.phase1VersionApprovedTip, { val1: version }),
    );
  };

  const columns: ColumnsType<Phase1TopicItem> = [
    {
      title: I18N.esg.topicName,
      dataIndex: 'name',
      width: 190,
      fixed: 'left',
      render: (_, record) => (
        <div
          className={styles.topicCell}
          onClick={() => setSelectedTopicId(record.id)}
        >
          <div className={styles.topicCellTitle}>
            <span className={styles.orderBadge}>{record.orderNum}</span>
            <span>{record.name}</span>
          </div>
          {record.prevYear ? (
            <div className={styles.prevMeta}>
              {I18N.esg.phase1PrevYearShort}: X {record.prevYear.x.toFixed(1)} /
              Y {record.prevYear.y.toFixed(1)}
            </div>
          ) : (
            <Tag color='blue' className={styles.newTag}>
              {I18N.esg.phase1NewThisYear}
            </Tag>
          )}
        </div>
      ),
    },
    {
      title: I18N.esg.phase1ColAiSuggestion,
      key: 'aiSuggestion',
      width: 240,
      render: (_, record) => {
        const sug = record.aiSuggestion;
        if (!sug) {
          return <span className={styles.mutedText}>-</span>;
        }
        return (
          <div className={styles.suggestionCell}>
            <div className={styles.suggestionTop}>
              <Tag color={ACTION_COLOR_MAP[sug.action]}>
                {getActionLabel(sug.action)}
              </Tag>
              <span className={styles.suggestedCoord}>
                X:{sug.suggestedX.toFixed(2)} / Y:{sug.suggestedY.toFixed(2)}
              </span>
            </div>
            <div className={styles.reasonList}>
              {sug.reasons.map(r => (
                <div
                  key={`${r.source}-${r.summary}`}
                  className={styles.reasonLine}
                >
                  【{getReasonSourceLabel(r.source)}】{r.summary}
                </div>
              ))}
            </div>
            {sug.status === 'pending' ? (
              <Space size={6} className={styles.suggestionActions}>
                <Button
                  size='small'
                  type='primary'
                  icon={<CheckOutlined />}
                  onClick={() =>
                    openAdjustmentDialog({
                      topic: record,
                      nextX: sug.suggestedX,
                      nextY: sug.suggestedY,
                      triggerType: 'ai_accept',
                      defaultReasonText: sug.reasons
                        .map(r => r.summary)
                        .join('；'),
                      acceptAiSuggestion: true,
                    })
                  }
                >
                  {I18N.esg.phase1AcceptBtn}
                </Button>
                <Button
                  size='small'
                  icon={<CloseOutlined />}
                  onClick={() => handleRejectSuggestion(record)}
                >
                  {I18N.esg.phase1RejectBtn}
                </Button>
              </Space>
            ) : (
              <Tag color={sug.status === 'accepted' ? 'success' : 'default'}>
                {sug.status === 'accepted'
                  ? I18N.esg.phase1SuggestionAccepted
                  : I18N.esg.phase1SuggestionRejected}
              </Tag>
            )}
          </div>
        );
      },
    },
    {
      title: `${xLabel} (X)`,
      dataIndex: 'financialScore',
      width: 112,
      render: (val: number, record) => (
        <InputNumber
          size='small'
          min={0.2}
          max={project.scoreScale}
          step={0.1}
          value={val}
          style={{ width: 84 }}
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
      title: `${yLabel} (Y)`,
      dataIndex: 'impactScore',
      width: 112,
      render: (val: number, record) => (
        <InputNumber
          size='small'
          min={0.2}
          max={project.scoreScale}
          step={0.1}
          value={val}
          style={{ width: 84 }}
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
    {
      title: I18N.esg.phase1ColDisclosure,
      key: 'disclosure',
      width: 170,
      render: (_, record) => {
        const level = resolveDisclosureLevel(
          record,
          project.listingMarket,
          project.thresholds,
        );
        return (
          <Tooltip title={record.iroSummary}>
            <Tag color={getDisclosureTagColor(level)}>
              {getDisclosureLabel(level)}
            </Tag>
          </Tooltip>
        );
      },
    },
  ];

  return (
    <div className={styles.workbench}>
      <div className={styles.topBar}>
        <Space wrap size={12}>
          {project.evaluationMode === 'non_questionnaire' && (
            <Segmented
              value={project.nonSurveyStrategy}
              options={[
                {
                  value: 'history_matrix',
                  label: I18N.esg.phase1StrategyHistory,
                },
                {
                  value: 'fresh_multi_source',
                  label: I18N.esg.phase1StrategyFresh,
                },
              ]}
              onChange={val =>
                handleSwitchStrategy(val as NonSurveyInitStrategy)
              }
            />
          )}
          {pendingSuggestionCount > 0 && (
            <Tag icon={<ThunderboltOutlined />} color='processing'>
              {I18N.template(I18N.esg.phase1PendingSuggestionsTag, {
                val1: String(pendingSuggestionCount),
              })}
            </Tag>
          )}
          {project.approvedVersion && (
            <Tag icon={<CheckCircleOutlined />} color='success'>
              {project.approvedVersion}
            </Tag>
          )}
        </Space>
        <Space wrap>
          <Button
            icon={<HistoryOutlined />}
            onClick={() => setAuditDrawerOpen(true)}
          >
            {I18N.template(I18N.esg.phase1AuditBtnWithCount, {
              val1: String(project.auditLogs.length),
            })}
          </Button>
          <Button
            icon={<DownloadOutlined />}
            onClick={() => exportPhase1WorkpaperExcel(project)}
          >
            {I18N.esg.phase1ExportExcelBtn}
          </Button>
          <Button
            type='primary'
            icon={<CheckCircleOutlined />}
            onClick={handleApproveVersion}
          >
            {I18N.esg.phase1ApproveVersionBtn}
          </Button>
        </Space>
      </div>

      <div className={styles.splitGrid}>
        <div className={styles.leftPanel}>
          <Table
            rowKey='id'
            size='small'
            columns={columns}
            dataSource={enabledTopics}
            pagination={false}
            scroll={{ x: 820, y: 560 }}
            rowClassName={record =>
              record.id === selectedTopicId ? styles.selectedRow : ''
            }
          />
        </div>
        <div className={styles.rightPanel}>
          <MatrixCanvas
            topics={project.topics}
            listingMarket={project.listingMarket}
            thresholds={project.thresholds}
            scoreScale={project.scoreScale}
            selectedTopicId={selectedTopicId}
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
      </div>

      <Card
        size='small'
        title={I18N.esg.phase1ProcessStatementTitle}
        extra={
          <Button
            size='small'
            type='link'
            icon={<ReloadOutlined />}
            onClick={() => {
              const nextStatement = buildAutoProcessStatement(project);
              onChange({ ...project, processStatement: nextStatement });
              Toast('success', I18N.esg.phase1ProcessStatementRegenTip);
            }}
          >
            {I18N.esg.phase1ProcessStatementRegenBtn}
          </Button>
        }
      >
        <Input.TextArea
          autoSize={{ minRows: 3, maxRows: 6 }}
          value={project.processStatement}
          onChange={e =>
            onChange({ ...project, processStatement: e.target.value })
          }
        />
      </Card>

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

export default NonSurveyWorkbench;
