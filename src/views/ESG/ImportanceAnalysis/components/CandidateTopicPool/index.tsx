import {
  DeleteOutlined,
  PlusOutlined,
  ThunderboltOutlined,
} from '@ant-design/icons';
import I18N from '@src/lang/I18N';
import {
  App,
  Button,
  Checkbox,
  Empty,
  Form,
  Input,
  Modal,
  Segmented,
  Select,
  Space,
  Table,
  Tabs,
  Tag,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { FC, useMemo, useState } from 'react';

import { Toast } from '@/utils';

import styles from './index.module.less';
import { TopicComparisonTable } from './components/TopicComparisonTable';
import { buildCandidateTopicsByMarket } from '../../phase1/mockService';
import { generateTopicComparisonForProject } from '../../phase1/topicComparison';
import { LISTING_RULES } from '../../phase1/rules';
import {
  CatalogTopicTemplate,
  getCatalogTopicsForMarket,
  getSasbSectorOptions,
  sortSourceTags,
} from '../../phase1/topicCatalog';
import { sortTopicsByEsgRule } from '../../phase1/surveyRecalc';
import {
  Phase1AnalysisProject,
  Phase1TopicItem,
  TopicPillar,
  TopicSourceTag,
} from '../../phase1/types';

interface CandidateTopicPoolProps {
  project: Phase1AnalysisProject;
  readOnly?: boolean;
  onChange: (next: Phase1AnalysisProject) => void;
}

const PILLAR_COLOR: Record<TopicPillar, string> = {
  E: '#3ab86e',
  S: '#d4a62a',
  G: '#4b86d4',
};

const getDisplaySourceBadges = (
  tags: TopicSourceTag[],
  isStatutoryBase?: boolean,
): Array<{ key: string; label: string; color?: string }> => {
  const sorted = sortSourceTags(tags);
  const seen = new Set<string>();
  const result: Array<{ key: string; label: string; color?: string }> = [];

  if (isStatutoryBase) {
    seen.add('compliance');
    result.push({
      key: 'statutory',
      label: I18N.esg.phase1StatutoryBadge,
      color: 'green',
    });
  }

  sorted.forEach(tag => {
    let bucketKey = '';
    let label = '';
    let color: string | undefined;
    if (tag === 'prior_report') {
      bucketKey = 'prior_report';
      label = I18N.esg.phase1SourcePriorReport;
      color = 'geekblue';
    } else if (tag === 'exchange_mandatory') {
      bucketKey = 'compliance';
      label = I18N.esg.phase1SourceCompliance;
      color = 'green';
    } else if (tag === 'sasb') {
      bucketKey = 'standard_rating';
      label = I18N.esg.phase1SourceStandardRating;
      color = 'cyan';
    } else if (tag === 'peer_high_freq') {
      bucketKey = 'peer';
      label = I18N.esg.phase1SourcePeerBench;
      color = 'purple';
    } else if (tag === 'interview_pain') {
      bucketKey = 'standard_rating';
      label = I18N.esg.phase1SourceStandardRating;
      color = 'cyan';
    } else {
      bucketKey = 'custom';
      label = I18N.esg.phase1SourceCustom;
    }
    if (!seen.has(bucketKey)) {
      seen.add(bucketKey);
      result.push({ key: bucketKey, label, color });
    }
  });
  return result.slice(0, 3);
};

const renumberTopics = (topics: Phase1TopicItem[]): Phase1TopicItem[] =>
  topics.map((item, idx) => ({ ...item, orderNum: idx + 1 }));

export const CandidateTopicPool: FC<CandidateTopicPoolProps> = ({
  project,
  readOnly = false,
  onChange,
}) => {
  const { modal } = App.useApp();
  const [activeSubTab, setActiveSubTab] = useState<'list' | 'comparison'>(
    'list',
  );
  const [pillarFilter, setPillarFilter] = useState<TopicPillar | 'ALL'>('ALL');
  const [keyword, setKeyword] = useState('');
  const [aggregating, setAggregating] = useState(false);
  const [selectedRowKeys, setSelectedRowKeys] = useState<string[]>([]);

  const [addOpen, setAddOpen] = useState(false);
  const [addTab, setAddTab] = useState<'catalog' | 'custom'>('catalog');
  const [catalogCategory, setCatalogCategory] = useState<
    'all' | 'listing_mandatory' | 'industry'
  >('all');
  const [catalogSector, setCatalogSector] = useState<string>('ALL');
  const [catalogKeyword, setCatalogKeyword] = useState('');
  const [selectedCatalogCodes, setSelectedCatalogCodes] = useState<string[]>(
    [],
  );

  const [form] = Form.useForm<{
    name: string;
    pillar: TopicPillar;
    definition: string;
  }>();

  const ruleSpec = LISTING_RULES[project.listingMarket];

  const activeTopics = useMemo(
    () => project.topics.filter(t => t.enabled),
    [project.topics],
  );

  const filteredTopics = useMemo(() => {
    const kw = keyword.trim().toLowerCase();
    return activeTopics.filter(t => {
      const matchPillar = pillarFilter === 'ALL' || t.pillar === pillarFilter;
      const matchKw =
        !kw ||
        t.name.toLowerCase().includes(kw) ||
        t.definition.toLowerCase().includes(kw);
      return matchPillar && matchKw;
    });
  }, [activeTopics, pillarFilter, keyword]);

  const existingKeys = useMemo(() => {
    const codes = new Set<string>();
    const names = new Set<string>();
    activeTopics.forEach(t => {
      codes.add(t.code);
      names.add(t.name.trim());
    });
    return { codes, names };
  }, [activeTopics]);

  const availableCatalog = useMemo(() => {
    const marketCatalog = getCatalogTopicsForMarket(project.listingMarket);
    const kw = catalogKeyword.trim().toLowerCase();
    return marketCatalog.filter(item => {
      const matchCat =
        catalogCategory === 'all' || item.category === catalogCategory;
      const matchSector =
        catalogCategory !== 'industry' ||
        catalogSector === 'ALL' ||
        item.sasbSector === catalogSector;
      const matchKw =
        !kw ||
        item.name.toLowerCase().includes(kw) ||
        item.definition.toLowerCase().includes(kw);
      return matchCat && matchSector && matchKw;
    });
  }, [project.listingMarket, catalogCategory, catalogSector, catalogKeyword]);

  const isCatalogAlreadyAdded = (tpl: CatalogTopicTemplate) =>
    existingKeys.codes.has(tpl.code) || existingKeys.names.has(tpl.name.trim());

  const handleRemoveTopic = (topic: Phase1TopicItem) => {
    const applyRemove = () => {
      const nextTopics = renumberTopics(
        project.topics.filter(item => item.id !== topic.id),
      );
      setSelectedRowKeys(prev => prev.filter(id => id !== topic.id));
      onChange({ ...project, topics: nextTopics });
    };

    if (topic.isStatutoryBase && ruleSpec.requiresArticle7Explanation) {
      modal.confirm({
        icon: null,
        title: I18N.esg.phase1StatutoryDisableTitle,
        content: I18N.esg.phase1StatutoryDisableDesc,
        onOk: applyRemove,
      });
      return;
    }
    applyRemove();
  };

  const handleBatchDelete = () => {
    if (selectedRowKeys.length === 0) return;
    const selectedSet = new Set(selectedRowKeys);
    const hasStatutory =
      ruleSpec.requiresArticle7Explanation &&
      project.topics.some(
        item => selectedSet.has(item.id) && item.isStatutoryBase,
      );
    const applyBatchRemove = () => {
      const nextTopics = renumberTopics(
        project.topics.filter(item => !selectedSet.has(item.id)),
      );
      setSelectedRowKeys([]);
      onChange({ ...project, topics: nextTopics });
    };
    modal.confirm({
      icon: null,
      title: I18N.template(I18N.esg.phase1BatchRemoveConfirmTitle, {
        val1: String(selectedRowKeys.length),
      }),
      content: hasStatutory ? I18N.esg.phase1StatutoryDisableDesc : undefined,
      onOk: applyBatchRemove,
    });
  };

  const handleAiRegenerate = () => {
    const runRegenerate = () => {
      setAggregating(true);
      setTimeout(() => {
        const hasPrior = Boolean(
          project.referenceDocs?.some(d => d.docType === 'prior_esg') ||
            project.topics.some(t => Boolean(t.prevYear)),
        );
        setSelectedRowKeys([]);
        const generatedTopics = renumberTopics(
          buildCandidateTopicsByMarket(
            project.listingMarket,
            hasPrior ? 'history_matrix' : 'fresh_multi_source',
            project.industrySector || 'resource_mfg',
            hasPrior,
          ),
        );
        const compResult = generateTopicComparisonForProject({
          ...project,
          topics: generatedTopics,
        });
        onChange({
          ...project,
          topics: compResult.topics,
          priorYearTopics: compResult.priorYearTopics,
          removedTopicReasons: compResult.removedTopicReasons,
        });
        setAggregating(false);
        Toast(
          'success',
          hasPrior
            ? I18N.esg.phase1TopicPoolInitPriorTip
            : I18N.esg.phase1TopicPoolInitStandardTip,
        );
      }, 350);
    };

    if (activeTopics.length > 0) {
      modal.confirm({
        icon: null,
        title: I18N.esg.phase1AiRegenerateConfirmTitle,
        content: I18N.esg.phase1AiRegenerateConfirmDesc,
        onOk: runRegenerate,
      });
      return;
    }
    runRegenerate();
  };

  const openAddModal = () => {
    setAddTab('catalog');
    setCatalogCategory('all');
    setCatalogSector('ALL');
    setCatalogKeyword('');
    setSelectedCatalogCodes([]);
    form.resetFields();
    setAddOpen(true);
  };

  const handleConfirmAdd = async () => {
    if (addTab === 'catalog') {
      if (selectedCatalogCodes.length === 0) {
        Toast('warn', I18N.esg.phase1SelectAtLeastOneCatalogTopic);
        return;
      }
      const catalogList = getCatalogTopicsForMarket(project.listingMarket);
      const picked = catalogList.filter(
        item =>
          selectedCatalogCodes.includes(item.code) &&
          !isCatalogAlreadyAdded(item),
      );
      if (picked.length === 0) {
        setAddOpen(false);
        return;
      }
      const addedItems: Phase1TopicItem[] = picked.map((tpl, idx) => ({
        id: `mat-cat-${Date.now()}-${idx}`,
        code: tpl.code,
        orderNum: project.topics.length + idx + 1,
        name: tpl.name,
        nameEn: tpl.nameEn,
        pillar: tpl.pillar,
        enabled: true,
        isStatutoryBase: tpl.isStatutoryBase,
        sourceTags: tpl.sourceTags,
        impactBoundary: tpl.impactBoundary,
        definition: tpl.definition,
        definitionEn: tpl.definitionEn,
        iroSummary: tpl.iroSummary,
        financialScore: 3.6,
        impactScore: 3.6,
        initialFinancialScore: 3.6,
        initialImpactScore: 3.6,
      }));
      onChange({
        ...project,
        topics: sortTopicsByEsgRule([...project.topics, ...addedItems]),
      });
      setAddOpen(false);
      Toast(
        'success',
        I18N.template(I18N.esg.phase1CatalogAddedTip, {
          val1: String(addedItems.length),
        }),
      );
      return;
    }

    const values = await form.validateFields();
    const nextOrder = project.topics.length + 1;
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
      financialScore: 3.5,
      impactScore: 3.5,
      initialFinancialScore: 3.5,
      initialImpactScore: 3.5,
    };
    onChange({
      ...project,
      topics: sortTopicsByEsgRule([...project.topics, newTopic]),
    });
    setAddOpen(false);
    form.resetFields();
    Toast('success', I18N.esg.phase1CustomTopicAddedTip);
  };

  const columns: ColumnsType<Phase1TopicItem> = [
    {
      title: I18N.esg.topicName,
      dataIndex: 'name',
      width: 220,
      render: (_, record) => (
        <div className={styles.nameCell}>
          <span
            className={styles.pillarDot}
            style={{ background: PILLAR_COLOR[record.pillar] }}
          >
            {record.pillar}
          </span>
          <Input
            variant='borderless'
            className={styles.nameInput}
            value={record.name}
            readOnly={readOnly}
            onChange={e =>
              onChange({
                ...project,
                topics: project.topics.map(item =>
                  item.id === record.id
                    ? { ...item, name: e.target.value }
                    : item,
                ),
              })
            }
          />
        </div>
      ),
    },
    {
      title: I18N.esg.phase1ColSource,
      dataIndex: 'sourceTags',
      width: 220,
      render: (tags: TopicSourceTag[], record) => {
        const badges = getDisplaySourceBadges(tags, record.isStatutoryBase);
        return (
          <div className={styles.sourceCell}>
            {badges.map(badge => (
              <Tag
                key={badge.key}
                color={badge.color}
                className={styles.sourceTag}
              >
                {badge.label}
              </Tag>
            ))}
          </div>
        );
      },
    },
    {
      title: I18N.esg.phase1ColDefinition,
      dataIndex: 'definition',
      width: 420,
      render: (_, record) => (
        <Input.TextArea
          variant='borderless'
          autoSize={{ minRows: 1, maxRows: 3 }}
          className={styles.defInput}
          value={record.definition}
          readOnly={readOnly}
          onChange={e =>
            onChange({
              ...project,
              topics: project.topics.map(item =>
                item.id === record.id
                  ? { ...item, definition: e.target.value }
                  : item,
              ),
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
            width: 84,
            fixed: 'right',
            render: (_, record) => (
              <Button
                type='link'
                danger
                className={styles.removeBtn}
                onClick={() => handleRemoveTopic(record)}
              >
                {I18N.esg.phase1RemoveTopicBtn}
              </Button>
            ),
          },
        ] as ColumnsType<Phase1TopicItem>)
      : []),
  ];

  const renderTopicList = () => (
    <div className={styles.listContent}>
      {activeTopics.length === 0 ? (
        <div className={styles.emptyInit}>
          <Empty
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            description={I18N.esg.phase1TopicsEmptyTitle}
          >
            {!readOnly && (
              <Space size={12}>
                <Button
                  type='primary'
                  icon={<ThunderboltOutlined />}
                  loading={aggregating}
                  onClick={handleAiRegenerate}
                >
                  {I18N.esg.phase1AiAggregateBtn}
                </Button>
                <Button icon={<PlusOutlined />} onClick={openAddModal}>
                  {I18N.esg.phase1AddCustomTopicBtn}
                </Button>
              </Space>
            )}
          </Empty>
        </div>
      ) : (
        <>
          <div className={styles.toolbar}>
            <Space>
              <Input.Search
                allowClear
                placeholder={I18N.esg.phase1SearchTopicPlaceholder}
                value={keyword}
                onChange={e => setKeyword(e.target.value)}
                style={{ width: 220 }}
              />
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
            </Space>
            {!readOnly && (
              <Space>
                {selectedRowKeys.length > 0 && (
                  <Button
                    danger
                    icon={<DeleteOutlined />}
                    onClick={handleBatchDelete}
                  >
                    {I18N.template(I18N.esg.phase1BatchDeleteBtn, {
                      val1: String(selectedRowKeys.length),
                    })}
                  </Button>
                )}
                <Button
                  icon={<ThunderboltOutlined />}
                  loading={aggregating}
                  onClick={handleAiRegenerate}
                >
                  {I18N.esg.phase1AiAggregateBtn}
                </Button>
                <Button icon={<PlusOutlined />} onClick={openAddModal}>
                  {I18N.esg.phase1AddCustomTopicBtn}
                </Button>
              </Space>
            )}
          </div>

          <Table
            rowKey='id'
            size='middle'
            scroll={{ x: 960 }}
            rowSelection={
              !readOnly
                ? {
                    selectedRowKeys,
                    onChange: keys => setSelectedRowKeys(keys.map(String)),
                  }
                : undefined
            }
            columns={columns}
            dataSource={filteredTopics}
            pagination={false}
          />
        </>
      )}
    </div>
  );

  return (
    <div className={styles.poolWrapper}>
      <Tabs
        className={styles.subTabs}
        activeKey={activeSubTab}
        onChange={key => setActiveSubTab(key as 'list' | 'comparison')}
        items={[
          {
            key: 'list',
            label: I18N.template(I18N.esg.phase1TopicSubTabList, {
              val1: String(activeTopics.length),
            }),
            children: renderTopicList(),
          },
          {
            key: 'comparison',
            label: I18N.esg.phase1TopicSubTabComparison,
            children: (
              <TopicComparisonTable
                project={project}
                readOnly={readOnly}
                onChange={onChange}
              />
            ),
          },
        ]}
      />

      <Modal
        open={addOpen}
        width={680}
        title={I18N.esg.phase1AddCustomTopicBtn}
        onCancel={() => setAddOpen(false)}
        onOk={handleConfirmAdd}
      >
        <Tabs
          activeKey={addTab}
          onChange={key => setAddTab(key as 'catalog' | 'custom')}
          items={[
            {
              key: 'catalog',
              label: I18N.esg.phase1AddTabCatalog,
              children: (
                <div className={styles.catalogWrap}>
                  <div className={styles.catalogFilterRow}>
                    <Segmented
                      size='small'
                      value={catalogCategory}
                      options={[
                        {
                          value: 'all',
                          label: I18N.esg.phase1CatalogAll,
                        },
                        {
                          value: 'listing_mandatory',
                          label: I18N.esg.phase1CatalogListing,
                        },
                        {
                          value: 'industry',
                          label: I18N.esg.phase1CatalogIndustry,
                        },
                      ]}
                      onChange={val => {
                        setCatalogCategory(
                          val as 'all' | 'listing_mandatory' | 'industry',
                        );
                        setCatalogSector('ALL');
                      }}
                    />
                    {catalogCategory === 'industry' && (
                      <Select
                        size='small'
                        value={catalogSector}
                        style={{ width: 170 }}
                        options={[
                          {
                            value: 'ALL',
                            label: I18N.esg.phase1AllSasbSectors,
                          },
                          ...getSasbSectorOptions().map(s => ({
                            value: s.id,
                            label: s.label,
                          })),
                        ]}
                        onChange={setCatalogSector}
                      />
                    )}
                    <Input.Search
                      allowClear
                      size='small'
                      placeholder={I18N.esg.phase1SearchTopicPlaceholder}
                      value={catalogKeyword}
                      style={{ width: 200 }}
                      onChange={e => setCatalogKeyword(e.target.value)}
                    />
                  </div>
                  <div className={styles.catalogList}>
                    {availableCatalog.length === 0 ? (
                      <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />
                    ) : (
                      availableCatalog.map(tpl => {
                        const alreadyAdded = isCatalogAlreadyAdded(tpl);
                        const checked =
                          alreadyAdded ||
                          selectedCatalogCodes.includes(tpl.code);
                        return (
                          <div
                            key={tpl.code}
                            className={styles.catalogItem}
                            onClick={() => {
                              if (alreadyAdded) return;
                              setSelectedCatalogCodes(prev =>
                                prev.includes(tpl.code)
                                  ? prev.filter(c => c !== tpl.code)
                                  : [...prev, tpl.code],
                              );
                            }}
                          >
                            <Checkbox
                              checked={checked}
                              disabled={alreadyAdded}
                            />
                            <div className={styles.catalogItemBody}>
                              <div className={styles.catalogItemTop}>
                                <span
                                  className={styles.pillarDot}
                                  style={{
                                    background: PILLAR_COLOR[tpl.pillar],
                                  }}
                                >
                                  {tpl.pillar}
                                </span>
                                <span className={styles.catalogName}>
                                  {tpl.name}
                                </span>
                                <Tag
                                  color={
                                    tpl.category === 'listing_mandatory'
                                      ? 'green'
                                      : 'blue'
                                  }
                                >
                                  {tpl.category === 'listing_mandatory'
                                    ? I18N.esg.phase1CatalogListing
                                    : I18N.esg.phase1CatalogIndustry}
                                </Tag>
                                {alreadyAdded && (
                                  <Tag>{I18N.esg.phase1AlreadyAddedTag}</Tag>
                                )}
                              </div>
                              <div className={styles.catalogDef}>
                                {tpl.definition}
                              </div>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              ),
            },
            {
              key: 'custom',
              label: I18N.esg.phase1AddTabCustom,
              children: (
                <Form
                  form={form}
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
              ),
            },
          ]}
        />
      </Modal>
    </div>
  );
};

export default CandidateTopicPool;
