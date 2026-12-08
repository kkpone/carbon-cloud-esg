import { DownloadOutlined } from '@ant-design/icons';
import I18N from '@src/lang/I18N';
import { Button, Empty, Select, Spin, Table, Tag } from 'antd';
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
  onChange?: (items: GapDiagnosisItem[]) => void;
  onRegenerate?: () => void;
  generating?: boolean;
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
const STATUS_COLOR: Record<GapClientStatus, string> = {
  compliant: 'success',
  partial: 'warning',
  missing: 'error',
  not_applicable: 'default',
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
  generating = false,
}) => {
  const [pillarFilter, setPillarFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [priorityFilter, setPriorityFilter] = useState<string>('ALL');

  const items = project.gapItems;

  const frameworkLabelMap: Record<GapCompareFramework, string> = {
    a_share: I18N.esg.preResearchGapFrameworkAShare,
    hkex: I18N.esg.preResearchGapFrameworkHkex,
    ecovadis: I18N.esg.preResearchGapFrameworkEv,
  };

  const pillarLabelMap: Record<EsgPillar, string> = {
    E: I18N.esg.preResearchGapPillarE,
    S: I18N.esg.preResearchGapPillarS,
    G: I18N.esg.preResearchGapPillarG,
  };

  const statusLabelMap: Record<GapClientStatus, string> = {
    compliant: I18N.esg.preResearchStatusCompliant,
    partial: I18N.esg.preResearchStatusPartial,
    missing: I18N.esg.preResearchStatusMissing,
    not_applicable: I18N.esg.preResearchStatusNa,
  };

  const priorityBadgeMap: Record<GapPriority, string> = {
    P0: I18N.esg.preResearchGapPriorityP0Badge,
    P1: I18N.esg.preResearchGapPriorityP1Badge,
    P2: I18N.esg.preResearchGapPriorityP2Badge,
  };

  const stats = useMemo(() => {
    const total = items.length;
    const p0 = items.filter(i => i.priority === 'P0').length;
    const p1 = items.filter(i => i.priority === 'P1').length;
    const p2 = items.filter(i => i.priority === 'P2').length;
    return { total, p0, p1, p2 };
  }, [items]);

  const filteredItems = useMemo(
    () =>
      items.filter(item => {
        if (pillarFilter !== 'ALL' && item.esg_pillar !== pillarFilter)
          return false;
        if (statusFilter !== 'ALL' && item.client_status !== statusFilter)
          return false;
        if (priorityFilter !== 'ALL' && item.priority !== priorityFilter)
          return false;
        return true;
      }),
    [items, pillarFilter, statusFilter, priorityFilter],
  );

  const columns: ColumnsType<GapDiagnosisItem> = [
    {
      title: I18N.esg.preResearchGapColIdDimension,
      dataIndex: 'gap_id',
      width: 165,
      fixed: 'left',
      render: (_, record) => (
        <div className={styles.idCell}>
          <span className={styles.gapCode}>{record.gap_id}</span>
          <div className={styles.tagRow}>
            <Tag color={PILLAR_COLOR[record.esg_pillar]}>
              {pillarLabelMap[record.esg_pillar]}
            </Tag>
          </div>
          <div className={styles.topicName}>{record.topic_name}</div>
        </div>
      ),
    },
    {
      title: I18N.esg.preResearchGapColSourceAttr,
      dataIndex: 'standard_source',
      width: 190,
      render: (_, record) => {
        const fw = inferFramework(record);
        return (
          <div className={styles.cellStack}>
            <div className={styles.cellText}>{record.standard_source}</div>
            <div className={styles.tagRow}>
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
      title: I18N.esg.preResearchGapColRequirement,
      dataIndex: 'requirement_detail',
      width: 230,
      render: (_, record) => (
        <div className={styles.cellText}>{record.requirement_detail}</div>
      ),
    },
    {
      title: I18N.esg.preResearchGapColStatusEvidence,
      dataIndex: 'evidence_ref',
      width: 230,
      render: (_, record) => (
        <div className={styles.cellStack}>
          <div>
            <Tag color={STATUS_COLOR[record.client_status]}>
              {statusLabelMap[record.client_status]}
            </Tag>
          </div>
          <div className={styles.cellText}>{record.evidence_ref || '-'}</div>
        </div>
      ),
    },
    {
      title: I18N.esg.preResearchGapColDiagnosisPriority,
      dataIndex: 'gap_description',
      width: 250,
      render: (_, record) => (
        <div className={styles.cellStack}>
          <div>
            <Tag color={PRIORITY_COLOR[record.priority]}>
              {priorityBadgeMap[record.priority]}
            </Tag>
          </div>
          <div className={styles.cellText}>{record.gap_description}</div>
        </div>
      ),
    },
    {
      title: I18N.esg.preResearchGapColActionDept,
      dataIndex: 'action_suggestion',
      width: 260,
      render: (_, record) => (
        <div className={styles.cellStack}>
          <div className={styles.cellText}>{record.action_suggestion}</div>
          <div className={styles.ownerDeptText}>
            {I18N.template(I18N.esg.preResearchGapOwnerDeptPrefix, {
              val1: record.owner_dept,
            })}
          </div>
        </div>
      ),
    },
  ];

  return (
    <div className={styles.wrapper}>
      {generating && items.length === 0 ? (
        <div className={styles.emptyPanel}>
          <Spin tip={I18N.esg.preResearchGapGeneratingTip}>
            <div style={{ height: 80 }} />
          </Spin>
        </div>
      ) : items.length === 0 ? (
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
              <div className={styles.kpiLabel}>{I18N.esg.preResearchGapP2}</div>
              <div className={styles.kpiValueMuted}>{stats.p2}</div>
            </div>
          </div>

          <div className={styles.toolbar}>
            <div className={styles.filters}>
              <Select
                value={pillarFilter}
                onChange={setPillarFilter}
                style={{ width: 140 }}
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
              <Button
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
            loading={generating}
            pagination={false}
            scroll={{ x: 1320 }}
          />
        </>
      )}
    </div>
  );
};
