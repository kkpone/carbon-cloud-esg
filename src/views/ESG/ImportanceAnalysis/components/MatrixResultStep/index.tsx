import {
  CheckCircleOutlined,
  CheckOutlined,
  CloseOutlined,
  CopyOutlined,
  DownloadOutlined,
  FileTextOutlined,
  HistoryOutlined,
  LinkOutlined,
  SettingOutlined,
  ThunderboltOutlined,
  UploadOutlined,
} from '@ant-design/icons';
import I18N from '@src/lang/I18N';
import {
  Alert,
  Button,
  Checkbox,
  Descriptions,
  Drawer,
  Input,
  InputNumber,
  Modal,
  QRCode,
  Select,
  Space,
  Switch,
  Table,
  Tabs,
  Tag,
  Tooltip,
  Upload,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import classNames from 'classnames';
import dayjs from 'dayjs';
import { FC, useMemo, useRef, useState } from 'react';

import { RouteMaps } from '@/router/route-paths';
import { downloadFile, Toast } from '@/utils';
import { copyToClipboard } from '@/utils/clipboard';

import styles from './index.module.less';
import { CleaningRulesModal } from './components/CleaningRulesModal';
import { AuditLogDrawer } from '../AuditLogDrawer';
import { MatrixCanvas } from '../MatrixCanvas';
import { PeerMatrixModal } from '../PeerMatrixModal';
import { exportPhase1WorkpaperExcel } from '../../phase1/exportUtils';
import {
  buildDefaultReferenceDocs,
  buildDefaultSurveyState,
} from '../../phase1/mockService';
import {
  applyPeerMatrixToTopics,
  PEER_MATRIX_PROFILES,
  PeerMatrixProfile,
  synthesizeMatrixFromPeers,
} from '../../phase1/peerMatrices';
import {
  buildAutoProcessStatement,
  getAxisLabels,
  getDisclosureLabel,
  getDisclosureTagColor,
  resolveDisclosureLevel,
} from '../../phase1/rules';
import {
  applySurveyCleaningRules,
  buildDeterministicTopicScores,
  DEFAULT_CLEANING_RULES,
  recalculateTopicsFromSurvey,
} from '../../phase1/surveyRecalc';
import {
  AiSuggestionAction,
  MatrixThresholds,
  Phase1AnalysisProject,
  Phase1TopicItem,
  ReferenceDocItem,
  SurveyCleaningRules,
  SurveyResponseRecord,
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

const ACTION_COLOR: Record<AiSuggestionAction, string> = {
  add: 'blue',
  upgrade: 'red',
  downgrade: 'default',
  keep: 'green',
};

const PILLAR_ORDER: TopicPillar[] = ['E', 'S', 'G'];

const getActionLabel = (action: AiSuggestionAction): string => {
  const map: Record<AiSuggestionAction, string> = {
    add: I18N.esg.phase1ActionAdd,
    upgrade: I18N.esg.phase1ActionUpgrade,
    downgrade: I18N.esg.phase1ActionDowngrade,
    keep: I18N.esg.phase1ActionKeep,
  };
  return map[action];
};

const getPillarLabel = (pillar: TopicPillar): string => {
  if (pillar === 'E') return I18N.esg.environment;
  if (pillar === 'S') return I18N.esg.society;
  return I18N.esg.governance;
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
  const [shareOpen, setShareOpen] = useState(false);
  const [cleaningRulesOpen, setCleaningRulesOpen] = useState(false);
  const [peerModalOpen, setPeerModalOpen] = useState(false);
  const [activePeerId, setActivePeerId] = useState<string | undefined>();
  const [activePeerLabel, setActivePeerLabel] = useState<string | undefined>();
  const [viewingResponse, setViewingResponse] =
    useState<SurveyResponseRecord | null>(null);
  const [roleFilter, setRoleFilter] = useState<string | undefined>();
  const [validFilter, setValidFilter] = useState<'all' | 'valid' | 'invalid'>(
    'all',
  );
  const [pendingAdj, setPendingAdj] = useState<PendingAdjustment | null>(null);
  const [reasonTags, setReasonTags] = useState<string[]>([]);
  const [reasonText, setReasonText] = useState('');
  const [generatingFromDocs, setGeneratingFromDocs] = useState(false);
  const qrWrapRef = useRef<HTMLDivElement>(null);

  const { xLabel, yLabel } = getAxisLabels(project.listingMarket);
  const enabledTopics = useMemo(
    () => project.topics.filter(t => t.enabled),
    [project.topics],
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
    const total = survey.responses.length;
    const invalidCount = survey.responses.filter(r => !r.valid).length;
    const validCount = total - invalidCount;
    const rate = total > 0 ? Math.round((validCount / total) * 100) : 0;
    return { total, validCount, invalidCount, rate };
  }, [survey.responses]);

  const activeCleaningRules: SurveyCleaningRules = useMemo(
    () => ({ ...DEFAULT_CLEANING_RULES, ...(survey.cleaningRules || {}) }),
    [survey.cleaningRules],
  );

  const underSampledRoles = useMemo(() => {
    if (
      !activeCleaningRules.minRoleSampleEnabled ||
      survey.responses.length === 0
    ) {
      return [];
    }
    const validCountByRole = new Map<string, number>();
    survey.responses
      .filter(r => r.valid)
      .forEach(r => {
        validCountByRole.set(r.roleId, (validCountByRole.get(r.roleId) || 0) + 1);
      });
    return survey.roles.filter(
      role =>
        (validCountByRole.get(role.id) || 0) <
        activeCleaningRules.minRoleSampleCount,
    );
  }, [survey.roles, survey.responses, activeCleaningRules]);

  const handleApplyCleaningRules = (nextRules: SurveyCleaningRules) => {
    const cleanedResponses = applySurveyCleaningRules(
      survey.responses,
      nextRules,
      {
        minDuration: sec =>
          I18N.template(I18N.esg.phase1InvalidMinDuration, {
            val1: String(sec),
          }),
        straightLine: () => I18N.esg.phase1InvalidStraightLine,
        duplicate: mins =>
          I18N.template(I18N.esg.phase1InvalidDuplicate, {
            val1: String(mins),
          }),
        missing: pct =>
          I18N.template(I18N.esg.phase1InvalidMissing, {
            val1: String(pct),
          }),
      },
    );
    const nextProject: Phase1AnalysisProject = {
      ...project,
      survey: {
        ...survey,
        cleaningRules: nextRules,
        responses: cleanedResponses,
      },
    };
    nextProject.topics = recalculateTopicsFromSurvey(nextProject);
    nextProject.processStatement = buildAutoProcessStatement(nextProject);
    onChange(nextProject);
    setCleaningRulesOpen(false);
    Toast('success', I18N.esg.phase1CleaningAppliedTip);
  };

  const filteredResponses = useMemo(
    () =>
      survey.responses.filter(r => {
        const matchRole = !roleFilter || r.roleId === roleFilter;
        const matchValid =
          validFilter === 'all' ||
          (validFilter === 'valid' ? r.valid : !r.valid);
        return matchRole && matchValid;
      }),
    [survey.responses, roleFilter, validFilter],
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
      const docSeed = referenceDocs.reduce(
        (sum, d) => sum + d.name.length,
        0,
      );
      const nextTopics = project.topics.map((topic, idx) => {
        if (topic.aiSuggestion && topic.aiSuggestion.status === 'pending') {
          return {
            ...topic,
            financialScore: topic.aiSuggestion.suggestedX,
            impactScore: topic.aiSuggestion.suggestedY,
            aiSuggestion: {
              ...topic.aiSuggestion,
              status: 'accepted' as const,
            },
          };
        }
        const delta = (((docSeed + idx * 5) % 5) - 2) * 0.04;
        const nextFin = Number(
          Math.min(
            project.scoreScale,
            Math.max(0.2, topic.financialScore + delta),
          ).toFixed(2),
        );
        const nextImp = Number(
          Math.min(
            project.scoreScale,
            Math.max(0.2, topic.impactScore + delta * 0.8),
          ).toFixed(2),
        );
        return {
          ...topic,
          financialScore: nextFin,
          impactScore: nextImp,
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

  const handleApplyPeerMatrix = (peer: PeerMatrixProfile) => {
    const { topics: nextTopics, thresholds: nextTh } = applyPeerMatrixToTopics(
      project.topics,
      peer,
      project.scoreScale,
    );
    const nextProject: Phase1AnalysisProject = {
      ...project,
      status: project.status === 'approved' ? 'approved' : 'in_progress',
      thresholds: {
        ...project.thresholds,
        ...nextTh,
      },
      topics: nextTopics,
    };
    nextProject.processStatement = buildAutoProcessStatement(nextProject);
    onChange(nextProject);
    setActivePeerId(peer.id);
    setActivePeerLabel(peer.companyName);
    setPeerModalOpen(false);
    Toast(
      'success',
      I18N.template(I18N.esg.phase1PeerAppliedTip, {
        val1: peer.companyName,
      }),
    );
  };

  const handleSynthesizeFromPeers = (peers: PeerMatrixProfile[]) => {
    const nextTopics = synthesizeMatrixFromPeers(
      project.topics,
      peers,
      project.scoreScale,
    );
    const nextProject: Phase1AnalysisProject = {
      ...project,
      status: project.status === 'approved' ? 'approved' : 'in_progress',
      topics: nextTopics,
    };
    nextProject.processStatement = buildAutoProcessStatement(nextProject);
    onChange(nextProject);
    setActivePeerId(undefined);
    setActivePeerLabel(I18N.esg.phase1PeerAiSynthesizedLabel);
    setPeerModalOpen(false);
    Toast('success', I18N.esg.phase1PeerAiSynthesizedTip);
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
      title: I18N.carbonFootprint.number,
      key: 'index',
      width: 64,
      render: (_, __, idx) => idx + 1,
    },
    {
      title: I18N.carbonAccount.userId,
      dataIndex: 'respondentCode',
      width: 112,
    },
    {
      title: I18N.dashborad.role,
      dataIndex: 'roleName',
      width: 170,
    },
    {
      title: I18N.carbonFootprint3.submissionTime,
      dataIndex: 'submittedAt',
      width: 156,
    },
    {
      title: I18N.esg.totalTimeTaken,
      dataIndex: 'durationSec',
      width: 86,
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
      width: 170,
      render: (valid: boolean, record) => (
        <Space size={6}>
          <Switch
            size='small'
            checked={valid}
            onChange={checked => {
              const nextProject: Phase1AnalysisProject = {
                ...project,
                survey: {
                  ...survey,
                  responses: survey.responses.map(r =>
                    r.id === record.id ? { ...r, valid: checked } : r,
                  ),
                },
              };
              nextProject.topics = recalculateTopicsFromSurvey(nextProject);
              nextProject.processStatement =
                buildAutoProcessStatement(nextProject);
              onChange(nextProject);
            }}
          />
          {!valid && record.invalidReason && (
            <Tag color='warning'>{record.invalidReason}</Tag>
          )}
        </Space>
      ),
    },
    {
      title: I18N.carbonFootprint.operation,
      key: 'op',
      width: 100,
      fixed: 'right',
      render: (_, record) => (
        <Button
          type='link'
          className={styles.inlineLinkBtn}
          onClick={() => setViewingResponse(record)}
        >
          {I18N.esg.phase1ViewFillDetailBtn}
        </Button>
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
            width: 136,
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

  const viewingScoreList = useMemo(() => {
    if (!viewingResponse) return [];
    const scores = buildDeterministicTopicScores(
      viewingResponse,
      enabledTopics,
      project.scoreScale,
    );
    return enabledTopics.map(topic => {
      const matched = scores.find(s => s.topicId === topic.id);
      return {
        id: topic.id,
        orderNum: topic.orderNum,
        pillar: topic.pillar,
        name: topic.name,
        financialScore: matched?.financialScore ?? 3,
        impactScore: matched?.impactScore ?? 3,
      };
    });
  }, [viewingResponse, enabledTopics, project.scoreScale]);

  const renderMatrixArea = () => (
    <div className={styles.matrixSection}>
      {project.evaluationMode === 'non_questionnaire' && (
        <div className={styles.sourcePanel}>
          <div className={styles.sourceRow}>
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
            <Space size={8} className={styles.rowActions}>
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
          <div className={styles.sourceDivider} />
          <div className={styles.sourceRow}>
            <div className={styles.peerStripLeft}>
              <span className={styles.docLabel}>
                {I18N.esg.phase1PeerRecommendLabel}
              </span>
              {PEER_MATRIX_PROFILES.map(peer => (
                <Tag
                  key={peer.id}
                  color={activePeerId === peer.id ? 'cyan' : undefined}
                  className={styles.peerTag}
                  onClick={() => setPeerModalOpen(true)}
                >
                  {peer.companyName}
                </Tag>
              ))}
              {activePeerLabel && (
                <Tag color='green'>
                  {I18N.template(I18N.esg.phase1PeerCurrentBaseTag, {
                    val1: activePeerLabel,
                  })}
                </Tag>
              )}
            </div>
            <Space size={12} className={styles.rowActions}>
              <Button
                size='small'
                type='link'
                className={styles.inlineLinkBtn}
                onClick={() => setPeerModalOpen(true)}
              >
                {I18N.esg.phase1PeerCompareChooseBtn}
              </Button>
              <Button
                size='small'
                type='link'
                className={styles.inlineLinkBtn}
                icon={<ThunderboltOutlined />}
                onClick={() => handleSynthesizeFromPeers(PEER_MATRIX_PROFILES)}
              >
                {I18N.esg.phase1PeerAiGenerateOwnBtn}
              </Button>
            </Space>
          </div>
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
                  scroll={{ x: 540 }}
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
            icon={<SettingOutlined />}
            onClick={() => setCleaningRulesOpen(true)}
          >
            {I18N.esg.phase1CleaningRulesBtn}
          </Button>
          <Button icon={<LinkOutlined />} onClick={() => setShareOpen(true)}>
            {I18N.questionnaire.questionnaireLink}
          </Button>
        </Space>
      </div>

      {underSampledRoles.length > 0 && (
        <Alert
          type='warning'
          showIcon
          message={I18N.template(I18N.esg.phase1UnderSampledWarn, {
            val1: String(activeCleaningRules.minRoleSampleCount),
            val2: underSampledRoles.map(r => r.name).join('、'),
          })}
        />
      )}

      <div className={styles.filterBar}>
        <Space>
          <Select
            allowClear
            size='small'
            value={roleFilter}
            placeholder={I18N.dashborad.role}
            style={{ width: 160 }}
            options={survey.roles.map(r => ({ value: r.id, label: r.name }))}
            onChange={setRoleFilter}
          />
          <Select
            size='small'
            value={validFilter}
            style={{ width: 120 }}
            options={[
              { value: 'all', label: I18N.esg.phase1FilterAllStatus },
              { value: 'valid', label: I18N.esg.phase1ValidResponses },
              { value: 'invalid', label: I18N.esg.phase1FilteredInvalid },
            ]}
            onChange={setValidFilter}
          />
        </Space>
      </div>

      <Table
        rowKey='id'
        size='middle'
        columns={responseColumns}
        dataSource={filteredResponses}
        scroll={{ x: 960 }}
        pagination={{ pageSize: 10, showSizeChanger: true }}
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

      <Modal
        open={shareOpen}
        width={480}
        footer={null}
        title={I18N.questionnaire.shareQuestionnaire}
        onCancel={() => setShareOpen(false)}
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

      <Drawer
        open={!!viewingResponse}
        width={640}
        title={I18N.esg.phase1FillDetailDrawerTitle}
        onClose={() => setViewingResponse(null)}
      >
        {viewingResponse && (
          <div className={styles.detailDrawerBody}>
            <Descriptions size='small' column={2} bordered>
              <Descriptions.Item label={I18N.carbonAccount.userId}>
                {viewingResponse.respondentCode}
              </Descriptions.Item>
              <Descriptions.Item label={I18N.dashborad.role}>
                {viewingResponse.roleName}
              </Descriptions.Item>
              <Descriptions.Item label={I18N.carbonFootprint3.submissionTime}>
                {viewingResponse.submittedAt}
              </Descriptions.Item>
              <Descriptions.Item label={I18N.esg.totalTimeTaken}>
                {viewingResponse.durationSec}s
              </Descriptions.Item>
              <Descriptions.Item label={I18N.esg.dataStatus} span={2}>
                <Tag color={viewingResponse.valid ? 'green' : 'warning'}>
                  {viewingResponse.valid
                    ? I18N.esg.phase1ValidResponses
                    : viewingResponse.invalidReason ||
                      I18N.esg.phase1FilteredInvalid}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label={I18N.esg.otherIssues} span={2}>
                {viewingResponse.openAnswer || '-'}
              </Descriptions.Item>
            </Descriptions>

            <Table
              rowKey='id'
              size='small'
              pagination={false}
              dataSource={viewingScoreList}
              columns={[
                {
                  title: I18N.carbonFootprint.number,
                  dataIndex: 'orderNum',
                  width: 56,
                },
                {
                  title: I18N.esg.phase1PillarLabel,
                  dataIndex: 'pillar',
                  width: 72,
                  render: (p: TopicPillar) => <Tag>{p}</Tag>,
                },
                {
                  title: I18N.esg.topicName,
                  dataIndex: 'name',
                },
                {
                  title: xLabel,
                  dataIndex: 'financialScore',
                  width: 110,
                },
                {
                  title: yLabel,
                  dataIndex: 'impactScore',
                  width: 110,
                },
              ]}
            />
          </div>
        )}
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

      <PeerMatrixModal
        open={peerModalOpen}
        listingMarket={project.listingMarket}
        activePeerId={activePeerId}
        onCancel={() => setPeerModalOpen(false)}
        onApplyPeer={handleApplyPeerMatrix}
        onGenerateFromPeers={handleSynthesizeFromPeers}
      />

      <CleaningRulesModal
        open={cleaningRulesOpen}
        rules={activeCleaningRules}
        onCancel={() => setCleaningRulesOpen(false)}
        onApply={handleApplyCleaningRules}
      />
    </div>
  );
};

export default MatrixResultStep;
