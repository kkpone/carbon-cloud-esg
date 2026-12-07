import {
  DownloadOutlined,
  PlusOutlined,
  SyncOutlined,
} from '@ant-design/icons';
import I18N from '@src/lang/I18N';
import { Button, Checkbox, Empty, Input, Select, Table, Tag } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { FC, useMemo, useState } from 'react';

import styles from './index.module.less';
import { exportGapDiagnosisExcel } from '../../exportUtils';
import {
  EsgPillar,
  GapClientStatus,
  GapCompareFramework,
  GapDiagnosisItem,
  GapPriority,
  PreResearchProject,
} from '../../types';

export interface IGapDiagnosisPanelProps {
  project: PreResearchProject;
  onChange: (items: GapDiagnosisItem[]) => void;
  onRegenerate: () => void;
  generating: boolean;
}

const PILLAR_COLOR: Record<EsgPillar, string> = {
  E: 'green',
  S: 'blue',
  G: 'purple',
};
const PRIORITY_COLOR: Record<GapPriority, string> = {
  P0: 'red',
  P1: 'orange',
  P2: 'default',
};
const FRAMEWORK_COLOR: Record<GapCompareFramework, string> = {
  a_share: 'geekblue',
  hkex: 'cyan',
  ecovadis: 'gold',
};

const inferFramework = (
  item: GapDiagnosisItem,
): GapCompareFramework | undefined => {
  if (item.framework) return item.framework;
  const src = `${item.gap_id} ${item.standard_source}`.toLowerCase();
  if (src.includes('hkex') || src.includes('港股') || src.includes('港交所')) {
    return 'hkex';
  }
  if (src.includes('ecovadis') || src.includes('gap-ev')) {
    return 'ecovadis';
  }
  if (src.includes('a股') || src.includes('沪深北') || src.includes('上交所')) {
    return 'a_share';
  }
  return undefined;
};

export const GapDiagnosisPanel: FC<IGapDiagnosisPanelProps> = ({
  project,
  onChange,
  onRegenerate,
  generating,
}) => {
  const [frameworkFilter, setFrameworkFilter] = useState<string>('ALL');
  const [pillarFilter, setPillarFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [priorityFilter, setPriorityFilter] = useState<string>('ALL');

  const items = project.gapItems;

  const frameworkLabelMap: Record<GapCompareFramework, string> = {
    a_share: I18N.esg.preResearchGapFrameworkAShare,
    hkex: I18N.esg.preResearchGapFrameworkHkex,
    ecovadis: I18N.esg.preResearchGapFrameworkEv,
  };

  const stats = useMemo(() => {
    const total = items.length;
    const p0 = items.filter(i => i.priority === 'P0').length;
    const p1 = items.filter(i => i.priority === 'P1').length;
    const compliant = items.filter(i => i.client_status === 'compliant').length;
    const rate = total > 0 ? Math.round((compliant / total) * 100) : 0;
    return { total, p0, p1, rate };
  }, [items]);

  const filteredItems = useMemo(
    () =>
      items.filter(item => {
        if (
          frameworkFilter !== 'ALL' &&
          inferFramework(item) !== frameworkFilter
        ) {
          return false;
        }
        if (pillarFilter !== 'ALL' && item.esg_pillar !== pillarFilter)
          return false;
        if (statusFilter !== 'ALL' && item.client_status !== statusFilter)
          return false;
        if (priorityFilter !== 'ALL' && item.priority !== priorityFilter)
          return false;
        return true;
      }),
    [items, frameworkFilter, pillarFilter, statusFilter, priorityFilter],
  );

  const updateRow = <K extends keyof GapDiagnosisItem>(
    gapId: string,
    field: K,
    val: GapDiagnosisItem[K],
  ) => {
    onChange(
      items.map(item =>
        item.gap_id === gapId ? { ...item, [field]: val } : item,
      ),
    );
  };

  const handleAddRow = () => {
    const nextIndex = items.length + 1;
    const defaultFw: GapCompareFramework =
      (frameworkFilter !== 'ALL'
        ? (frameworkFilter as GapCompareFramework)
        : project.gapFrameworks?.[0]) || 'a_share';
    const nextItem: GapDiagnosisItem = {
      gap_id: `GAP-E-${String(nextIndex).padStart(2, '0')}`,
      esg_pillar: 'E',
      framework: defaultFw,
      topic_name: I18N.esg.preResearchDefaultGapTopic,
      standard_source: frameworkLabelMap[defaultFw],
      requirement_type: I18N.esg.preResearchDefaultGapReqType,
      requirement_detail: I18N.esg.preResearchDefaultGapReqDetail,
      client_status: 'missing',
      evidence_ref: I18N.esg.preResearchDefaultGapEvidence,
      gap_description: I18N.esg.preResearchDefaultGapDesc,
      priority: 'P1',
      action_suggestion: I18N.esg.preResearchDefaultGapAction,
      owner_dept:
        project.departments[0]?.deptName ||
        I18N.esg.preResearchDefaultDeptOwnerFallback,
      selectedForInterview: true,
    };
    onChange([nextItem, ...items]);
  };

  const columns: ColumnsType<GapDiagnosisItem> = [
    {
      title: 'gap_id',
      dataIndex: 'gap_id',
      width: 130,
      fixed: 'left',
      render: (_, record) => (
        <div className={styles.idCell}>
          <span className={styles.gapCode}>{record.gap_id}</span>
          <div className={styles.tagRow}>
            <Tag color={PILLAR_COLOR[record.esg_pillar]}>
              {record.esg_pillar}
            </Tag>
            <Tag color={PRIORITY_COLOR[record.priority]}>{record.priority}</Tag>
          </div>
        </div>
      ),
    },
    {
      title: I18N.esg.topicName,
      dataIndex: 'topic_name',
      width: 160,
      render: (_, record) => {
        const fw = inferFramework(record);
        return (
          <div>
            <div className={styles.topicName}>{record.topic_name}</div>
            <div className={styles.subText}>{record.standard_source}</div>
            <div className={styles.tagRow} style={{ marginTop: 4 }}>
              {fw && (
                <Tag color={FRAMEWORK_COLOR[fw]}>{frameworkLabelMap[fw]}</Tag>
              )}
              <Tag>{record.requirement_type}</Tag>
            </div>
          </div>
        );
      },
    },
    {
      title: I18N.esg.preResearchFilterStatus,
      dataIndex: 'client_status',
      width: 120,
      render: (_, record) => (
        <Select<GapClientStatus>
          size='small'
          style={{ width: '100%' }}
          value={record.client_status}
          options={[
            { label: I18N.esg.preResearchStatusCompliant, value: 'compliant' },
            { label: I18N.esg.preResearchStatusPartial, value: 'partial' },
            { label: I18N.esg.preResearchStatusMissing, value: 'missing' },
            { label: I18N.esg.preResearchStatusNa, value: 'not_applicable' },
          ]}
          onChange={v => updateRow(record.gap_id, 'client_status', v)}
        />
      ),
    },
    {
      title: I18N.esg.preResearchFilterPriority,
      dataIndex: 'priority',
      width: 96,
      render: (_, record) => (
        <Select<GapPriority>
          size='small'
          style={{ width: '100%' }}
          value={record.priority}
          options={[
            { label: 'P0', value: 'P0' },
            { label: 'P1', value: 'P1' },
            { label: 'P2', value: 'P2' },
          ]}
          onChange={v => updateRow(record.gap_id, 'priority', v)}
        />
      ),
    },
    {
      title: I18N.esg.preResearchModuleGapShort,
      dataIndex: 'gap_description',
      width: 340,
      render: (_, record) => (
        <div className={styles.descCell}>
          <div className={styles.reqText}>{record.requirement_detail}</div>
          <Input.TextArea
            size='small'
            autoSize={{ minRows: 2, maxRows: 4 }}
            value={record.gap_description}
            onChange={e =>
              updateRow(record.gap_id, 'gap_description', e.target.value)
            }
          />
        </div>
      ),
    },
    {
      title: I18N.esg.preResearchDeptListTitle,
      dataIndex: 'owner_dept',
      width: 240,
      render: (_, record) => (
        <div className={styles.descCell}>
          <Input
            size='small'
            value={record.owner_dept}
            onChange={e =>
              updateRow(record.gap_id, 'owner_dept', e.target.value)
            }
          />
          <Input.TextArea
            size='small'
            autoSize={{ minRows: 2, maxRows: 4 }}
            value={record.action_suggestion}
            onChange={e =>
              updateRow(record.gap_id, 'action_suggestion', e.target.value)
            }
          />
        </div>
      ),
    },
    {
      title: I18N.esg.preResearchTabInterview,
      dataIndex: 'selectedForInterview',
      width: 110,
      render: (_, record) => (
        <Checkbox
          checked={record.selectedForInterview}
          onChange={e =>
            updateRow(record.gap_id, 'selectedForInterview', e.target.checked)
          }
        />
      ),
    },
  ];

  return (
    <div className={styles.wrapper}>
      {items.length === 0 ? (
        <div className={styles.emptyPanel}>
          <Empty description={I18N.esg.preResearchGapEmptyTip} />
        </div>
      ) : (
        <>
          <div className={styles.kpiGrid}>
            <div className={styles.kpiCard}>
              <div className={styles.kpiLabel}>
                {I18N.esg.preResearchGapTotal}
              </div>
              <div className={styles.kpiValue}>{stats.total}</div>
            </div>
            <div className={styles.kpiCard}>
              <div className={styles.kpiLabel}>{I18N.esg.preResearchGapP0}</div>
              <div className={styles.kpiValueDanger}>{stats.p0}</div>
            </div>
            <div className={styles.kpiCard}>
              <div className={styles.kpiLabel}>{I18N.esg.preResearchGapP1}</div>
              <div className={styles.kpiValueWarn}>{stats.p1}</div>
            </div>
            <div className={styles.kpiCard}>
              <div className={styles.kpiLabel}>
                {I18N.esg.preResearchGapCompliantRate}
              </div>
              <div className={styles.kpiValueSuccess}>{`${stats.rate}%`}</div>
            </div>
          </div>

          <div className={styles.toolbar}>
            <div className={styles.filters}>
              <Select
                value={frameworkFilter}
                onChange={setFrameworkFilter}
                style={{ width: 170 }}
                options={[
                  {
                    label: `${I18N.esg.preResearchGapFilterFramework}: ${I18N.esg.preResearchFilterAll}`,
                    value: 'ALL',
                  },
                  {
                    label: I18N.esg.preResearchGapFrameworkAShare,
                    value: 'a_share',
                  },
                  {
                    label: I18N.esg.preResearchGapFrameworkHkex,
                    value: 'hkex',
                  },
                  {
                    label: I18N.esg.preResearchGapFrameworkEv,
                    value: 'ecovadis',
                  },
                ]}
              />
              <Select
                value={pillarFilter}
                onChange={setPillarFilter}
                style={{ width: 130 }}
                options={[
                  {
                    label: `${I18N.esg.preResearchFilterPillar}: ${I18N.esg.preResearchFilterAll}`,
                    value: 'ALL',
                  },
                  { label: 'E', value: 'E' },
                  { label: 'S', value: 'S' },
                  { label: 'G', value: 'G' },
                ]}
              />
              <Select
                value={statusFilter}
                onChange={setStatusFilter}
                style={{ width: 150 }}
                options={[
                  {
                    label: `${I18N.esg.preResearchFilterStatus}: ${I18N.esg.preResearchFilterAll}`,
                    value: 'ALL',
                  },
                  {
                    label: I18N.esg.preResearchStatusCompliant,
                    value: 'compliant',
                  },
                  {
                    label: I18N.esg.preResearchStatusPartial,
                    value: 'partial',
                  },
                  {
                    label: I18N.esg.preResearchStatusMissing,
                    value: 'missing',
                  },
                  {
                    label: I18N.esg.preResearchStatusNa,
                    value: 'not_applicable',
                  },
                ]}
              />
              <Select
                value={priorityFilter}
                onChange={setPriorityFilter}
                style={{ width: 130 }}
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
              <Button icon={<PlusOutlined />} onClick={handleAddRow}>
                {I18N.esg.preResearchAddGapItem}
              </Button>
              <Button
                icon={<SyncOutlined />}
                loading={generating}
                onClick={onRegenerate}
              >
                {I18N.esg.preResearchGenerateGap}
              </Button>
              <Button
                type='primary'
                icon={<DownloadOutlined />}
                onClick={() => exportGapDiagnosisExcel(project, filteredItems)}
              >
                {I18N.esg.preResearchExportExcel}
              </Button>
            </div>
          </div>

          <Table
            rowKey='gap_id'
            columns={columns}
            dataSource={filteredItems}
            pagination={false}
            scroll={{ x: 1200 }}
          />
        </>
      )}
    </div>
  );
};
