import {
  DownloadOutlined,
  HistoryOutlined,
  RollbackOutlined,
  ThunderboltOutlined,
} from '@ant-design/icons';
import I18N from '@src/lang/I18N';
import {
  App,
  Button,
  Collapse,
  Empty,
  Input,
  Select,
  Space,
  Table,
  Tag,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { FC, useMemo, useState } from 'react';

import { Toast } from '@/utils';

import styles from './index.module.less';
import { PriorYearTopicsModal } from '../PriorYearTopicsModal';
import { exportTopicComparisonExcel } from '../../../../phase1/exportUtils';
import { sortTopicsByEsgRule } from '../../../../phase1/surveyRecalc';
import {
  formatCircledOrder,
  formatLinkedPriorSummary,
  generateTopicComparisonForProject,
  getChangeTypeLabel,
  getChangeTypeTagColor,
  getRemovedPriorYearTopics,
} from '../../../../phase1/topicComparison';
import {
  Phase1AnalysisProject,
  Phase1TopicItem,
  PriorYearTopicItem,
  TopicComparisonChangeType,
  TopicComparisonInfo,
  TopicPillar,
} from '../../../../phase1/types';

interface TopicComparisonTableProps {
  project: Phase1AnalysisProject;
  readOnly?: boolean;
  onChange: (next: Phase1AnalysisProject) => void;
}

const PILLAR_COLOR: Record<TopicPillar, string> = {
  E: '#3ab86e',
  S: '#d4a62a',
  G: '#4b86d4',
};

const PILLAR_ORDER: TopicPillar[] = ['E', 'S', 'G'];

export const TopicComparisonTable: FC<TopicComparisonTableProps> = ({
  project,
  readOnly = false,
  onChange,
}) => {
  const { modal } = App.useApp();
  const [pillarFilter, setPillarFilter] = useState<TopicPillar | 'ALL'>('ALL');
  const [changeFilter, setChangeFilter] = useState<
    TopicComparisonChangeType | 'ALL'
  >('ALL');
  const [priorModalOpen, setPriorModalOpen] = useState(false);
  const [generating, setGenerating] = useState(false);

  const priorYear = project.year - 1;
  const priorYearTopics = useMemo(
    () => project.priorYearTopics || [],
    [project.priorYearTopics],
  );

  const activeTopics = useMemo(
    () => project.topics.filter(t => t.enabled),
    [project.topics],
  );

  const hasAnyComparison = useMemo(
    () => activeTopics.some(t => Boolean(t.comparison)),
    [activeTopics],
  );

  const filteredTopics = useMemo(
    () =>
      activeTopics.filter(topic => {
        const matchPillar =
          pillarFilter === 'ALL' || topic.pillar === pillarFilter;
        const currentType: TopicComparisonChangeType =
          topic.comparison?.changeType || 'keep';
        const matchChange =
          changeFilter === 'ALL' || currentType === changeFilter;
        return matchPillar && matchChange;
      }),
    [activeTopics, pillarFilter, changeFilter],
  );

  const groupedPillars = useMemo(() => {
    const visiblePillars =
      pillarFilter === 'ALL' ? PILLAR_ORDER : [pillarFilter];
    return visiblePillars
      .map(pillar => ({
        pillar,
        items: filteredTopics.filter(item => item.pillar === pillar),
      }))
      .filter(group => group.items.length > 0);
  }, [filteredTopics, pillarFilter]);

  const removedTopics = useMemo(
    () => getRemovedPriorYearTopics(priorYearTopics, project.topics),
    [priorYearTopics, project.topics],
  );

  const priorSelectOptions = useMemo(
    () =>
      priorYearTopics.map(item => ({
        value: item.id,
        label: `${formatCircledOrder(item.orderNum)} ${item.name}`,
      })),
    [priorYearTopics],
  );

  const updateTopicComparison = (
    topicId: string,
    updater: (prev: TopicComparisonInfo) => TopicComparisonInfo,
  ) => {
    onChange({
      ...project,
      topics: project.topics.map(item => {
        if (item.id !== topicId) return item;
        const prev: TopicComparisonInfo = item.comparison || {
          changeType: 'keep',
          linkedPriorTopicIds: [],
          benchmarkBasis: [],
        };
        return {
          ...item,
          comparison: updater(prev),
        };
      }),
    });
  };

  const updateTopicDefinition = (topicId: string, definition: string) => {
    onChange({
      ...project,
      topics: project.topics.map(item =>
        item.id === topicId ? { ...item, definition } : item,
      ),
    });
  };

  const handleAiGenerateComparison = () => {
    if (activeTopics.length === 0) {
      Toast('warn', I18N.esg.phase1GenerateSurveyNeedTopicsTip);
      return;
    }
    const runGenerate = () => {
      setGenerating(true);
      setTimeout(() => {
        const result = generateTopicComparisonForProject(project);
        onChange({
          ...project,
          topics: result.topics,
          priorYearTopics: result.priorYearTopics,
          removedTopicReasons: result.removedTopicReasons,
        });
        setGenerating(false);
        Toast('success', I18N.esg.phase1CompAiGeneratedTip);
      }, 300);
    };

    if (hasAnyComparison) {
      modal.confirm({
        icon: null,
        title: I18N.esg.phase1CompAiConfirmTitle,
        content: I18N.esg.phase1CompAiConfirmDesc,
        onOk: runGenerate,
      });
      return;
    }
    runGenerate();
  };

  const handleSavePriorTopics = (nextPrior: PriorYearTopicItem[]) => {
    onChange({
      ...project,
      priorYearTopics: nextPrior,
    });
    setPriorModalOpen(false);
    Toast('success', I18N.esg.phase1CompPriorSavedTip);
  };

  const handleRestoreRemovedTopic = (priorItem: PriorYearTopicItem) => {
    const nextOrder = project.topics.length + 1;
    const restored: Phase1TopicItem = {
      id: `mat-restored-${Date.now()}`,
      code: `MAT-${priorItem.pillar}-R${String(nextOrder).padStart(2, '0')}`,
      orderNum: nextOrder,
      name: priorItem.name,
      nameEn: priorItem.name,
      pillar: priorItem.pillar,
      enabled: true,
      isStatutoryBase: false,
      sourceTags: ['prior_report'],
      impactBoundary: ['own'],
      definition: '',
      definitionEn: '',
      iroSummary: '',
      financialScore: 3.5,
      impactScore: 3.5,
      initialFinancialScore: 3.5,
      initialImpactScore: 3.5,
      comparison: {
        changeType: 'keep',
        linkedPriorTopicIds: [priorItem.id],
        benchmarkBasis: [
          I18N.template(I18N.esg.phase1CompRestoredBasisText, {
            val1: String(priorYear),
            val2: priorItem.name,
          }),
        ],
      },
    };
    const nextRemovedReasons = { ...(project.removedTopicReasons || {}) };
    delete nextRemovedReasons[priorItem.id];
    onChange({
      ...project,
      topics: sortTopicsByEsgRule([...project.topics, restored]),
      removedTopicReasons: nextRemovedReasons,
    });
    Toast('success', I18N.esg.phase1CompRestoredTip);
  };

  const getPillarTitle = (pillar: TopicPillar) => {
    if (pillar === 'E') return I18N.esg.phase1CompGroupE;
    if (pillar === 'S') return I18N.esg.phase1CompGroupS;
    return I18N.esg.phase1CompGroupG;
  };

  const columns: ColumnsType<Phase1TopicItem> = [
    {
      title: I18N.esg.topicName,
      dataIndex: 'name',
      width: '16%',
      render: (name: string) => <div className={styles.topicName}>{name}</div>,
    },
    {
      title: I18N.esg.phase1CompColDefinition,
      dataIndex: 'definition',
      width: '30%',
      render: (definition: string, record) =>
        readOnly ? (
          <div className={styles.changeSummaryText}>{definition || '-'}</div>
        ) : (
          <Input.TextArea
            variant='borderless'
            autoSize={{ minRows: 2, maxRows: 5 }}
            className={styles.editableInput}
            value={definition}
            placeholder={I18N.esg.phase1CompDefinitionPlaceholder}
            onChange={e => updateTopicDefinition(record.id, e.target.value)}
          />
        ),
    },
    {
      title: I18N.template(I18N.esg.phase1CompColChange, {
        val1: String(priorYear),
      }),
      key: 'comparison',
      width: '28%',
      render: (_, record) => {
        const comp = record.comparison;
        const changeType: TopicComparisonChangeType =
          comp?.changeType || 'keep';
        const linkedIds = comp?.linkedPriorTopicIds || [];
        const linkedSummary = formatLinkedPriorSummary(
          changeType,
          linkedIds,
          priorYearTopics,
          record.name,
        );
        const showLinkedPicker =
          changeType === 'merge' || changeType === 'rename_optimize';

        if (readOnly) {
          return (
            <div className={styles.changeCell}>
              <div className={styles.changeTopRow}>
                <Tag
                  color={getChangeTypeTagColor(changeType)}
                  className={styles.changeTag}
                >
                  {getChangeTypeLabel(changeType)}
                </Tag>
              </div>
              {linkedSummary && (
                <div className={styles.linkedSummary}>{linkedSummary}</div>
              )}
              {comp?.changeSummary && (
                <div className={styles.changeSummaryText}>
                  {comp.changeSummary}
                </div>
              )}
            </div>
          );
        }

        return (
          <div className={styles.changeCell}>
            <div className={styles.changeTopRow}>
              <Select
                size='small'
                variant='borderless'
                className={styles.changeSelect}
                value={changeType}
                popupMatchSelectWidth={false}
                labelRender={({ value }) => {
                  const ct = (value as TopicComparisonChangeType) || 'keep';
                  return (
                    <Tag
                      color={getChangeTypeTagColor(ct)}
                      className={styles.changeTag}
                    >
                      {getChangeTypeLabel(ct)}
                    </Tag>
                  );
                }}
                options={[
                  { value: 'keep', label: I18N.esg.phase1CompChangeKeep },
                  { value: 'merge', label: I18N.esg.phase1CompChangeMerge },
                  {
                    value: 'rename_optimize',
                    label: I18N.esg.phase1CompChangeRename,
                  },
                  { value: 'add', label: I18N.esg.phase1CompChangeAdd },
                ]}
                onChange={nextType =>
                  updateTopicComparison(record.id, prev => ({
                    ...prev,
                    changeType: nextType,
                    linkedPriorTopicIds:
                      nextType === 'add' ? [] : prev.linkedPriorTopicIds,
                  }))
                }
              />
            </div>
            {showLinkedPicker && priorSelectOptions.length > 0 && (
              <Select
                mode='multiple'
                size='small'
                allowClear
                className={styles.linkedSelect}
                placeholder={I18N.esg.phase1CompLinkPriorPlaceholder}
                value={linkedIds}
                options={priorSelectOptions}
                onChange={vals =>
                  updateTopicComparison(record.id, prev => ({
                    ...prev,
                    linkedPriorTopicIds: vals,
                  }))
                }
              />
            )}
            {linkedSummary && (
              <div className={styles.linkedSummary}>{linkedSummary}</div>
            )}
            {(changeType !== 'keep' || Boolean(comp?.changeSummary)) && (
              <Input.TextArea
                variant='borderless'
                autoSize={{ minRows: 1, maxRows: 4 }}
                className={styles.editableInput}
                placeholder={I18N.esg.phase1CompChangeSummaryPlaceholder}
                value={comp?.changeSummary || ''}
                onChange={e =>
                  updateTopicComparison(record.id, prev => ({
                    ...prev,
                    changeSummary: e.target.value,
                  }))
                }
              />
            )}
          </div>
        );
      },
    },
    {
      title: I18N.esg.phase1CompColBasis,
      key: 'benchmarkBasis',
      width: '26%',
      render: (_, record) => {
        const lines = record.comparison?.benchmarkBasis || [];
        if (readOnly) {
          return (
            <div className={styles.basisList}>
              {lines.length > 0 ? (
                lines.map(line => (
                  <div key={`${record.id}-${line}`} className={styles.basisLine}>
                    {line}
                  </div>
                ))
              ) : (
                <div className={styles.basisLine}>-</div>
              )}
            </div>
          );
        }
        return (
          <Input.TextArea
            variant='borderless'
            autoSize={{ minRows: 2, maxRows: 5 }}
            className={styles.editableInput}
            placeholder={I18N.esg.phase1CompBasisPlaceholder}
            value={lines.join('\n')}
            onChange={e => {
              const nextLines = e.target.value.split('\n');
              updateTopicComparison(record.id, prev => ({
                ...prev,
                benchmarkBasis: nextLines,
              }));
            }}
          />
        );
      },
    },
  ];

  const removedColumns: ColumnsType<PriorYearTopicItem> = [
    {
      title: I18N.esg.phase1CompPriorOrderCol,
      dataIndex: 'orderNum',
      width: 72,
      render: (num: number) => (
        <span className={styles.orderLabel}>{formatCircledOrder(num)}</span>
      ),
    },
    {
      title: I18N.esg.phase1PillarLabel,
      dataIndex: 'pillar',
      width: 88,
      render: (pillar: TopicPillar) => (
        <span
          className={styles.groupBadge}
          style={{ background: PILLAR_COLOR[pillar] }}
        >
          {pillar}
        </span>
      ),
    },
    {
      title: I18N.esg.topicName,
      dataIndex: 'name',
      width: 220,
      render: (name: string) => <span className={styles.topicName}>{name}</span>,
    },
    {
      title: I18N.esg.phase1CompRemovedReasonCol,
      key: 'reason',
      render: (_, record) => (
        <Input
          variant='borderless'
          className={styles.editableInput}
          readOnly={readOnly}
          placeholder={I18N.esg.phase1CompRemovedReasonPlaceholder}
          value={project.removedTopicReasons?.[record.id] || ''}
          onChange={e =>
            onChange({
              ...project,
              removedTopicReasons: {
                ...(project.removedTopicReasons || {}),
                [record.id]: e.target.value,
              },
            })
          }
        />
      ),
    },
    ...(!readOnly
      ? ([
          {
            title: I18N.carbonFootprint.operation,
            key: 'action',
            width: 140,
            render: (_, record) => (
              <Button
                type='link'
                size='small'
                icon={<RollbackOutlined />}
                onClick={() => handleRestoreRemovedTopic(record)}
              >
                {I18N.esg.phase1CompRestoreBtn}
              </Button>
            ),
          },
        ] as ColumnsType<PriorYearTopicItem>)
      : []),
  ];

  if (activeTopics.length === 0) {
    return (
      <div className={styles.emptyWrap}>
        <Empty
          image={Empty.PRESENTED_IMAGE_SIMPLE}
          description={I18N.esg.phase1CompEmptyTopicsTip}
        />
      </div>
    );
  }

  return (
    <div className={styles.wrapper}>
      <div className={styles.toolbar}>
        <Space wrap>
          <Select
            value={pillarFilter}
            style={{ width: 120 }}
            options={[
              { value: 'ALL', label: I18N.esg.phase1FilterAllPillars },
              { value: 'E', label: I18N.esg.environment },
              { value: 'S', label: I18N.esg.society },
              { value: 'G', label: I18N.esg.governance },
            ]}
            onChange={setPillarFilter}
          />
          <Select
            value={changeFilter}
            style={{ width: 156 }}
            options={[
              { value: 'ALL', label: I18N.esg.phase1CompFilterAllChanges },
              { value: 'keep', label: I18N.esg.phase1CompChangeKeep },
              { value: 'merge', label: I18N.esg.phase1CompChangeMerge },
              {
                value: 'rename_optimize',
                label: I18N.esg.phase1CompChangeRename,
              },
              { value: 'add', label: I18N.esg.phase1CompChangeAdd },
            ]}
            onChange={setChangeFilter}
          />
        </Space>
        <Space wrap>
          {!readOnly && (
            <>
              <Button
                icon={<HistoryOutlined />}
                onClick={() => setPriorModalOpen(true)}
              >
                {I18N.template(I18N.esg.phase1CompPriorBaselineBtn, {
                  val1: String(priorYear),
                  val2: String(priorYearTopics.length),
                })}
              </Button>
              <Button
                type='primary'
                icon={<ThunderboltOutlined />}
                loading={generating}
                onClick={handleAiGenerateComparison}
              >
                {I18N.esg.phase1CompAiGenerateBtn}
              </Button>
            </>
          )}
          <Button
            icon={<DownloadOutlined />}
            onClick={() => exportTopicComparisonExcel(project)}
          >
            {I18N.esg.phase1ExportExcelBtn}
          </Button>
        </Space>
      </div>

      {groupedPillars.length === 0 ? (
        <div className={styles.emptyWrap}>
          <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />
        </div>
      ) : (
        groupedPillars.map(group => (
          <div key={group.pillar} className={styles.groupSection}>
            <div className={styles.groupHeader}>
              <span
                className={styles.groupBadge}
                style={{ background: PILLAR_COLOR[group.pillar] }}
              >
                {group.pillar}
              </span>
              <span className={styles.groupTitle}>
                {getPillarTitle(group.pillar)}
              </span>
              <span className={styles.groupCount}>({group.items.length})</span>
            </div>
            <Table
              rowKey='id'
              size='middle'
              bordered
              columns={columns}
              dataSource={group.items}
              pagination={false}
              scroll={{ x: 960 }}
            />
          </div>
        ))
      )}

      {removedTopics.length > 0 && (
        <Collapse
          className={styles.removedSection}
          items={[
            {
              key: 'removed',
              label: (
                <span className={styles.removedTitle}>
                  {I18N.template(I18N.esg.phase1CompRemovedSectionTitle, {
                    val1: String(priorYear),
                    val2: String(removedTopics.length),
                  })}
                </span>
              ),
              children: (
                <Table
                  rowKey='id'
                  size='small'
                  columns={removedColumns}
                  dataSource={removedTopics}
                  pagination={false}
                />
              ),
            },
          ]}
        />
      )}

      <PriorYearTopicsModal
        open={priorModalOpen}
        project={project}
        onCancel={() => setPriorModalOpen(false)}
        onSave={handleSavePriorTopics}
      />
    </div>
  );
};

export default TopicComparisonTable;
