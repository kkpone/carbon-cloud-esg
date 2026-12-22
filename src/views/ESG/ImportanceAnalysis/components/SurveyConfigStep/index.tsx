import {
  DeleteOutlined,
  LinkOutlined,
  PlusOutlined,
  SendOutlined,
  SettingOutlined,
  ThunderboltOutlined,
} from '@ant-design/icons';
import I18N from '@src/lang/I18N';
import {
  Button,
  Empty,
  Form,
  Input,
  InputNumber,
  Modal,
  Segmented,
  Select,
  Space,
  Table,
  Tabs,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import dayjs from 'dayjs';
import { FC, useMemo, useState } from 'react';

import { Toast } from '@/utils';

import styles from './index.module.less';
import { SurveyResponsesPanel } from '../SurveyResponsesPanel';
import { SurveyShareModal } from '../SurveyShareModal';
import { buildDefaultSurveyState } from '../../phase1/mockService';
import {
  recalculateTopicsFromSurvey,
  rescaleProjectForScoreScale,
  sortTopicsByEsgRule,
} from '../../phase1/surveyRecalc';
import {
  Phase1AnalysisProject,
  Phase1TopicItem,
  SurveyRoleConfig,
  SurveyStepState,
  TopicPillar,
} from '../../phase1/types';

interface SurveyConfigStepProps {
  project: Phase1AnalysisProject;
  readOnly?: boolean;
  onChange: (next: Phase1AnalysisProject) => void;
}

export const SurveyConfigStep: FC<SurveyConfigStepProps> = ({
  project,
  readOnly = false,
  onChange,
}) => {
  const [newRoleName, setNewRoleName] = useState('');
  const [newQuestion, setNewQuestion] = useState('');
  const [shareOpen, setShareOpen] = useState(false);
  const [weightOpen, setWeightOpen] = useState(false);
  const [addTopicOpen, setAddTopicOpen] = useState(false);
  const [subTab, setSubTab] = useState<'config' | 'responses'>('config');
  const [topicForm] = Form.useForm<{
    name: string;
    pillar: TopicPillar;
    definition: string;
  }>();

  const enabledTopics = useMemo(
    () => project.topics.filter(t => t.enabled),
    [project.topics],
  );

  const { survey } = project;

  const isHkex = project.listingMarket === 'hkex';
  const scoreValues = useMemo(
    () => Array.from({ length: project.scoreScale }, (_, i) => i + 1),
    [project.scoreScale],
  );

  const handleGenerateSurvey = () => {
    if (enabledTopics.length === 0) {
      Toast('warn', I18N.esg.phase1GenerateSurveyNeedTopicsTip);
      return;
    }
    const generated: SurveyStepState = {
      ...buildDefaultSurveyState(
        project.companyName,
        project.year,
        enabledTopics.length,
      ),
      published: false,
      publishedAt: undefined,
      responses: [],
    };
    onChange({
      ...project,
      survey: generated,
    });
    Toast('success', I18N.esg.phase1SurveyGeneratedTip);
  };

  if (!survey) {
    return (
      <div className={styles.emptyInit}>
        <Empty
          image={Empty.PRESENTED_IMAGE_SIMPLE}
          description={I18N.esg.phase1SurveyEmptyTitle}
        >
          <Button
            type='primary'
            icon={<ThunderboltOutlined />}
            onClick={handleGenerateSurvey}
          >
            {I18N.esg.phase1GenerateSurveyBtn}
          </Button>
        </Empty>
      </div>
    );
  }


  const dim1Label = isHkex
    ? I18N.esg.phase1AxisStakeholder
    : I18N.esg.phase1AxisImpact;
  const dim1Prompt = isHkex
    ? I18N.esg.phase1SurveyPromptStakeholder
    : I18N.esg.phase1SurveyPromptImpact;
  const dim2Label = isHkex
    ? I18N.esg.phase1AxisBusiness
    : I18N.esg.phase1AxisFinancial;
  const dim2Prompt = isHkex
    ? I18N.esg.phase1SurveyPromptBusiness
    : I18N.esg.phase1SurveyPromptFinancial;

  const updateSurvey = (patch: Partial<SurveyStepState>) => {
    const nextProject: Phase1AnalysisProject = {
      ...project,
      survey: {
        ...survey,
        ...patch,
      },
    };
    if (patch.roles && nextProject.survey?.responses.length) {
      nextProject.topics = recalculateTopicsFromSurvey(nextProject, false);
    }
    onChange(nextProject);
  };

  const handleAddRole = () => {
    const trimmed = newRoleName.trim();
    if (!trimmed) return;
    updateSurvey({
      roles: [
        ...survey.roles,
        {
          id: `role-${Date.now()}`,
          name: trimmed,
          financialWeight: 10,
          impactWeight: 10,
          submittedCount: 0,
          recommendedCount: 20,
        },
      ],
    });
    setNewRoleName('');
  };

  const handleAddQuestion = () => {
    const trimmed = newQuestion.trim();
    if (!trimmed) return;
    updateSurvey({
      openQuestions: [
        ...survey.openQuestions,
        { id: `oq-${Date.now()}`, question: trimmed },
      ],
    });
    setNewQuestion('');
  };

  const handleAddTopic = async () => {
    const values = await topicForm.validateFields();
    const nextOrder = project.topics.length + 1;
    const defaultScore = Number((project.scoreScale * 0.7).toFixed(1));
    const newTopic: Phase1TopicItem = {
      id: `mat-custom-${Date.now()}`,
      code: `MAT-${values.pillar}-C${String(nextOrder).padStart(2, '0')}`,
      orderNum: nextOrder,
      name: values.name.trim(),
      nameEn: values.name.trim(),
      pillar: values.pillar,
      enabled: true,
      isStatutoryBase: false,
      sourceTags: ['custom'],
      impactBoundary: ['own'],
      definition: values.definition.trim(),
      definitionEn: values.definition.trim(),
      iroSummary: '',
      financialScore: defaultScore,
      impactScore: defaultScore,
      initialFinancialScore: defaultScore,
      initialImpactScore: defaultScore,
    };
    onChange({
      ...project,
      topics: sortTopicsByEsgRule([...project.topics, newTopic]),
    });
    setAddTopicOpen(false);
    topicForm.resetFields();
    Toast('success', I18N.esg.phase1CustomTopicAddedTip);
  };

  const handleRemoveTopic = (topicId: string) => {
    const remaining = project.topics
      .filter(item => item.id !== topicId)
      .map((item, idx) => ({ ...item, orderNum: idx + 1 }));
    onChange({
      ...project,
      topics: remaining,
    });
  };

  const handlePublish = () => {
    onChange({
      ...project,
      status: project.status === 'draft' ? 'in_progress' : project.status,
      survey: {
        ...survey,
        published: true,
        publishedAt: dayjs().format('YYYY-MM-DD HH:mm'),
      },
    });
    setShareOpen(true);
    Toast('success', I18N.cbam.publishedSuccessfully);
  };

  const weightColumns: ColumnsType<SurveyRoleConfig> = [
    { title: I18N.dashborad.role, dataIndex: 'name' },
    {
      title: I18N.esg.phase1SurveyRoleFinWeight,
      dataIndex: 'financialWeight',
      width: 130,
      render: (val: number, record) => (
        <InputNumber
          size='small'
          min={0}
          max={100}
          value={val}
          addonAfter='%'
          onChange={nextVal =>
            updateSurvey({
              roles: survey.roles.map(r =>
                r.id === record.id
                  ? { ...r, financialWeight: Number(nextVal || 0) }
                  : r,
              ),
            })
          }
        />
      ),
    },
    {
      title: I18N.esg.phase1SurveyRoleImpWeight,
      dataIndex: 'impactWeight',
      width: 130,
      render: (val: number, record) => (
        <InputNumber
          size='small'
          min={0}
          max={100}
          value={val}
          addonAfter='%'
          onChange={nextVal =>
            updateSurvey({
              roles: survey.roles.map(r =>
                r.id === record.id
                  ? { ...r, impactWeight: Number(nextVal || 0) }
                  : r,
              ),
            })
          }
        />
      ),
    },
  ];

  const renderConfigContent = () => (
    <div className={styles.sheet}>
      <div className={styles.sheetTop}>
        <div />
        <Space>
          <Segmented
            size='small'
            value={project.scoreScale}
            disabled={readOnly}
            options={[
              { value: 5, label: I18N.esg.phase1Scale5 },
              { value: 10, label: I18N.esg.phase1Scale10 },
            ]}
            onChange={val =>
              onChange(
                rescaleProjectForScoreScale(project, Number(val) as 5 | 10),
              )
            }
          />
          <Button
            icon={<SettingOutlined />}
            onClick={() => setWeightOpen(true)}
          >
            {I18N.esg.phase1SurveyWeightBtn}
          </Button>
          {readOnly ? (
            <Button
              icon={<LinkOutlined />}
              onClick={() => setShareOpen(true)}
            >
              {I18N.questionnaire.questionnaireLink}
            </Button>
          ) : (
            <Button
              type='primary'
              icon={<SendOutlined />}
              onClick={handlePublish}
            >
              {I18N.esg.phase1PublishShareBtn}
            </Button>
          )}
        </Space>
      </div>

      <div className={styles.block}>
        <div className={styles.label}>
          {I18N.supplyChainCarbonManagement.questionnaireName2}
        </div>
        <Input
          value={survey.title}
          disabled={readOnly}
          onChange={e => updateSurvey({ title: e.target.value })}
        />
      </div>

      <div className={styles.block}>
        <div className={styles.label}>
          {I18N.supplyChainCarbonManagement.questionnaireDescription}
        </div>
        <Input.TextArea
          autoSize={{ minRows: 2, maxRows: 4 }}
          value={survey.introduction}
          disabled={readOnly}
          onChange={e => updateSurvey({ introduction: e.target.value })}
        />
      </div>

      <div className={styles.block}>
        <div className={styles.labelRow}>
          <span className={styles.label}>{I18N.esg.whatIsYourIdentity}</span>
          {!readOnly && (
            <Space>
              <Input
                size='small'
                value={newRoleName}
                placeholder={I18N.auth.pleaseEnterTheRole}
                style={{ width: 160 }}
                onChange={e => setNewRoleName(e.target.value)}
                onPressEnter={handleAddRole}
              />
              <Button
                size='small'
                icon={<PlusOutlined />}
                onClick={handleAddRole}
              >
                {I18N.auth.addRole}
              </Button>
            </Space>
          )}
        </div>
        <Select
          mode='multiple'
          open={false}
          suffixIcon={null}
          disabled={readOnly}
          value={survey.roles.map(r => r.id)}
          options={survey.roles.map(r => ({ value: r.id, label: r.name }))}
          onChange={ids =>
            updateSurvey({
              roles: survey.roles.filter(r => ids.includes(r.id)),
            })
          }
        />
      </div>

      <div className={styles.block}>
        <div className={styles.labelRow}>
          <span className={styles.label}>
            {I18N.template(I18N.esg.phase1SurveyScoreSectionTitle, {
              val1: String(project.scoreScale),
              val2: String(enabledTopics.length),
            })}
          </span>
          {!readOnly && (
            <Button
              size='small'
              icon={<PlusOutlined />}
              onClick={() => {
                topicForm.resetFields();
                setAddTopicOpen(true);
              }}
            >
              {I18N.esg.phase1AddCustomTopicBtn}
            </Button>
          )}
        </div>
        <div className={styles.topicList}>
          {enabledTopics.map((topic, index) => (
            <div key={topic.id} className={styles.topicItem}>
              <div className={styles.topicHeaderRow}>
                <div className={styles.topicHeader}>
                  {I18N.template(I18N.esg.phase1SurveyTopicHeading, {
                    val1: String(index + 1),
                    val2: topic.name,
                  })}
                </div>
                {!readOnly && (
                  <Button
                    type='text'
                    danger
                    size='small'
                    icon={<DeleteOutlined />}
                    className={styles.topicDeleteBtn}
                    onClick={() => handleRemoveTopic(topic.id)}
                  >
                    {I18N.carbonAccount.delete}
                  </Button>
                )}
              </div>
              <div className={styles.topicDefRow}>
                <span className={styles.topicDefPrefix}>
                  {I18N.esg.phase1SurveyDefPrefix}
                </span>
                <Input.TextArea
                  variant='borderless'
                  autoSize={{ minRows: 1, maxRows: 3 }}
                  className={styles.topicDefInput}
                  value={topic.definition}
                  readOnly={readOnly}
                  onChange={e =>
                    onChange({
                      ...project,
                      topics: project.topics.map(item =>
                        item.id === topic.id
                          ? { ...item, definition: e.target.value }
                          : item,
                      ),
                    })
                  }
                />
              </div>
              <div className={styles.scoreRow}>
                <span className={styles.scoreLabel}>
                  • {dim1Label}：{dim1Prompt}
                </span>
                <div className={styles.scoreBoxes}>
                  {scoreValues.map(score => (
                    <span key={score} className={styles.scoreBox}>
                      {score}
                    </span>
                  ))}
                </div>
              </div>
              <div className={styles.scoreRow}>
                <span className={styles.scoreLabel}>
                  • {dim2Label}：{dim2Prompt}
                </span>
                <div className={styles.scoreBoxes}>
                  {scoreValues.map(score => (
                    <span key={score} className={styles.scoreBox}>
                      {score}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className={styles.block}>
        <div className={styles.labelRow}>
          <span className={styles.label}>{I18N.esg.otherIssues}</span>
          {!readOnly && (
            <Space>
              <Input
                size='small'
                value={newQuestion}
                placeholder={I18N.esg.pleaseEnterTheQuestion}
                style={{ width: 240 }}
                onChange={e => setNewQuestion(e.target.value)}
                onPressEnter={handleAddQuestion}
              />
              <Button
                size='small'
                icon={<PlusOutlined />}
                onClick={handleAddQuestion}
              >
                {I18N.esg.addQuestion}
              </Button>
            </Space>
          )}
        </div>
        <div className={styles.questionList}>
          {survey.openQuestions.map(q => (
            <div key={q.id} className={styles.questionRow}>
              <Input
                value={q.question}
                disabled={readOnly}
                onChange={e =>
                  updateSurvey({
                    openQuestions: survey.openQuestions.map(item =>
                      item.id === q.id
                        ? { ...item, question: e.target.value }
                        : item,
                    ),
                  })
                }
              />
              {!readOnly && (
                <Button
                  type='link'
                  danger
                  icon={<DeleteOutlined />}
                  onClick={() =>
                    updateSurvey({
                      openQuestions: survey.openQuestions.filter(
                        item => item.id !== q.id,
                      ),
                    })
                  }
                />
              )}
            </div>
          ))}
        </div>
      </div>

      <Modal
        open={weightOpen}
        width={560}
        footer={null}
        title={I18N.esg.phase1SurveyWeightBtn}
        onCancel={() => setWeightOpen(false)}
      >
        <Table
          rowKey='id'
          size='small'
          columns={weightColumns}
          dataSource={survey.roles}
          pagination={false}
        />
      </Modal>

      <SurveyShareModal
        open={shareOpen}
        projectId={project.id}
        onCancel={() => setShareOpen(false)}
      />

      <Modal
        open={addTopicOpen}
        width={520}
        title={I18N.esg.phase1AddCustomTopicBtn}
        onCancel={() => setAddTopicOpen(false)}
        onOk={handleAddTopic}
      >
        <Form
          form={topicForm}
          layout='vertical'
          initialValues={{ pillar: 'E' }}
        >
          <Form.Item
            name='name'
            label={I18N.esg.topicName}
            rules={[
              {
                required: true,
                message: I18N.esg.phase1TopicNameRequired,
              },
            ]}
          >
            <Input placeholder={I18N.esg.phase1TopicNamePlaceholder} />
          </Form.Item>
          <Form.Item name='pillar' label={I18N.esg.phase1PillarLabel}>
            <Select
              options={[
                { value: 'E', label: I18N.esg.environment },
                { value: 'S', label: I18N.esg.society },
                { value: 'G', label: I18N.esg.governance },
              ]}
            />
          </Form.Item>
          <Form.Item
            name='definition'
            label={I18N.esg.phase1ColDefinition}
            rules={[
              {
                required: true,
                message: I18N.esg.phase1DefinitionRequired,
              },
            ]}
          >
            <Input.TextArea
              rows={3}
              placeholder={I18N.esg.phase1DefinitionPlaceholder}
            />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );

  return (
    <div className={styles.wrapper}>
      <Tabs
        activeKey={subTab}
        onChange={key => setSubTab(key as 'config' | 'responses')}
        items={[
          {
            key: 'config',
            label: I18N.esg.phase1SurveyConfigSubTab,
            children: renderConfigContent(),
          },
          {
            key: 'responses',
            label: `${I18N.esg.phase1SurveyResponsesSubTab}（${survey.responses.length}）`,
            children: (
              <SurveyResponsesPanel project={project} onChange={onChange} />
            ),
          },
        ]}
      />
    </div>
  );
};

export default SurveyConfigStep;
