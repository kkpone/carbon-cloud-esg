import {
  CheckCircleOutlined,
  CheckOutlined,
  CloseOutlined,
  DownloadOutlined,
  FileTextOutlined,
  HistoryOutlined,
  ImportOutlined,
  ThunderboltOutlined,
  UploadOutlined,
} from '@ant-design/icons';
import I18N from '@src/lang/I18N';
import {
  Alert,
  Button,
  Checkbox,
  Empty,
  Input,
  InputNumber,
  Modal,
  Segmented,
  Select,
  Space,
  Table,
  Tag,
  Tooltip,
  Upload,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import classNames from 'classnames';
import dayjs from 'dayjs';
import { FC, useMemo, useState } from 'react';

import { Toast } from '@/utils';

import styles from './index.module.less';
import { AuditLogDrawer } from '../AuditLogDrawer';
import { MatrixCanvas } from '../MatrixCanvas';
import { PeerMatrixModal } from '../PeerMatrixModal';
import { exportPhase1WorkpaperExcel } from '../../phase1/exportUtils';
import { buildDefaultReferenceDocs } from '../../phase1/mockService';
import {
  PEER_MATRIX_PROFILES,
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
  AiSuggestionAction,
  DisclosureLevelType,
  MatrixThresholds,
  MatrixVersionKey,
  Phase1AnalysisProject,
  Phase1TopicItem,
  ReferenceDocItem,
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

const getAiReasonSummary = (topic: Phase1TopicItem): string => {
  if (topic.aiSuggestion?.reasons?.length) {
    return topic.aiSuggestion.reasons.map(r => r.summary).join('；');
  }
  if (topic.isStatutoryBase) {
    return I18N.esg.phase1AiDefaultReasonPolicy;
  }
  return I18N.esg.phase1AiDefaultReasonPeer;
};

const getDisclosureOptions = (
  market: Phase1AnalysisProject['listingMarket'],
): Array<{ value: DisclosureLevelType; label: string }> => {
  const levels: DisclosureLevelType[] =
    market === 'hkex'
      ? [
          'hkex_mandatory_climate',
          'four_pillar_double',
          'five_step_impact',
          'hkex_comply_or_explain',
          'internal_only',
        ]
      : [
          'four_pillar_double',
          'four_pillar_financial',
          'five_step_impact',
          'article_7_explain',
          'internal_only',
        ];
  return levels.map(level => ({
    value: level,
    label: getDisclosureLabel(level),
  }));
};

export const MatrixResultStep: FC<MatrixResultStepProps> = ({
  project,
  onChange,
}) => {
  const [activeVersion, setActiveVersion] = useState<MatrixVersionKey>('final');
  const [selectedTopicId, setSelectedTopicId] = useState<string | undefined>();
  const [auditDrawerOpen, setAuditDrawerOpen] = useState(false);
  const [peerModalOpen, setPeerModalOpen] = useState(false);
  const [pendingAdj, setPendingAdj] = useState<PendingAdjustment | null>(null);
  const [reasonTags, setReasonTags] = useState<string[]>([]);
  const [reasonText, setReasonText] = useState('');
  const [disclosureOverride, setDisclosureOverride] = useState<
    DisclosureLevelType | undefined
  >();
  const [disclosureNote, setDisclosureNote] = useState('');
  const [generatingFromDocs, setGeneratingFromDocs] = useState(false);

  const { xLabel, yLabel } = getAxisLabels(project.listingMarket);
  const enabledTopics = useMemo(
    () => project.topics.filter(t => t.enabled),
    [project.topics],
  );

  const referenceDocs = useMemo(
    () =>
      project.referenceDocs ??
      buildDefaultReferenceDocs(project.companyName, project.year),
    [project.referenceDocs, project.companyName, project.year],
  );

  const hasPriorData = useMemo(
    () => enabledTopics.some(t => Boolean(t.prevYear)),
    [enabledTopics],
  );

  const validSurveyCount = useMemo(
    () => (project.survey?.responses || []).filter(r => r.valid).length,
    [project.survey?.responses],
  );

  const hasSurveyData = useMemo(
    () =>
      validSurveyCount > 0 && enabledTopics.some(t => Boolean(t.surveyScore)),
    [validSurveyCount, enabledTopics],
  );

  const aiTopics = useMemo(() => {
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

  const versionTopics = useMemo<Phase1TopicItem[]>(() => {
    if (activeVersion === 'final') return project.topics;
    if (activeVersion === 'prior_year') {
      return project.topics
        .filter(t => Boolean(t.prevYear))
        .map(t => ({
          ...t,
          financialScore: t.prevYear!.x,
          impactScore: t.prevYear!.y,
        }));
    }
    if (activeVersion === 'ai_suggested') {
      return aiTopics;
    }
    return project.topics
      .filter(t => Boolean(t.surveyScore))
      .map(t => ({
        ...t,
        financialScore: t.surveyScore!.x,
        impactScore: t.surveyScore!.y,
      }));
  }, [activeVersion, project.topics, aiTopics]);

  const isReadOnlyVersion = activeVersion !== 'final';

  const activeEnabledTopics = useMemo(
    () => versionTopics.filter(t => t.enabled),
    [versionTopics],
  );

  const groupedTopics = useMemo(
    () =>
      PILLAR_ORDER.map(pillar => ({
        pillar,
        label: getPillarLabel(pillar),
        items: activeEnabledTopics.filter(t => t.pillar === pillar),
      })).filter(group => group.items.length > 0),
    [activeEnabledTopics],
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

  const disclosureOptions = useMemo(
    () => getDisclosureOptions(project.listingMarket),
    [project.listingMarket],
  );

  const openAdjustmentDialog = (adj: PendingAdjustment) => {
    setPendingAdj(adj);
    setReasonTags([presetReasonTags[0]]);
    setReasonText(adj.defaultReasonText);
    const autoLevel = resolveDisclosureLevel(
      {
        ...adj.topic,
        financialScore: adj.nextX,
        impactScore: adj.nextY,
        disclosureOverride: undefined,
      },
      project.listingMarket,
      project.thresholds,
    );
    setDisclosureOverride(adj.topic.disclosureOverride || autoLevel);
    setDisclosureNote(adj.topic.disclosureNote || '');
  };

  const commitAdjustment = () => {
    if (!pendingAdj) return;
    const { topic, nextX, nextY, triggerType, acceptAiSuggestion } = pendingAdj;
    const beforeDisclosure = resolveDisclosureLevel(
      topic,
      project.listingMarket,
      project.thresholds,
    );
    const autoAfter = resolveDisclosureLevel(
      {
        ...topic,
        financialScore: nextX,
        impactScore: nextY,
        disclosureOverride: undefined,
      },
      project.listingMarket,
      project.thresholds,
    );
    const resolvedOverride =
      disclosureOverride && disclosureOverride !== autoAfter
        ? disclosureOverride
        : undefined;

    const updatedTopic: Phase1TopicItem = {
      ...topic,
      financialScore: nextX,
      impactScore: nextY,
      disclosureOverride: resolvedOverride,
      disclosureNote: disclosureNote.trim() || undefined,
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
        };
      });
      const nextProject: Phase1AnalysisProject = {
        ...project,
        topics: nextTopics,
      };
      nextProject.processStatement = buildAutoProcessStatement(nextProject);
      onChange(nextProject);
      setActiveVersion('ai_suggested');
      setGeneratingFromDocs(false);
      Toast('success', I18N.esg.phase1PeerAiSynthesizedTip);
    }, 350);
  };

  const handleAdoptVersionIntoFinal = (version: MatrixVersionKey) => {
    if (version === 'final') return;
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
    setActiveVersion('final');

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

  const topicColumns: ColumnsType<Phase1TopicItem> = [
    {
      title: I18N.esg.topicName,
      dataIndex: 'name',
      width: 170,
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
      width: 90,
      render: (val: number, record) =>
        isReadOnlyVersion ? (
          <span>{val.toFixed(2)}</span>
        ) : (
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
      width: 90,
      render: (val: number, record) =>
        isReadOnlyVersion ? (
          <span>{val.toFixed(2)}</span>
        ) : (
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
      width: 175,
      render: (_, record) => {
        const level = resolveDisclosureLevel(
          record,
          project.listingMarket,
          project.thresholds,
        );
        return (
          <div className={styles.disclosureCell}>
            <Tag
              color={getDisclosureTagColor(level)}
              style={{
                cursor: isReadOnlyVersion ? 'default' : 'pointer',
                marginInlineEnd: 0,
              }}
              onClick={() => {
                if (isReadOnlyVersion) return;
                openAdjustmentDialog({
                  topic: record,
                  nextX: record.financialScore,
                  nextY: record.impactScore,
                  triggerType: 'table_edit',
                  defaultReasonText: '',
                });
              }}
            >
              {getDisclosureLabel(level)}
            </Tag>
            {record.disclosureNote && (
              <span className={styles.disclosureNoteText}>
                {record.disclosureNote}
              </span>
            )}
          </div>
        );
      },
    },
    ...(activeVersion === 'ai_suggested'
      ? ([
          {
            title: I18N.esg.phase1AiReasonColTitle,
            key: 'aiReason',
            width: 220,
            render: (_, record) => (
              <div className={styles.aiReasonCell}>
                {record.aiSuggestion && (
                  <Tag
                    color={ACTION_COLOR[record.aiSuggestion.action]}
                    style={{ marginInlineEnd: 0, alignSelf: 'flex-start' }}
                  >
                    {getActionLabel(record.aiSuggestion.action)}
                  </Tag>
                )}
                <span className={styles.aiReasonText}>
                  {getAiReasonSummary(record)}
                </span>
              </div>
            ),
          },
        ] as ColumnsType<Phase1TopicItem>)
      : []),
    ...(activeVersion === 'final'
      ? ([
          {
            title: I18N.esg.phase1ColAiSuggestion,
            key: 'aiSuggestion',
            width: 132,
            render: (_, record) => {
              const sug = record.aiSuggestion;
              if (!sug) return '-';
              const tipText = sug.reasons.map(r => r.summary).join('；');
              if (sug.status !== 'pending') {
                return (
                  <Tag color={sug.status === 'accepted' ? 'green' : 'default'}>
                    {sug.status === 'accepted'
                      ? I18N.esg.phase1SuggestionAccepted
                      : I18N.esg.phase1SuggestionRejected}
                  </Tag>
                );
              }
              return (
                <Space size={4}>
                  <Tooltip title={tipText}>
                    <Tag color={ACTION_COLOR[sug.action]}>
                      {getActionLabel(sug.action)}
                    </Tag>
                  </Tooltip>
                  <Button
                    size='small'
                    type='text'
                    icon={<CheckOutlined />}
                    onClick={() =>
                      openAdjustmentDialog({
                        topic: record,
                        nextX: sug.suggestedX,
                        nextY: sug.suggestedY,
                        triggerType: 'ai_accept',
                        defaultReasonText: tipText,
                        acceptAiSuggestion: true,
                      })
                    }
                  />
                  <Button
                    size='small'
                    type='text'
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

  const isCurrentVersionEmpty =
    (activeVersion === 'prior_year' && !hasPriorData) ||
    (activeVersion === 'survey' && !hasSurveyData);

  return (
    <div className={styles.wrapper}>
      <div className={styles.matrixSection}>
        <div className={styles.versionBar}>
          <div className={styles.versionBarLeft}>
            <span className={styles.docLabel}>
              {I18N.esg.phase1MatrixVersionLabel}
            </span>
            <Segmented
              value={activeVersion}
              options={[
                {
                  value: 'prior_year',
                  label: `1. ${I18N.esg.phase1MatrixVerPriorShort}`,
                },
                {
                  value: 'survey',
                  label: `2. ${I18N.esg.phase1MatrixVerSurveyShort}（${validSurveyCount}）`,
                },
                {
                  value: 'ai_suggested',
                  label: `3. ${I18N.esg.phase1MatrixVerAiShort}`,
                },
                {
                  value: 'final',
                  label: `4. ${I18N.esg.phase1MatrixVerCurrent}`,
                },
              ]}
              onChange={val => setActiveVersion(val as MatrixVersionKey)}
            />
          </div>
          <Space size={8}>
            {hasSurveyData && activeVersion === 'final' && (
              <Button
                size='small'
                icon={<ImportOutlined />}
                onClick={() => handleAdoptVersionIntoFinal('survey')}
              >
                {I18N.esg.phase1ImportSurveyScoresBtn}
              </Button>
            )}
            {isReadOnlyVersion && !isCurrentVersionEmpty && (
              <Button
                size='small'
                type='primary'
                onClick={() => handleAdoptVersionIntoFinal(activeVersion)}
              >
                {I18N.esg.phase1AdoptVersionBtn}
              </Button>
            )}
          </Space>
        </div>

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
                      referenceDocs: referenceDocs.filter(d => d.id !== doc.id),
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
                onClick={handleGenerateAiMatrix}
              >
                {I18N.esg.phase1PeerAiGenerateOwnBtn}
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
                  className={styles.peerTag}
                  onClick={() => setPeerModalOpen(true)}
                >
                  {peer.companyName}
                </Tag>
              ))}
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
            </Space>
          </div>
        </div>

        {activeVersion === 'ai_suggested' && (
          <Alert
            type='info'
            showIcon
            message={I18N.esg.phase1AiReasonBannerTitle}
            description={I18N.esg.phase1AiReasonBannerDesc}
          />
        )}

        {isReadOnlyVersion &&
          activeVersion !== 'ai_suggested' &&
          !isCurrentVersionEmpty && (
          <Alert
            type='info'
            showIcon
            message={I18N.esg.phase1MatrixReadonlyHint}
          />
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

        {isCurrentVersionEmpty ? (
          <Empty
            description={
              activeVersion === 'survey'
                ? I18N.esg.phase1NoSurveyScoresTip
                : I18N.esg.phase1NoPriorMatrixTip
            }
          />
        ) : (
          <div className={styles.splitGrid}>
            <div className={styles.canvasCol}>
              <MatrixCanvas
                topics={versionTopics}
                listingMarket={project.listingMarket}
                thresholds={project.thresholds}
                scoreScale={project.scoreScale}
                selectedTopicId={selectedTopicId}
                allowHistoryBaseline={activeVersion === 'final' && hasPriorData}
                readOnly={isReadOnlyVersion}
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
        )}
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
                {I18N.esg.phase1DisclosureNoteLabel}
              </div>
              <Space direction='vertical' style={{ width: '100%' }} size={8}>
                <Select
                  style={{ width: '100%' }}
                  value={disclosureOverride}
                  options={disclosureOptions}
                  onChange={setDisclosureOverride}
                />
                <Input
                  value={disclosureNote}
                  placeholder={I18N.esg.phase1DisclosureNotePlaceholder}
                  onChange={e => setDisclosureNote(e.target.value)}
                />
              </Space>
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
        onCancel={() => setPeerModalOpen(false)}
      />
    </div>
  );
};

export default MatrixResultStep;
