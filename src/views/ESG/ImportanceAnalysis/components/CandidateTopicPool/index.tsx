import { PlusOutlined, ThunderboltOutlined } from '@ant-design/icons';
import I18N from '@src/lang/I18N';
import {
  App,
  Button,
  Form,
  Input,
  Modal,
  Select,
  Space,
  Switch,
  Table,
  Tag,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { FC, useMemo, useState } from 'react';

import { Toast } from '@/utils';

import styles from './index.module.less';
import { buildCandidateTopicsByMarket } from '../../phase1/mockService';
import { LISTING_RULES } from '../../phase1/rules';
import {
  Phase1AnalysisProject,
  Phase1TopicItem,
  TopicPillar,
  TopicSourceTag,
} from '../../phase1/types';

interface CandidateTopicPoolProps {
  project: Phase1AnalysisProject;
  onChange: (next: Phase1AnalysisProject) => void;
}

const PILLAR_COLOR: Record<TopicPillar, string> = {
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

export const CandidateTopicPool: FC<CandidateTopicPoolProps> = ({
  project,
  onChange,
}) => {
  const { modal } = App.useApp();
  const [pillarFilter, setPillarFilter] = useState<TopicPillar | 'ALL'>('ALL');
  const [keyword, setKeyword] = useState('');
  const [aggregating, setAggregating] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [form] = Form.useForm<{
    name: string;
    pillar: TopicPillar;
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
        t.definition.toLowerCase().includes(kw);
      return matchPillar && matchKw;
    });
  }, [project.topics, pillarFilter, keyword]);

  const handleToggleEnabled = (topic: Phase1TopicItem, enabled: boolean) => {
    const apply = () => {
      onChange({
        ...project,
        topics: project.topics.map(item =>
          item.id === topic.id ? { ...item, enabled } : item,
        ),
      });
    };
    if (
      !enabled &&
      topic.isStatutoryBase &&
      ruleSpec.requiresArticle7Explanation
    ) {
      modal.confirm({
        icon: null,
        title: I18N.esg.phase1StatutoryDisableTitle,
        content: I18N.esg.phase1StatutoryDisableDesc,
        onOk: apply,
      });
      return;
    }
    apply();
  };

  const handleAiRegenerate = () => {
    setAggregating(true);
    setTimeout(() => {
      onChange({
        ...project,
        topics: buildCandidateTopicsByMarket(
          project.listingMarket,
          project.nonSurveyStrategy,
        ),
      });
      setAggregating(false);
      Toast('success', I18N.esg.phase1FourSourceDoneTip);
    }, 350);
  };

  const handleAddTopic = async () => {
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
      topics: [...project.topics, newTopic],
    });
    setAddOpen(false);
    form.resetFields();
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
          {record.isStatutoryBase && (
            <Tag color='green' className={styles.baseTag}>
              {I18N.esg.phase1StatutoryBadge}
            </Tag>
          )}
        </div>
      ),
    },
    {
      title: I18N.esg.phase1ColSource,
      dataIndex: 'sourceTags',
      width: 170,
      render: (tags: TopicSourceTag[]) => (
        <div className={styles.tagWrap}>
          {tags.slice(0, 2).map(tag => (
            <Tag key={tag}>{getSourceLabel(tag)}</Tag>
          ))}
        </div>
      ),
    },
    {
      title: I18N.esg.phase1ColDefinition,
      dataIndex: 'definition',
      render: (_, record) => (
        <Input.TextArea
          variant='borderless'
          autoSize={{ minRows: 1, maxRows: 3 }}
          className={styles.defInput}
          value={record.definition}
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
  ];

  return (
    <div className={styles.poolWrapper}>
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
        <Space>
          <Button
            icon={<ThunderboltOutlined />}
            loading={aggregating}
            onClick={handleAiRegenerate}
          >
            {I18N.esg.phase1AiAggregateBtn}
          </Button>
          <Button icon={<PlusOutlined />} onClick={() => setAddOpen(true)}>
            {I18N.esg.phase1AddCustomTopicBtn}
          </Button>
        </Space>
      </div>

      <Table
        rowKey='id'
        size='middle'
        columns={columns}
        dataSource={filteredTopics}
        pagination={false}
      />

      <Modal
        open={addOpen}
        title={I18N.esg.phase1AddCustomTopicBtn}
        onCancel={() => setAddOpen(false)}
        onOk={handleAddTopic}
      >
        <Form form={form} layout='vertical' initialValues={{ pillar: 'E' }}>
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
