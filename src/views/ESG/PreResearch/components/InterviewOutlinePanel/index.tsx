import {
  DownloadOutlined,
  RocketOutlined,
  SearchOutlined,
  UndoOutlined,
} from '@ant-design/icons';
import I18N from '@src/lang/I18N';
import {
  Alert,
  Button,
  Card,
  Empty,
  Input,
  Modal,
  Select,
  Spin,
  Table,
  Tag,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { FC, useMemo, useState } from 'react';

import { Toast } from '@/utils';

import styles from './index.module.less';
import { exportInterviewOutlineWord } from '../../exportUtils';
import { buildDefaultInterviewPrompt } from '../../mockService';
import {
  GapPriority,
  InterviewQuestionItem,
  PreResearchProject,
} from '../../types';

export interface IInterviewOutlinePanelProps {
  project: PreResearchProject;
  onChange?: (questions: InterviewQuestionItem[]) => void;
  onGenerate?: (customPrompt?: string) => void;
  generating?: boolean;
}

const PRIORITY_COLOR: Record<GapPriority, string> = {
  P0: 'red',
  P1: 'orange',
  P2: 'default',
};

export const InterviewOutlinePanel: FC<IInterviewOutlinePanelProps> = ({
  project,
  onChange,
  onGenerate,
  generating = false,
}) => {
  const [deptKeyword, setDeptKeyword] = useState<string>('');
  const [priorityFilter, setPriorityFilter] = useState<string>('ALL');
  const [promptModalOpen, setPromptModalOpen] = useState(false);
  const [promptDraft, setPromptDraft] = useState('');

  const hasExistingQuestions = project.interviewQuestions.length > 0;

  const openPromptModal = () => {
    const initialPrompt =
      project.interviewPrompt?.trim() || buildDefaultInterviewPrompt(project);
    setPromptDraft(initialPrompt);
    setPromptModalOpen(true);
  };

  const handleClickAiGenerate = () => {
    if (!onGenerate) return;
    if (hasExistingQuestions) {
      Modal.confirm({
        title: I18N.esg.preResearchInterviewRegenerateConfirmTitle,
        content: I18N.esg.preResearchInterviewRegenerateConfirmContent,
        okText: I18N.common.actions.confirm,
        cancelText: I18N.common.actions.cancel,
        onOk: () => {
          openPromptModal();
        },
      });
      return;
    }
    openPromptModal();
  };

  const handleConfirmPromptGenerate = () => {
    const trimmed = promptDraft.trim();
    if (!trimmed) {
      Toast('warn', I18N.esg.preResearchInterviewPromptEmptyWarn);
      return;
    }
    setPromptModalOpen(false);
    onGenerate?.(trimmed);
  };

  const handleUpdateQuestion = (
    questionId: string,
    patch: Partial<InterviewQuestionItem>,
  ) => {
    if (!onChange) return;
    onChange(
      project.interviewQuestions.map(item =>
        item.question_id === questionId ? { ...item, ...patch } : item,
      ),
    );
  };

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
      width: 380,
      render: (_, record) =>
        onChange ? (
          <Input.TextArea
            className={styles.editableTextarea}
            value={record.main_question}
            autoSize={{ minRows: 2, maxRows: 6 }}
            placeholder={I18N.esg.preResearchInterviewQuestionPlaceholder}
            onChange={e =>
              handleUpdateQuestion(record.question_id, {
                main_question: e.target.value,
              })
            }
          />
        ) : (
          <div className={styles.questionText}>{record.main_question}</div>
        ),
    },
    {
      title: I18N.esg.preResearchExpectedMaterials,
      dataIndex: 'expected_materials',
      width: 280,
      render: (_, record) =>
        onChange ? (
          <Input.TextArea
            className={styles.editableTextarea}
            value={record.expected_materials.join('\n')}
            autoSize={{ minRows: 2, maxRows: 6 }}
            placeholder={I18N.esg.preResearchInterviewMaterialsPlaceholder}
            onChange={e =>
              handleUpdateQuestion(record.question_id, {
                expected_materials: e.target.value.split('\n'),
              })
            }
            onBlur={e =>
              handleUpdateQuestion(record.question_id, {
                expected_materials: e.target.value
                  .split('\n')
                  .map(line => line.trim())
                  .filter(Boolean),
              })
            }
          />
        ) : (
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
            onClick={handleClickAiGenerate}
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
                    exportInterviewOutlineWord(
                      project,
                      undefined,
                      filteredQuestions,
                    )
                  }
                >
                  {I18N.esg.preResearchExportWord}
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
      <Modal
        title={I18N.esg.preResearchInterviewPromptModalTitle}
        width={760}
        open={promptModalOpen}
        okText={I18N.esg.preResearchInterviewPromptConfirmBtn}
        cancelText={I18N.common.actions.cancel}
        onOk={handleConfirmPromptGenerate}
        onCancel={() => setPromptModalOpen(false)}
        destroyOnClose
      >
        <div className={styles.promptModalBody}>
          {hasExistingQuestions && (
            <Alert
              type='warning'
              showIcon
              message={I18N.esg.preResearchInterviewOverwriteAlert}
            />
          )}
          <div className={styles.promptHeader}>
            <span className={styles.promptLabel}>
              {I18N.esg.preResearchInterviewPromptLabel}
            </span>
            <Button
              type='link'
              size='small'
              icon={<UndoOutlined />}
              onClick={() =>
                setPromptDraft(buildDefaultInterviewPrompt(project))
              }
            >
              {I18N.esg.preResearchInterviewPromptResetBtn}
            </Button>
          </div>
          <Input.TextArea
            value={promptDraft}
            onChange={e => setPromptDraft(e.target.value)}
            autoSize={{ minRows: 10, maxRows: 18 }}
          />
        </div>
      </Modal>
    </Card>
  );
};
