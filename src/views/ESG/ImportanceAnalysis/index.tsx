import { EditOutlined, PlusOutlined, SearchOutlined } from '@ant-design/icons';
import I18N from '@src/lang/I18N';
import {
  App,
  Button,
  Empty,
  Input,
  Select,
  Space,
  Table,
  TableColumnsType,
  Tabs,
  Tag,
} from 'antd';
import { debounce } from 'lodash-es';
import { FC, useMemo, useState } from 'react';
import { useHistory, useLocation } from 'react-router-dom';

import { checkPermissions } from '@/components/Permission/utils';
import { RouteMaps } from '@/router/route-paths';
import { getYear, Toast } from '@/utils';

import AddAnalysisModal from './AddAnalysisModal';
import { CandidateTopicPool } from './components/CandidateTopicPool';
import { MatrixResultStep } from './components/MatrixResultStep';
import { SurveyConfigStep } from './components/SurveyConfigStep';
import styles from './index.module.less';
import {
  deleteLocalPhase1Project,
  getLocalPhase1Projects,
  saveLocalPhase1Project,
} from './phase1/mockService';
import { ListingMarketType, Phase1AnalysisProject } from './phase1/types';
import { resolveEsgRoute } from '../routeUtils';

type TopModuleTab = 'list' | 'topics' | 'survey' | 'matrix';

const getListingMarketLabel = (market?: ListingMarketType) => {
  if (market === 'hkex') return I18N.esg.phase1MarketHkex;
  if (market === 'a_plus_h') return I18N.esg.phase1MarketAPlusH;
  if (market === 'us_stock') return I18N.esg.phase1MarketUs;
  if (market === 'eu_market') return I18N.esg.phase1MarketEu;
  if (market === 'non_listed') return I18N.esg.phase1MarketNonListed;
  return I18N.esg.phase1MarketAShare;
};

interface ListRowItem {
  id: string;
  name: string;
  year: number;
  submitCount: number;
  listingMarket: ListingMarketType;
  surveyPublished: boolean;
  rawProject: Phase1AnalysisProject;
}

const ImportanceAnalysis: FC = () => {
  const { modal } = App.useApp();
  const history = useHistory();
  const location = useLocation();

  const [searchParams, setSearchParams] = useState<{
    pageNum: number;
    pageSize: number;
    name?: string;
    year?: number;
  }>({ pageNum: 1, pageSize: 10 });

  const [phase1Projects, setPhase1Projects] = useState<Phase1AnalysisProject[]>(
    () => getLocalPhase1Projects(),
  );
  const [activeTab, setActiveTab] = useState<TopModuleTab>(() => {
    const tabParam = new URLSearchParams(location.search).get('tab');
    if (
      tabParam === 'topics' ||
      tabParam === 'survey' ||
      tabParam === 'matrix'
    ) {
      return tabParam;
    }
    return 'list';
  });
  const [selectedProjectId, setSelectedProjectId] = useState<string>(() => {
    const projParam = new URLSearchParams(location.search).get('projectId');
    const initialList = getLocalPhase1Projects();
    if (projParam && initialList.some(p => p.id === projParam)) {
      return projParam;
    }
    return initialList[0]?.id || '';
  });

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [editingProject, setEditingProject] =
    useState<Phase1AnalysisProject | null>(null);

  const onNameInputChange = useMemo(
    () =>
      debounce((name: string) => {
        setSearchParams({ ...searchParams, name, pageNum: 1 });
      }, 300),
    [searchParams],
  );

  const addPermission = !!checkPermissions(true, 'esg:survey:add');

  const activeProject = useMemo(
    () =>
      phase1Projects.find(p => p.id === selectedProjectId) ||
      phase1Projects[0] ||
      null,
    [phase1Projects, selectedProjectId],
  );

  const isActiveSurveyLocked = Boolean(activeProject?.survey?.published);

  const persistActiveProject = (next: Phase1AnalysisProject) => {
    saveLocalPhase1Project(next);
    setPhase1Projects(getLocalPhase1Projects());
  };

  const handleUnlockPublishedSurvey = () => {
    if (!activeProject || !activeProject.survey) return;
    const responseCount = activeProject.survey.responses.length;
    modal.confirm({
      icon: null,
      title: I18N.esg.confirmToModifyThis,
      content: I18N.template(I18N.esg.phase1ModifyPublishedConfirmDesc, {
        val1: String(responseCount),
      }),
      onOk: () => {
        persistActiveProject({
          ...activeProject,
          status: 'draft',
          survey: {
            ...activeProject.survey!,
            published: false,
            publishedAt: undefined,
            responses: [],
          },
        });
        Toast('success', I18N.esg.phase1SurveyUnlockedTip);
      },
    });
  };

  const rows = useMemo<ListRowItem[]>(() => {
    const kw = (searchParams.name || '').trim().toLowerCase();
    return phase1Projects
      .filter(p => {
        const matchKw =
          !kw ||
          p.name.toLowerCase().includes(kw) ||
          p.companyName.toLowerCase().includes(kw);
        const matchYear = !searchParams.year || p.year === searchParams.year;
        return matchKw && matchYear;
      })
      .map(p => ({
        id: p.id,
        name: p.name,
        year: p.year,
        submitCount: p.survey?.responses.length || 0,
        listingMarket: p.listingMarket,
        surveyPublished: Boolean(p.survey?.published),
        rawProject: p,
      }));
  }, [phase1Projects, searchParams]);

  const openProjectInTab = (projectId: string, tab: TopModuleTab) => {
    setSelectedProjectId(projectId);
    setActiveTab(tab);
  };

  const columns: TableColumnsType<ListRowItem> = [
    {
      dataIndex: 'name',
      title: I18N.esg.analysisName,
      width: 360,
      ellipsis: true,
      fixed: 'left',
      render: (_, record) => (
        <span
          className={styles.nameLink}
          onClick={() => {
            setEditingProject(record.rawProject);
            setAddModalOpen(true);
          }}
        >
          {record.name || '-'}
        </span>
      ),
    },
    {
      dataIndex: 'listingMarket',
      title: I18N.esg.phase1ListingMarketLabel,
      width: 230,
      ellipsis: true,
      render: (_, record) => getListingMarketLabel(record.listingMarket),
    },
    {
      dataIndex: 'year',
      title: I18N.questionnaire.collectYear,
      width: 120,
      ellipsis: true,
    },
    {
      dataIndex: 'surveyPublished',
      title: I18N.esg.phase1ColSurveyStatus,
      width: 120,
      render: (_, record) =>
        record.surveyPublished ? (
          <Tag color='green'>{I18N.supplyChainCarbonManagement.published}</Tag>
        ) : (
          <Tag>{I18N.esg.phase1SurveyNotPublished}</Tag>
        ),
    },
    {
      dataIndex: 'submitCount',
      title: I18N.questionnaire.questionnaireCollectionVolume,
      width: 140,
      render: (val: number, record) => (record.surveyPublished ? val : '-'),
    },
    {
      dataIndex: '__operator__',
      title: I18N.carbonFootprint.operation,
      width: 300,
      fixed: 'right',
      render: (_, record) => {
        const { id } = record;
        return (
          <div className={styles.operateColumn}>
            <Button
              type='link'
              onClick={() => openProjectInTab(String(id), 'topics')}
            >
              {I18N.carbonFootprint3.details}
            </Button>
            <Button
              type='link'
              onClick={() => openProjectInTab(String(id), 'matrix')}
            >
              {I18N.esg.phase1ViewResultBtn}
            </Button>
            <Button
              type='link'
              onClick={() => {
                setEditingProject(record.rawProject);
                setAddModalOpen(true);
              }}
            >
              {I18N.carbonFootprint.edit}
            </Button>
            <Button
              type='link'
              danger
              onClick={() => {
                modal.confirm({
                  icon: null,
                  title: I18N.esg.preResearchDeleteConfirm,
                  onOk: () => {
                    deleteLocalPhase1Project(String(id));
                    const nextList = getLocalPhase1Projects();
                    setPhase1Projects(nextList);
                    if (selectedProjectId === String(id)) {
                      setSelectedProjectId(nextList[0]?.id || '');
                    }
                  },
                });
              }}
            >
              {I18N.carbonFootprint.delete}
            </Button>
          </div>
        );
      },
    },
  ];

  const renderProjectContextBar = () => {
    if (!activeProject) return null;
    return (
      <div className={styles.projectBar}>
        <Space wrap size={12}>
          <span className={styles.projectBarLabel}>
            {I18N.esg.phase1SelectProjectLabel}
          </span>
          <Select
            style={{ width: 320 }}
            value={activeProject.id}
            options={phase1Projects.map(p => ({
              value: p.id,
              label: `${p.name}（${p.year}）`,
            }))}
            onChange={setSelectedProjectId}
          />
          <Tag color='geekblue'>
            {getListingMarketLabel(activeProject.listingMarket)}
          </Tag>
        </Space>
        {isActiveSurveyLocked && (
          <Space size={8}>
            <Tag color='green'>
              {I18N.supplyChainCarbonManagement.published}
            </Tag>
            <Button
              size='small'
              icon={<EditOutlined />}
              onClick={handleUnlockPublishedSurvey}
            >
              {I18N.esg.modifyQuestionnaire}
            </Button>
          </Space>
        )}
      </div>
    );
  };

  const renderTabContent = () => {
    if (activeTab === 'list') {
      return (
        <>
          <div className={styles.searchContent}>
            <div className={styles.searchContentLeft}>
              <Input
                className={styles.searchInput}
                suffix={<SearchOutlined className={styles.searchIcon} />}
                placeholder={I18N.esg.analysisName}
                onChange={e => onNameInputChange(e.target.value)}
              />
              <Select
                className={styles.searchSelect}
                placeholder={I18N.carbonFootprint.year}
                allowClear
                options={getYear().map(year => ({
                  value: year,
                  label: year.toString(),
                }))}
                onChange={year =>
                  setSearchParams({ ...searchParams, year, pageNum: 1 })
                }
              />
            </div>
            {addPermission && (
              <Button
                type='primary'
                icon={<PlusOutlined />}
                onClick={() => {
                  setEditingProject(null);
                  setAddModalOpen(true);
                }}
              >
                {I18N.esg.newAnalysis}
              </Button>
            )}
          </div>
          <Table
            rowKey='id'
            columns={columns}
            dataSource={rows}
            scroll={{ x: 1200 }}
            pagination={{
              current: searchParams.pageNum,
              pageSize: searchParams.pageSize,
              total: rows.length,
              onChange: (page, pageSize) => {
                setSearchParams({ ...searchParams, pageNum: page, pageSize });
              },
            }}
          />
        </>
      );
    }

    if (!activeProject) {
      return (
        <div className={styles.emptyWrap}>
          <Empty description={I18N.esg.phase1ProjectNotFound} />
          {addPermission && (
            <Button
              type='primary'
              icon={<PlusOutlined />}
              onClick={() => {
                setEditingProject(null);
                setAddModalOpen(true);
              }}
            >
              {I18N.esg.newAnalysis}
            </Button>
          )}
        </div>
      );
    }

    return (
      <div className={styles.moduleWrap}>
        {renderProjectContextBar()}
        {activeTab === 'topics' && (
          <CandidateTopicPool
            project={activeProject}
            readOnly={isActiveSurveyLocked}
            onChange={persistActiveProject}
          />
        )}
        {activeTab === 'survey' && (
          <SurveyConfigStep
            project={activeProject}
            readOnly={isActiveSurveyLocked}
            onChange={persistActiveProject}
          />
        )}
        {activeTab === 'matrix' && (
          <MatrixResultStep
            project={activeProject}
            onChange={persistActiveProject}
          />
        )}
      </div>
    );
  };

  return (
    <div className={styles.importanceAnalysis}>
      <AddAnalysisModal
        open={addModalOpen}
        editingProject={editingProject}
        onCancel={() => {
          setAddModalOpen(false);
          setEditingProject(null);
        }}
        onSaved={createdId => {
          const nextList = getLocalPhase1Projects();
          setPhase1Projects(nextList);
          if (createdId) {
            setSelectedProjectId(createdId);
            setActiveTab('topics');
          }
        }}
      />
      <div className={styles.headerRow}>
        <div className={styles.title}>{I18N.esg.importantIssues}</div>
        {activeTab !== 'list' && addPermission && (
          <Button
            type='primary'
            icon={<PlusOutlined />}
            onClick={() => {
              setEditingProject(null);
              setAddModalOpen(true);
            }}
          >
            {I18N.esg.newAnalysis}
          </Button>
        )}
      </div>
      <Tabs
        activeKey={activeTab}
        className={styles.topTabs}
        onChange={key => {
          const nextTab = key as TopModuleTab;
          setActiveTab(nextTab);
          const base = RouteMaps.ESGImportanceAnalysis;
          const query = nextTab === 'list' ? '' : `?tab=${nextTab}`;
          history.replace(
            resolveEsgRoute(`${base}${query}`, location.pathname),
          );
        }}
        items={[
          { key: 'list', label: I18N.esg.phase1TopTabAnalysisList },
          { key: 'topics', label: I18N.esg.phase1TabTopicMgmt },
          { key: 'survey', label: I18N.esg.phase1TabSurveyMgmt },
          { key: 'matrix', label: I18N.esg.phase1TabMatrixMgmt },
        ]}
      />
      {renderTabContent()}
    </div>
  );
};

export default ImportanceAnalysis;
