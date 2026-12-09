import {
  PlusOutlined,
  ReloadOutlined,
  ThunderboltOutlined,
} from '@ant-design/icons';
import I18N from '@src/lang/I18N';
import {
  App,
  Button,
  Checkbox,
  Form,
  Input,
  Modal,
  Select,
  Space,
  Switch,
  Table,
  Tag,
  Tooltip,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { FC, useMemo, useState } from 'react';

import { Toast } from '@/utils';

import styles from './index.module.less';
import { buildCandidateTopicsByMarket } from '../../phase1/mockService';
import { LISTING_RULES } from '../../phase1/rules';
import {
  ImpactBoundaryType,
  Phase1AnalysisProject,
  Phase1TopicItem,
  TopicPillar,
  TopicSourceTag,
} from '../../phase1/types';

interface CandidateTopicPoolProps {
  project: Phase1AnalysisProject;
  onChange: (next: Phase1AnalysisProject) => void;
  onNextStep: () => void;
}

const SOURCE_COLOR_MAP: Record<TopicSourceTag, string> = {
  exchange_mandatory: 'green',
  sasb: 'blue',
  peer_high_freq: 'cyan',
  interview_pain: 'orange',
  custom: 'default',
};

const PILLAR_COLOR_MAP: Record<TopicPillar, string> = {
  E: '#3ab86e',
  S: '#d4a62a',
  G: '#4b86d4',
};

const getSourceLabel = (source: TopicSourceTag): string => {
  const map: Record<TopicSourceTag, string> = {
    exchange_mandatory: I18N.esg.phase1SourceExchange,
    sasb: I18N.esg.phase1SourceSasb,
    peer_high_freq: I18N.esg.phase1SourcePeer,
    interview_pain: I18N.esg.phase1SourceInterview,
    custom: I18N.esg.phase1SourceCustom,
  };
  return map[source];
};

const getBoundaryLabel = (boundary: ImpactBoundaryType): string => {
  const map: Record<ImpactBoundaryType, string> = {
    own: I18N.esg.phase1BoundaryOwn,
    upstream: I18N.esg.phase1BoundaryUpstream,
    downstream: I18N.esg.phase1BoundaryDownstream,
  };
  return map[boundary];
};

export const CandidateTopicPool: FC<CandidateTopicPoolProps> = ({
  project,
  onChange,
  onNextStep,
}) => {
  const { modal } = App.useApp();
  const [pillarFilter, setPillarFilter] = useState<TopicPillar | 'ALL'>('ALL');
  const [keyword, setKeyword] = useState('');
  const [aggregating, setAggregating] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [form] = Form.useForm<{
    name: string;
    pillar: TopicPillar;
    impactBoundary: ImpactBoundaryType[];
    definition: string;
  }>();

  const ruleSpec = LISTING_RULES[project.listingMarket];

  const filteredTopics = useMemo(() => {
    const kw = keyword.trim().toLowerCase();
    return project.topics.filter(t => {
      const matchPillar = pillarFilter === 'ALL' || t.pillar === pillarFilter;
      const matchKw =
        !kw ||
        t.name.toLowerCase().includes(kw) ||
        t.code.toLowerCase().includes(kw) ||
        t.definition.toLowerCase().includes(kw);
      return matchPillar && matchKw;
    });
  }, [project.topics, pillarFilter, keyword]);

  const handleToggleEnabled = (
    topic: Phase1TopicItem,
    nextEnabled: boolean,
  ) => {
    const applyToggle = () => {
      const nextTopics = project.topics.map(item =>
        item.id === topic.id ? { ...item, enabled: nextEnabled } : item,
      );
      onChange({ ...project, topics: nextTopics });
    };

    if (
      !nextEnabled &&
      topic.isStatutoryBase &&
      ruleSpec.requiresArticle7Explanation
    ) {
      modal.confirm({
        title: I18N.esg.phase1StatutoryDisableTitle,
        content: I18N.esg.phase1StatutoryDisableDesc,
        onOk: applyToggle,
      });
      return;
    }
    applyToggle();
  };

  const handleUpdateDefinition = (topicId: string, definition: string) => {
    const nextTopics = project.topics.map(item =>
      item.id === topicId ? { ...item, definition } : item,
    );
    onChange({ ...project, topics: nextTopics });
  };

  const handleRegenerateDefinition = (topic: Phase1TopicItem) => {
    const boundaryText = topic.impactBoundary.map(getBoundaryLabel).join('及');
    const generated = I18N.template(I18N.esg.phase1ThreePartDefTemplate, {
      val1: project.companyName,
      val2: boundaryText || I18N.esg.phase1BoundaryOwn,
      val3: topic.name,
    });
    handleUpdateDefinition(topic.id, generated);
    Toast('success', I18N.esg.phase1DefRegeneratedTip);
  };

  const handleAiFourSourceAggregate = () => {
    setAggregating(true);
    setTimeout(() => {
      const generated = buildCandidateTopicsByMarket(
        project.listingMarket,
        project.nonSurveyStrategy,
      );
      onChange({ ...project, topics: generated });
      setAggregating(false);
      Toast('success', I18N.esg.phase1FourSourceDoneTip);
    }, 450);
  };

  const handleAddCustomTopic = async () => {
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
      impactBoundary: values.impactBoundary,
      definition: values.definition.trim(),
      definitionEn: values.definition.trim(),
      iroSummary: I18N.esg.phase1CustomIroDefault,
      financialScore: 3.5,
      impactScore: 3.5,
      initialFinancialScore: 3.5,
      initialImpactScore: 3.5,
    };
    onChange({
      ...project,
      topics: [...project.topics, newTopic],
    });
    setAddOpen(false);
    form.resetFields();
    Toast('success', I18N.esg.phase1CustomTopicAddedTip);
  };

  const columns: ColumnsType<Phase1TopicItem> = [
    {
      title: I18N.esg.phase1ColEnable,
      dataIndex: 'enabled',
      width: 72,
      render: (_, record) => (
        <Switch
          size='small'
          checked={record.enabled}
          onChange={checked => handleToggleEnabled(record, checked)}
        />
      ),
    },
    {
      title: I18N.esg.topicName,
      dataIndex: 'name',
      width: 240,
      render: (_, record) => (
        <div className={styles.topicNameWrap}>
          <div className={styles.topicTitleRow}>
            <span
              className={styles.pillarDot}
              style={{ background: PILLAR_COLOR_MAP[record.pillar] }}
            >
              {record.pillar}
            </span>
            <span className={styles.topicNameText}>{record.name}</span>
          </div>
          <div className={styles.topicMetaRow}>
            <span className={styles.codeText}>{record.code}</span>
            {record.isStatutoryBase && (
              <Tag color='green' className={styles.statutoryTag}>
                {I18N.esg.phase1StatutoryBadge}
              </Tag>
            )}
          </div>
        </div>
      ),
    },
    {
      title: I18N.esg.phase1ColSource,
      dataIndex: 'sourceTags',
      width: 200,
      render: (tags: TopicSourceTag[]) => (
        <div className={styles.tagWrap}>
          {tags.map(tag => (
            <Tag key={tag} color={SOURCE_COLOR_MAP[tag]}>
              {getSourceLabel(tag)}
            </Tag>
          ))}
        </div>
      ),
    },
    {
      title: I18N.esg.phase1ColBoundary,
      dataIndex: 'impactBoundary',
      width: 150,
      render: (boundaries: ImpactBoundaryType[]) => (
        <div className={styles.tagWrap}>
          {boundaries.map(b => (
            <Tag key={b}>{getBoundaryLabel(b)}</Tag>
          ))}
        </div>
      ),
    },
    {
      title: I18N.esg.phase1ColDefinition,
      dataIndex: 'definition',
      render: (_, record) => (
        <div className={styles.defCell}>
          <Input.TextArea
            autoSize={{ minRows: 2, maxRows: 4 }}
            value={record.definition}
            onChange={e => handleUpdateDefinition(record.id, e.target.value)}
          />
          <Tooltip title={I18N.esg.phase1RegenDefTooltip}>
            <Button
              size='small'
              type='link'
              icon={<ReloadOutlined />}
              onClick={() => handleRegenerateDefinition(record)}
            >
              {I18N.esg.phase1RegenDefBtn}
            </Button>
          </Tooltip>
        </div>
      ),
    },
  ];

  return (
    <div className={styles.poolWrapper}>
      <div className={styles.toolbar}>
        <Space wrap>
          <Input.Search
            allowClear
            placeholder={I18N.esg.phase1SearchTopicPlaceholder}
            value={keyword}
            onChange={e => setKeyword(e.target.value)}
            style={{ width: 240 }}
          />
          <Select
            value={pillarFilter}
            style={{ width: 140 }}
            options={[
              { value: 'ALL', label: I18N.esg.phase1FilterAllPillars },
              { value: 'E', label: I18N.esg.environment },
              { value: 'S', label: I18N.esg.society },
              { value: 'G', label: I18N.esg.governance },
            ]}
            onChange={setPillarFilter}
          />
        </Space>
        <Space wrap>
          <Button
            icon={<ThunderboltOutlined />}
            loading={aggregating}
            onClick={handleAiFourSourceAggregate}
          >
            {I18N.esg.phase1AiAggregateBtn}
          </Button>
          <Button icon={<PlusOutlined />} onClick={() => setAddOpen(true)}>
            {I18N.esg.phase1AddCustomTopicBtn}
          </Button>
          <Button type='primary' onClick={onNextStep}>
            {project.evaluationMode === 'non_questionnaire'
              ? I18N.esg.phase1EnterNonSurveyBtn
              : I18N.esg.phase1EnterMatrixBtn}
          </Button>
        </Space>
      </div>

      <Table
        rowKey='id'
        size='middle'
        columns={columns}
        dataSource={filteredTopics}
        pagination={false}
        scroll={{ x: 960 }}
      />

      <Modal
        open={addOpen}
        title={I18N.esg.phase1AddCustomTopicBtn}
        onCancel={() => setAddOpen(false)}
        onOk={handleAddCustomTopic}
      >
        <Form
          form={form}
          layout='vertical'
          initialValues={{ pillar: 'E', impactBoundary: ['own'] }}
        >
          <Form.Item
            name='name'
            label={I18N.esg.topicName}
            rules={[
              { required: true, message: I18N.esg.phase1TopicNameRequired },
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
            name='impactBoundary'
            label={I18N.esg.phase1ColBoundary}
            rules={[{ required: true }]}
          >
            <Checkbox.Group
              options={[
                { value: 'own', label: I18N.esg.phase1BoundaryOwn },
                { value: 'upstream', label: I18N.esg.phase1BoundaryUpstream },
                {
                  value: 'downstream',
                  label: I18N.esg.phase1BoundaryDownstream,
                },
              ]}
            />
          </Form.Item>
          <Form.Item
            name='definition'
            label={I18N.esg.phase1ColDefinition}
            rules={[
              { required: true, message: I18N.esg.phase1DefinitionRequired },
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
};

export default CandidateTopicPool;
