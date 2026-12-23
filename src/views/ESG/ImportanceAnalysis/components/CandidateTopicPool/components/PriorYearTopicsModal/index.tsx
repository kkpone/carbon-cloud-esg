import { DeleteOutlined, PlusOutlined, UploadOutlined } from '@ant-design/icons';
import I18N from '@src/lang/I18N';
import { Button, Input, Modal, Select, Space, Table } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { FC, useEffect, useState } from 'react';

import { Toast } from '@/utils';

import styles from './index.module.less';
import {
  buildDefaultPriorYearTopics,
  formatCircledOrder,
} from '../../../../phase1/topicComparison';
import {
  Phase1AnalysisProject,
  PriorYearTopicItem,
  TopicPillar,
} from '../../../../phase1/types';

interface PriorYearTopicsModalProps {
  open: boolean;
  project: Phase1AnalysisProject;
  onCancel: () => void;
  onSave: (priorTopics: PriorYearTopicItem[]) => void;
}

const renumberPriorTopics = (
  list: PriorYearTopicItem[],
): PriorYearTopicItem[] =>
  list.map((item, idx) => ({ ...item, orderNum: idx + 1 }));

export const PriorYearTopicsModal: FC<PriorYearTopicsModalProps> = ({
  open,
  project,
  onCancel,
  onSave,
}) => {
  const [draft, setDraft] = useState<PriorYearTopicItem[]>([]);
  const [newPillar, setNewPillar] = useState<TopicPillar>('E');
  const [newName, setNewName] = useState('');
  const [showPasteBox, setShowPasteBox] = useState(false);
  const [pasteText, setPasteText] = useState('');

  useEffect(() => {
    if (!open) return;
    setDraft((project.priorYearTopics || []).map(item => ({ ...item })));
    setNewName('');
    setNewPillar('E');
    setShowPasteBox(false);
    setPasteText('');
  }, [open, project.priorYearTopics]);

  const handleAddSingle = () => {
    const trimmed = newName.trim();
    if (!trimmed) return;
    if (draft.some(item => item.name.trim() === trimmed)) {
      Toast('warn', I18N.esg.phase1CompPriorDuplicateTip);
      return;
    }
    setDraft(prev =>
      renumberPriorTopics([
        ...prev,
        {
          id: `prior-custom-${Date.now()}`,
          orderNum: prev.length + 1,
          name: trimmed,
          pillar: newPillar,
        },
      ]),
    );
    setNewName('');
  };

  const handleImportFromCurrent = () => {
    const base = buildDefaultPriorYearTopics(project.topics);
    setDraft(renumberPriorTopics(base));
    Toast('success', I18N.esg.phase1CompPriorExtractedTip);
  };

  const handleApplyPaste = () => {
    const lines = pasteText
      .split(/\r?\n/)
      .map(line => line.trim())
      .filter(Boolean);
    if (lines.length === 0) return;
    const existingNames = new Set(draft.map(item => item.name.trim()));
    const appended: PriorYearTopicItem[] = [];
    lines.forEach((rawLine, idx) => {
      let pillar: TopicPillar = 'E';
      let cleanName = rawLine.replace(/^[\d①-㉚.、)）\s]+/, '').trim();
      const prefixMatch = cleanName.match(/^([ESG])\s*[:：\-|\s]\s*(.+)$/i);
      if (prefixMatch) {
        pillar = prefixMatch[1].toUpperCase() as TopicPillar;
        cleanName = prefixMatch[2].trim();
      }
      if (!cleanName || existingNames.has(cleanName)) return;
      existingNames.add(cleanName);
      appended.push({
        id: `prior-paste-${Date.now()}-${idx}`,
        orderNum: draft.length + appended.length + 1,
        name: cleanName,
        pillar,
      });
    });
    if (appended.length > 0) {
      setDraft(prev => renumberPriorTopics([...prev, ...appended]));
      Toast(
        'success',
        I18N.template(I18N.esg.phase1CompPriorPasteAddedTip, {
          val1: String(appended.length),
        }),
      );
    }
    setPasteText('');
    setShowPasteBox(false);
  };

  const columns: ColumnsType<PriorYearTopicItem> = [
    {
      title: I18N.esg.phase1CompPriorOrderCol,
      dataIndex: 'orderNum',
      width: 68,
      render: (num: number) => (
        <span className={styles.orderTag}>{formatCircledOrder(num)}</span>
      ),
    },
    {
      title: I18N.esg.phase1PillarLabel,
      dataIndex: 'pillar',
      width: 110,
      render: (pillar: TopicPillar, record) => (
        <Select
          size='small'
          value={pillar}
          style={{ width: 88 }}
          options={[
            { value: 'E', label: I18N.esg.environment },
            { value: 'S', label: I18N.esg.society },
            { value: 'G', label: I18N.esg.governance },
          ]}
          onChange={val =>
            setDraft(prev =>
              prev.map(item =>
                item.id === record.id ? { ...item, pillar: val } : item,
              ),
            )
          }
        />
      ),
    },
    {
      title: I18N.esg.topicName,
      dataIndex: 'name',
      render: (name: string, record) => (
        <Input
          size='small'
          value={name}
          onChange={e =>
            setDraft(prev =>
              prev.map(item =>
                item.id === record.id ? { ...item, name: e.target.value } : item,
              ),
            )
          }
        />
      ),
    },
    {
      title: I18N.carbonFootprint.operation,
      key: 'action',
      width: 68,
      render: (_, record) => (
        <Button
          type='text'
          size='small'
          danger
          icon={<DeleteOutlined />}
          onClick={() =>
            setDraft(prev =>
              renumberPriorTopics(prev.filter(item => item.id !== record.id)),
            )
          }
        />
      ),
    },
  ];

  return (
    <Modal
      open={open}
      width={680}
      title={I18N.template(I18N.esg.phase1CompPriorModalTitle, {
        val1: String(project.year - 1),
      })}
      onCancel={onCancel}
      onOk={() => {
        const cleaned = renumberPriorTopics(
          draft.filter(item => item.name.trim().length > 0),
        );
        onSave(cleaned);
      }}
    >
      <div className={styles.wrap}>
        <div className={styles.topBar}>
          <div className={styles.addRow}>
            <Select
              value={newPillar}
              style={{ width: 92 }}
              options={[
                { value: 'E', label: I18N.esg.environment },
                { value: 'S', label: I18N.esg.society },
                { value: 'G', label: I18N.esg.governance },
              ]}
              onChange={setNewPillar}
            />
            <Input
              style={{ width: 220 }}
              placeholder={I18N.esg.phase1CompPriorNamePlaceholder}
              value={newName}
              onChange={e => setNewName(e.target.value)}
              onPressEnter={handleAddSingle}
            />
            <Button icon={<PlusOutlined />} onClick={handleAddSingle}>
              {I18N.esg.phase1CompPriorAddBtn}
            </Button>
          </div>
          <Space>
            <Button
              icon={<UploadOutlined />}
              onClick={() => setShowPasteBox(prev => !prev)}
            >
              {I18N.esg.phase1CompPriorBatchImportBtn}
            </Button>
            <Button onClick={handleImportFromCurrent}>
              {I18N.esg.phase1CompPriorExtractReportBtn}
            </Button>
          </Space>
        </div>

        {showPasteBox && (
          <div className={styles.importArea}>
            <Input.TextArea
              rows={4}
              placeholder={I18N.esg.phase1CompPriorPastePlaceholder}
              value={pasteText}
              onChange={e => setPasteText(e.target.value)}
            />
            <div className={styles.importActions}>
              <Button size='small' onClick={() => setShowPasteBox(false)}>
                {I18N.common.cancel}
              </Button>
              <Button size='small' type='primary' onClick={handleApplyPaste}>
                {I18N.esg.phase1CompPriorPasteConfirmBtn}
              </Button>
            </div>
          </div>
        )}

        <Table
          rowKey='id'
          size='small'
          columns={columns}
          dataSource={draft}
          pagination={false}
          scroll={{ y: 340 }}
        />
      </div>
    </Modal>
  );
};

export default PriorYearTopicsModal;
