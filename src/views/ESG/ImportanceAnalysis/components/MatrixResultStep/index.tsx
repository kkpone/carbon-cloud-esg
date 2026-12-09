import {
  CheckCircleOutlined,
  CheckOutlined,
  CloseOutlined,
  CopyOutlined,
  DownloadOutlined,
  FileTextOutlined,
  HistoryOutlined,
  ReloadOutlined,
  ThunderboltOutlined,
  UploadOutlined,
} from '@ant-design/icons';
import I18N from '@src/lang/I18N';
import {
  Button,
  Checkbox,
  Drawer,
  Input,
  InputNumber,
  Modal,
  Space,
  Switch,
  Table,
  Tabs,
  Tag,
  Tooltip,
  Upload,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import dayjs from 'dayjs';
import { FC, useMemo, useState } from 'react';

import { RouteMaps } from '@/router/route-paths';
import { Toast } from '@/utils';
import { copyToClipboard } from '@/utils/clipboard';

import styles from './index.module.less';
import { AuditLogDrawer } from '../AuditLogDrawer';
import { MatrixCanvas } from '../MatrixCanvas';
import { exportPhase1WorkpaperExcel } from '../../phase1/exportUtils';
import {
  buildDefaultReferenceDocs,
  buildDefaultSurveyState,
} from '../../phase1/mockService';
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
  Phase1AnalysisProject,
  Phase1TopicItem,
  ReferenceDocItem,
  SurveyResponseRecord,
  TopicAuditLogEntry,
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

export const MatrixResultStep: FC<MatrixResultStepProps> = ({
  project,
  onChange,
}) => {
  const [activeTab, setActiveTab] = useState<'responses' | 'matrix'>(
    project.evaluationMode === 'questionnaire' ? 'responses' : 'matrix',
  );
  const [selectedTopicId, setSelectedTopicId] = useState<string | undefined>();
  const [auditDrawerOpen, setAuditDrawerOpen] = useState(false);
  const [statementOpen, setStatementOpen] = useState(false);
  const [pendingAdj, setPendingAdj] = useState<PendingAdjustment | null>(null);
  const [reasonTags, setReasonTags] = useState<string[]>([]);
  const [reasonText, setReasonText] = useState('');
  const [generatingFromDocs, setGeneratingFromDocs] = useState(false);

  const { xLabel, yLabel } = getAxisLabels(project.listingMarket);
  const enabledTopics = useMemo(
    () => project.topics.filter(t => t.enabled),
    [project.topics],
  );

  const survey = useMemo(
    () =>
      project.survey ||
      buildDefaultSurveyState(
        project.companyName,
        project.year,
        enabledTopics.length,
      ),
    [project.survey, project.companyName, project.year, enabledTopics.length],
  );

  const referenceDocs = useMemo(
    () =>
      project.referenceDocs ||
      buildDefaultReferenceDocs(project.companyName, project.year),
    [project.referenceDocs, project.companyName, project.year],
  );

  const surveyStats = useMemo(() => {
    const roleSubmitted = survey.roles.reduce(
      (sum, r) => sum + r.submittedCount,
      0,
    );
    const total = Math.max(roleSubmitted, survey.responses.length);
    const invalidCount = survey.responses.filter(r => !r.valid).length;
    const validCount = Math.max(0, total - invalidCount);
    const rate = total > 0 ? Math.round((validCount / total) * 100) : 0;
    return { total, validCount, invalidCount, rate };
  }, [survey]);

  const presetReasonTags = useMemo(
    () => [
      I18N.esg.phase1AuditTagManagement,
      I18N.esg.phase1AuditTagInterview,
      I18N.esg.phase1AuditTagPeer,
      I18N.esg.phase1AuditTagPolicy,
    ],
    [],
  );

  const shareUrl = `${
    window.location.origin
  }${RouteMaps.ESGImportanceAnalysisFill.replace(':id', project.id)}`;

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
      status: 'in_progress',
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

  const handleRejectSuggestion = (topic: Phase1TopicItem) => {
    if (!topic.aiSuggestion) return;
    onChange({
      ...project,
      topics: project.topics.map(item =>
        item.id === topic.id && item.aiSuggestion
          ? {
              ...item,
              aiSuggestion: {
                ...item.aiSuggestion,
                status: 'rejected' as const,
              },
            }
          : item,
      ),
    });
  };

  const handleGenerateFromDocs = () => {
    setGeneratingFromDocs(true);
    setTimeout(() => {
      const nextTopics = project.topics.map(topic => {
        if (!topic.aiSuggestion) return topic;
        return {
          ...topic,
          financialScore: topic.aiSuggestion.suggestedX,
          impactScore: topic.aiSuggestion.suggestedY,
          aiSuggestion: {
            ...topic.aiSuggestion,
            status: 'accepted' as const,
          },
        };
      });
      const nextProject: Phase1AnalysisProject = {
        ...project,
        topics: nextTopics,
      };
      nextProject.processStatement = buildAutoProcessStatement(nextProject);
      onChange(nextProject);
      setGeneratingFromDocs(false);
      Toast('success', I18N.esg.phase1DocMatrixGeneratedTip);
    }, 350);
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

  const responseColumns: ColumnsType<SurveyResponseRecord> = [
    {
      title: I18N.carbonAccount.userId,
      dataIndex: 'respondentCode',
      width: 110,
    },
    {
      title: I18N.dashborad.role,
      dataIndex: 'roleName',
      width: 170,
    },
    {
      title: I18N.carbonFootprint3.submissionTime,
      dataIndex: 'submittedAt',
      width: 160,
    },
    {
      title: I18N.esg.totalTimeTaken,
      dataIndex: 'durationSec',
      width: 90,
      render: (sec: number) => `${sec}s`,
    },
    {
      title: I18N.esg.otherIssues,
      dataIndex: 'openAnswer',
      ellipsis: true,
      render: (val?: string) => val || '-',
    },
    {
      title: I18N.esg.dataStatus,
      dataIndex: 'valid',
      width: 140,
      render: (valid: boolean, record) => (
        <Space size={6}>
          <Switch
            size='small'
            checked={valid}
            onChange={checked =>
              onChange({
                ...project,
                survey: {
                  ...survey,
                  responses: survey.responses.map(r =>
                    r.id === record.id ? { ...r, valid: checked } : r,
                  ),
                },
              })
            }
          />
          {!valid && record.invalidReason && (
            <Tag color='warning'>{record.invalidReason}</Tag>
          )}
        </Space>
      ),
    },
  ];

  const topicColumns: ColumnsType<Phase1TopicItem> = [
    {
      title: I18N.esg.topicName,
      dataIndex: 'name',
      width: 175,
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
      title: xLabel,
      dataIndex: 'financialScore',
      width: 92,
      render: (val: number, record) => (
        <InputNumber
          size='small'
          min={0.2}
          max={project.scoreScale}
          step={0.1}
          value={val}
          style={{ width: 72 }}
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
      width: 92,
      render: (val: number, record) => (
        <InputNumber
          size='small'
          min={0.2}
          max={project.scoreScale}
          step={0.1}
          value={val}
          style={{ width: 72 }}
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
      width: 155,
      render: (_, record) => {
        const level = resolveDisclosureLevel(
          record,
          project.listingMarket,
          project.thresholds,
        );
        return (
          <Tag color={getDisclosureTagColor(level)}>
            {getDisclosureLabel(level)}
          </Tag>
        );
      },
    },
    ...(project.evaluationMode === 'non_questionnaire'
      ? ([
          {
            title: I18N.esg.phase1ColAiSuggestion,
            key: 'aiSuggestion',
            width: 140,
            render: (_, record) => {
              const sug = record.aiSuggestion;
              if (!sug) return '-';
              if (sug.status !== 'pending') {
                return (
                  <Tag
                    color={sug.status === 'accepted' ? 'success' : 'default'}
                  >
                    {sug.status === 'accepted'
                      ? I18N.esg.phase1SuggestionAccepted
                      : I18N.esg.phase1SuggestionRejected}
                  </Tag>
                );
              }
              return (
                <Space size={4}>
                  <Tooltip title={sug.reasons.map(r => r.summary).join('；')}>
                    <Tag color={ACTION_COLOR[sug.action]}>
                      {getActionLabel(sug.action)}
                    </Tag>
                  </Tooltip>
                  <Button
                    size='small'
                    type='link'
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
                  />
                  <Button
                    size='small'
                    type='link'
                    icon={<CloseOutlined />}
                    onClick={() => handleRejectSuggestion(record)}
                  />
                </Space>
              );
            },
          },
        ] as ColumnsType<Phase1TopicItem>)
      : []),
  ];

  const renderMatrixArea = () => (
    <div className={styles.matrixSection}>
      {project.evaluationMode === 'non_questionnaire' && (
        <div className={styles.docBar}>
          <div className={styles.docChips}>
            <span className={styles.docLabel}>
              {I18N.esg.phase1RefDocsTitle}
            </span>
            {referenceDocs.map(doc => (
              <Tag
                key={doc.id}
                closable
                icon={<FileTextOutlined />}
                onClose={() =>
                  onChange({
                    ...project,
                    referenceDocs: referenceDocs.filter(
                      item => item.id !== doc.id,
                    ),
                  })
                }
              >
                {doc.name}
              </Tag>
            ))}
          </div>
          <Space>
            <Upload
              showUploadList={false}
              beforeUpload={file => {
                const newDoc: ReferenceDocItem = {
                  id: `doc-${Date.now()}`,
                  name: file.name,
                  docType: 'policy',
                  uploadedAt: dayjs().format('YYYY-MM-DD'),
                };
                onChange({
                  ...project,
                  referenceDocs: [...referenceDocs, newDoc],
                });
                return false;
              }}
            >
              <Button size='small' icon={<UploadOutlined />}>
                {I18N.esg.phase1UploadRefDocBtn}
              </Button>
            </Upload>
            <Button
              size='small'
              type='primary'
              icon={<ThunderboltOutlined />}
              loading={generatingFromDocs}
              onClick={handleGenerateFromDocs}
            >
              {I18N.esg.phase1GenMatrixFromDocsBtn}
            </Button>
          </Space>
        </div>
      )}

      <div className={styles.actionRow}>
        <Space>
          {project.approvedVersion && (
            <Tag icon={<CheckCircleOutlined />} color='success'>
              {project.approvedVersion}
            </Tag>
          )}
        </Space>
        <Space wrap>
          <Button
            size='small'
            icon={<FileTextOutlined />}
            onClick={() => setStatementOpen(true)}
          >
            {I18N.esg.phase1ProcessStatementTitle}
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
            icon={<DownloadOutlined />}
            onClick={() => exportPhase1WorkpaperExcel(project)}
          >
            {I18N.esg.phase1ExportExcelBtn}
          </Button>
          <Button
            size='small'
            type='primary'
            icon={<CheckCircleOutlined />}
            onClick={handleApproveVersion}
          >
            {I18N.esg.phase1ApproveVersionBtn}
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
          <Table
            rowKey='id'
            size='small'
            columns={topicColumns}
            dataSource={enabledTopics}
            pagination={false}
            scroll={{ x: 560, y: 540 }}
            rowClassName={record =>
              record.id === selectedTopicId ? styles.selectedRow : ''
            }
          />
        </div>
      </div>
    </div>
  );

  const renderSurveyResponsesArea = () => (
    <div className={styles.responsesSection}>
      <div className={styles.responsesTop}>
        <div className={styles.statRow}>
          <div className={styles.statItem}>
            <span className={styles.statLabel}>
              {I18N.esg.totalSubmittedQuestions}
            </span>
            <span className={styles.statValue}>{surveyStats.total}</span>
          </div>
          <div className={styles.statItem}>
            <span className={styles.statLabel}>
              {I18N.esg.phase1ValidResponses}
            </span>
            <span className={styles.statValue}>{surveyStats.validCount}</span>
          </div>
          <div className={styles.statItem}>
            <span className={styles.statLabel}>{I18N.esg.phase1ValidRate}</span>
            <span className={styles.statValue}>{surveyStats.rate}%</span>
          </div>
          <div className={styles.statItem}>
            <span className={styles.statLabel}>
              {I18N.esg.phase1FilteredInvalid}
            </span>
            <span className={styles.statValue}>{surveyStats.invalidCount}</span>
          </div>
        </div>
        <Space>
          <Button
            icon={<CopyOutlined />}
            onClick={() =>
              copyToClipboard(shareUrl).then(() =>
                Toast('success', I18N.carbonFootprint3.copySuccessful),
              )
            }
          >
            {I18N.questionnaire.questionnaireLink}
          </Button>
          <Button type='primary' onClick={() => setActiveTab('matrix')}>
            {I18N.esg.phase1ViewMatrixTabBtn}
          </Button>
        </Space>
      </div>

      <div className={styles.roleTags}>
        {survey.roles.map(r => (
          <Tag key={r.id}>
            {r.name}：{r.submittedCount}
          </Tag>
        ))}
      </div>

      <Table
        rowKey='id'
        size='middle'
        columns={responseColumns}
        dataSource={survey.responses}
        pagination={false}
      />
    </div>
  );

  return (
    <div className={styles.wrapper}>
      {project.evaluationMode === 'questionnaire' ? (
        <Tabs
          activeKey={activeTab}
          onChange={key => setActiveTab(key as 'responses' | 'matrix')}
          items={[
            {
              key: 'responses',
              label: I18N.esg.questionnaireCollectionSituation,
              children: renderSurveyResponsesArea(),
            },
            {
              key: 'matrix',
              label: I18N.esg.importantIssues2,
              children: renderMatrixArea(),
            },
          ]}
        />
      ) : (
        renderMatrixArea()
      )}

      <Drawer
        open={statementOpen}
        width={520}
        title={I18N.esg.phase1ProcessStatementTitle}
        extra={
          <Button
            size='small'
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
        onClose={() => setStatementOpen(false)}
      >
        <Input.TextArea
          autoSize={{ minRows: 6, maxRows: 14 }}
          value={project.processStatement}
          onChange={e =>
            onChange({ ...project, processStatement: e.target.value })
          }
        />
      </Drawer>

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
