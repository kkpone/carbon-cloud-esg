import { LinkOutlined, SettingOutlined } from '@ant-design/icons';
import I18N from '@src/lang/I18N';
import {
  Alert,
  Button,
  Descriptions,
  Drawer,
  Input,
  Modal,
  Select,
  Space,
  Switch,
  Table,
  Tag,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { FC, useMemo, useState } from 'react';

import { Toast } from '@/utils';

import styles from './index.module.less';
import { CleaningRulesModal } from '../MatrixResultStep/components/CleaningRulesModal';
import { SurveyShareModal } from '../SurveyShareModal';
import { buildDefaultSurveyState } from '../../phase1/mockService';
import { buildAutoProcessStatement, getAxisLabels } from '../../phase1/rules';
import {
  applySurveyCleaningRules,
  buildDeterministicTopicScores,
  DEFAULT_CLEANING_RULES,
  recalculateTopicsFromSurvey,
} from '../../phase1/surveyRecalc';
import {
  Phase1AnalysisProject,
  SurveyCleaningRules,
  SurveyResponseRecord,
  TopicPillar,
} from '../../phase1/types';

interface SurveyResponsesPanelProps {
  project: Phase1AnalysisProject;
  onChange: (next: Phase1AnalysisProject) => void;
}

export const SurveyResponsesPanel: FC<SurveyResponsesPanelProps> = ({
  project,
  onChange,
}) => {
  const [shareOpen, setShareOpen] = useState(false);
  const [cleaningRulesOpen, setCleaningRulesOpen] = useState(false);
  const [viewingResponse, setViewingResponse] =
    useState<SurveyResponseRecord | null>(null);
  const [roleFilter, setRoleFilter] = useState<string | undefined>();
  const [validFilter, setValidFilter] = useState<'all' | 'valid' | 'invalid'>(
    'all',
  );
  const [invalidatingRecord, setInvalidatingRecord] =
    useState<SurveyResponseRecord | null>(null);
  const [manualInvalidReason, setManualInvalidReason] = useState('');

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
        validCountByRole.set(
          r.roleId,
          (validCountByRole.get(r.roleId) || 0) + 1,
        );
      });
    return survey.roles.filter(
      role =>
        (validCountByRole.get(role.id) || 0) <
        activeCleaningRules.minRoleSampleCount,
    );
  }, [survey.roles, survey.responses, activeCleaningRules]);

  const persistSurveyResponses = (
    nextResponses: SurveyResponseRecord[],
    nextRules?: SurveyCleaningRules,
  ) => {
    const nextProject: Phase1AnalysisProject = {
      ...project,
      survey: {
        ...survey,
        ...(nextRules ? { cleaningRules: nextRules } : {}),
        responses: nextResponses,
      },
    };
    nextProject.topics = recalculateTopicsFromSurvey(nextProject, false);
    nextProject.processStatement = buildAutoProcessStatement(nextProject);
    onChange(nextProject);
  };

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
        maxIpSubmits: limit =>
          I18N.template(I18N.esg.phase1InvalidMaxIp, {
            val1: String(limit),
          }),
        missing: pct =>
          I18N.template(I18N.esg.phase1InvalidMissing, {
            val1: String(pct),
          }),
      },
    );
    persistSurveyResponses(cleanedResponses, nextRules);
    setCleaningRulesOpen(false);
    Toast('success', I18N.esg.phase1CleaningAppliedTip);
  };

  const handleConfirmManualInvalid = () => {
    if (!invalidatingRecord) return;
    const reason =
      manualInvalidReason.trim() || I18N.esg.phase1ManualInvalidDefaultReason;
    const nextResponses = survey.responses.map(r =>
      r.id === invalidatingRecord.id
        ? { ...r, valid: false, invalidReason: reason }
        : r,
    );
    persistSurveyResponses(nextResponses);
    setInvalidatingRecord(null);
    setManualInvalidReason('');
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

  const viewingScoreList = useMemo(() => {
    if (!viewingResponse) return [];
    const scoreMap = new Map(
      buildDeterministicTopicScores(
        viewingResponse,
        enabledTopics,
        project.scoreScale,
      ).map(item => [item.topicId, item]),
    );
    return enabledTopics.map(topic => {
      const s = scoreMap.get(topic.id);
      return {
        id: topic.id,
        orderNum: topic.orderNum,
        pillar: topic.pillar,
        name: topic.name,
        financialScore: s?.financialScore ?? '-',
        impactScore: s?.impactScore ?? '-',
      };
    });
  }, [viewingResponse, enabledTopics, project.scoreScale]);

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
      width: 190,
      render: (valid: boolean, record) => (
        <Space size={6}>
          <Switch
            size='small'
            checked={valid}
            onChange={checked => {
              if (!checked) {
                setInvalidatingRecord(record);
                setManualInvalidReason(record.invalidReason || '');
                return;
              }
              const nextResponses = survey.responses.map(r =>
                r.id === record.id
                  ? { ...r, valid: true, invalidReason: undefined }
                  : r,
              );
              persistSurveyResponses(nextResponses);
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

  return (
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
          {survey.published && (
            <Button icon={<LinkOutlined />} onClick={() => setShareOpen(true)}>
              {I18N.questionnaire.questionnaireLink}
            </Button>
          )}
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

      <SurveyShareModal
        open={shareOpen}
        projectId={project.id}
        onCancel={() => setShareOpen(false)}
      />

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
        open={!!invalidatingRecord}
        title={I18N.esg.phase1ManualInvalidReasonTitle}
        onCancel={() => {
          setInvalidatingRecord(null);
          setManualInvalidReason('');
        }}
        onOk={handleConfirmManualInvalid}
      >
        <Input.TextArea
          rows={3}
          value={manualInvalidReason}
          placeholder={I18N.esg.phase1ManualInvalidReasonPlaceholder}
          onChange={e => setManualInvalidReason(e.target.value)}
        />
      </Modal>

      <CleaningRulesModal
        open={cleaningRulesOpen}
        rules={activeCleaningRules}
        onCancel={() => setCleaningRulesOpen(false)}
        onApply={handleApplyCleaningRules}
      />
    </div>
  );
};

export default SurveyResponsesPanel;
