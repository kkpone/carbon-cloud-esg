import {
  CopyOutlined,
  FileWordOutlined,
  RocketOutlined,
} from '@ant-design/icons';
import I18N from '@src/lang/I18N';
import { Button, Card, Empty, Select, Spin, Table, Tag } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { FC, useMemo, useState } from 'react';

import { Toast } from '@/utils';
import { copyToClipboard } from '@/utils/clipboard';

import styles from './index.module.less';
import { exportInterviewOutlineWord } from '../../exportUtils';
import {
  GapPriority,
  InterviewQuestionItem,
  InterviewStageGroup,
  PreResearchProject,
} from '../../types';

export interface IInterviewOutlinePanelProps {
  project: PreResearchProject;
  onGenerate?: () => void;
  generating?: boolean;
}

const PRIORITY_COLOR: Record<GapPriority, string> = {
  P0: 'red',
  P1: 'orange',
  P2: 'default',
};

const STAGE_ORDER: InterviewStageGroup[] = [
  'governance_policy',
  'actions_gap_closure',
  'quantitative_scope',
  'cases_next_plan',
];

const getStageTitle = (stage: InterviewStageGroup): string => {
  if (stage === 'governance_policy') return I18N.esg.preResearchStageGov;
  if (stage === 'actions_gap_closure') return I18N.esg.preResearchStageAction;
  if (stage === 'quantitative_scope') return I18N.esg.preResearchStageQuant;
  return I18N.esg.preResearchStageCase;
};

export const InterviewOutlinePanel: FC<IInterviewOutlinePanelProps> = ({
  project,
  onGenerate,
  generating = false,
}) => {
  const deptNames = useMemo(() => {
    const fromDuty = project.departments.map(d => d.deptName);
    const fromQuestions = project.interviewQuestions.map(q => q.target_dept);
    return Array.from(new Set([...fromDuty, ...fromQuestions]));
  }, [project.departments, project.interviewQuestions]);

  const [deptFilter, setDeptFilter] = useState<string>('ALL');
  const [stageFilter, setStageFilter] = useState<string>('ALL');
  const [priorityFilter, setPriorityFilter] = useState<string>('ALL');

  const filteredQuestions = useMemo(
    () =>
      project.interviewQuestions.filter(q => {
        if (deptFilter !== 'ALL' && q.target_dept !== deptFilter) return false;
        if (stageFilter !== 'ALL' && q.stage_group !== stageFilter)
          return false;
        if (priorityFilter !== 'ALL' && q.priority_level !== priorityFilter)
          return false;
        return true;
      }),
    [project.interviewQuestions, deptFilter, stageFilter, priorityFilter],
  );

  const columns: ColumnsType<InterviewQuestionItem> = [
    {
      title: I18N.esg.preResearchDeptCol,
      dataIndex: 'target_dept',
      width: 150,
      fixed: 'left',
      render: (_, record) => (
        <div className={styles.deptCell}>
          <span className={styles.deptName}>{record.target_dept}</span>
          <span className={styles.qCode}>{record.question_id}</span>
        </div>
      ),
    },
    {
      title: I18N.esg.preResearchStageCol,
      dataIndex: 'stage_group',
      width: 170,
      render: (_, record) => (
        <div className={styles.stageText}>
          {getStageTitle(record.stage_group)}
        </div>
      ),
    },
    {
      title: I18N.esg.preResearchTopicPriorityCol,
      dataIndex: 'esg_topic',
      width: 200,
      render: (_, record) => (
        <div className={styles.topicCell}>
          <div className={styles.topicHeader}>
            <span className={styles.topicName}>{record.esg_topic}</span>
            <Tag color={PRIORITY_COLOR[record.priority_level]}>
              {record.priority_level}
            </Tag>
          </div>
          {record.question_origin && (
            <div className={styles.originText}>{record.question_origin}</div>
          )}
        </div>
      ),
    },
    {
      title: I18N.esg.preResearchQuestionCol,
      dataIndex: 'main_question',
      width: 320,
      render: (_, record) => (
        <div className={styles.questionText}>{record.main_question}</div>
      ),
    },
    {
      title: I18N.esg.preResearchFollowUpCol,
      dataIndex: 'follow_up_prompts',
      width: 310,
      render: (_, record) => (
        <div className={styles.followCell}>
          <div className={styles.followList}>
            {record.follow_up_prompts.map((prompt, idx) => (
              <div
                key={`${record.question_id}-${prompt}`}
                className={styles.followItem}
              >
                {`${idx + 1}. ${prompt}`}
              </div>
            ))}
          </div>
          <div className={styles.materialTags}>
            {record.expected_materials.map(mat => (
              <Tag key={mat} color='cyan'>
                {mat}
              </Tag>
            ))}
          </div>
        </div>
      ),
    },
    {
      title: I18N.esg.preResearchActionCol,
      width: 72,
      align: 'center',
      fixed: 'right',
      render: (_, record) => (
        <Button
          type='text'
          size='small'
          icon={<CopyOutlined />}
          onClick={() => {
            const textBlock = `${record.question_id} ${
              record.main_question
            }\n${record.follow_up_prompts.join('\n')}`;
            copyToClipboard(textBlock)
              .then(() => Toast('success', I18N.esg.preResearchCopiedTip))
              .catch(() => {});
          }}
        />
      ),
    },
  ];

  return (
    <Card
      size='small'
      title={I18N.esg.preResearchInterviewOutlineTitle}
      extra={
        onGenerate ? (
          <Button
            type='primary'
            size='small'
            icon={<RocketOutlined />}
            loading={generating}
            disabled={project.departments.length === 0}
            onClick={onGenerate}
          >
            {I18N.esg.preResearchInterviewAiGenerateBtn}
          </Button>
        ) : null
      }
    >
      <div className={styles.wrapper}>
        {generating && project.interviewQuestions.length === 0 ? (
          <div className={styles.emptyPanel}>
            <Spin tip={I18N.esg.preResearchInterviewGeneratingTip}>
              <div style={{ height: 80 }} />
            </Spin>
          </div>
        ) : project.interviewQuestions.length === 0 ? (
          <div className={styles.emptyPanel}>
            <Empty description={I18N.esg.preResearchInterviewEmptyTip} />
          </div>
        ) : (
          <>
            <div className={styles.toolbar}>
              <div className={styles.filters}>
                <Select
                  value={deptFilter}
                  onChange={setDeptFilter}
                  style={{ width: 170 }}
                  options={[
                    { label: I18N.esg.preResearchAllDepts, value: 'ALL' },
                    ...deptNames.map(d => ({ label: d, value: d })),
                  ]}
                />
                <Select
                  value={stageFilter}
                  onChange={setStageFilter}
                  style={{ width: 180 }}
                  options={[
                    { label: I18N.esg.preResearchAllStages, value: 'ALL' },
                    ...STAGE_ORDER.map(s => ({
                      label: getStageTitle(s),
                      value: s,
                    })),
                  ]}
                />
                <Select
                  value={priorityFilter}
                  onChange={setPriorityFilter}
                  style={{ width: 132 }}
                  options={[
                    {
                      label: `${I18N.esg.preResearchFilterPriority}: ${I18N.esg.preResearchFilterAll}`,
                      value: 'ALL',
                    },
                    { label: 'P0', value: 'P0' },
                    { label: 'P1', value: 'P1' },
                    { label: 'P2', value: 'P2' },
                  ]}
                />
              </div>
              <div className={styles.actions}>
                {deptFilter !== 'ALL' && (
                  <Button
                    icon={<FileWordOutlined />}
                    onClick={() =>
                      exportInterviewOutlineWord(project, deptFilter)
                    }
                  >
                    {I18N.esg.preResearchExportDeptWord}
                  </Button>
                )}
                <Button
                  icon={<FileWordOutlined />}
                  onClick={() => exportInterviewOutlineWord(project)}
                >
                  {I18N.esg.preResearchExportAllWord}
                </Button>
              </div>
            </div>

            <Table
              rowKey='question_id'
              columns={columns}
              dataSource={filteredQuestions}
              loading={generating}
              pagination={{ pageSize: 12, showSizeChanger: false }}
              scroll={{ x: 1180 }}
            />
          </>
        )}
      </div>
    </Card>
  );
};
