import {
  DownloadOutlined,
  RocketOutlined,
  SearchOutlined,
} from '@ant-design/icons';
import I18N from '@src/lang/I18N';
import { Button, Card, Empty, Input, Select, Spin, Table, Tag } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { FC, useMemo, useState } from 'react';

import styles from './index.module.less';
import { exportInterviewOutlineExcel } from '../../exportUtils';
import {
  GapPriority,
  InterviewQuestionItem,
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

export const InterviewOutlinePanel: FC<IInterviewOutlinePanelProps> = ({
  project,
  onGenerate,
  generating = false,
}) => {
  const [deptKeyword, setDeptKeyword] = useState<string>('');
  const [priorityFilter, setPriorityFilter] = useState<string>('ALL');

  const filteredQuestions = useMemo(() => {
    const kw = deptKeyword.trim().toLowerCase();
    return project.interviewQuestions.filter(q => {
      if (kw && !q.target_dept.toLowerCase().includes(kw)) return false;
      if (priorityFilter !== 'ALL' && q.priority_level !== priorityFilter)
        return false;
      return true;
    });
  }, [project.interviewQuestions, deptKeyword, priorityFilter]);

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
      title: I18N.esg.preResearchFilterPriority,
      dataIndex: 'priority_level',
      width: 90,
      render: (_, record) => (
        <Tag color={PRIORITY_COLOR[record.priority_level]}>
          {record.priority_level}
        </Tag>
      ),
    },
    {
      title: I18N.esg.preResearchInterviewColOrigin,
      dataIndex: 'question_origin',
      width: 230,
      render: (_, record) => (
        <div className={styles.topicCell}>
          <div className={styles.topicName}>{record.esg_topic}</div>
          {record.question_origin && (
            <div className={styles.originText}>{record.question_origin}</div>
          )}
        </div>
      ),
    },
    {
      title: I18N.esg.preResearchQuestionCol,
      dataIndex: 'main_question',
      width: 300,
      render: (_, record) => (
        <div className={styles.questionText}>{record.main_question}</div>
      ),
    },
    {
      title: I18N.esg.preResearchInterviewColFollowUp,
      dataIndex: 'follow_up_prompts',
      width: 280,
      render: (_, record) => (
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
      ),
    },
    {
      title: I18N.esg.preResearchExpectedMaterials,
      dataIndex: 'expected_materials',
      width: 240,
      render: (_, record) => (
        <div className={styles.materialList}>
          {record.expected_materials.map(mat => (
            <div key={mat} className={styles.materialItem}>
              {mat}
            </div>
          ))}
        </div>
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
                <Input
                  allowClear
                  prefix={<SearchOutlined />}
                  value={deptKeyword}
                  onChange={e => setDeptKeyword(e.target.value)}
                  placeholder={
                    I18N.esg.preResearchInterviewSearchDeptPlaceholder
                  }
                  style={{ width: 200 }}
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
                <Button
                  icon={<DownloadOutlined />}
                  onClick={() =>
                    exportInterviewOutlineExcel(project, filteredQuestions)
                  }
                >
                  {I18N.esg.preResearchExportExcel}
                </Button>
              </div>
            </div>

            <Table
              rowKey='question_id'
              columns={columns}
              dataSource={filteredQuestions}
              loading={generating}
              pagination={{ pageSize: 12, showSizeChanger: false }}
              scroll={{ x: 'max-content' }}
            />
          </>
        )}
      </div>
    </Card>
  );
};
