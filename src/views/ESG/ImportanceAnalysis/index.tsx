import { PlusOutlined, SearchOutlined } from '@ant-design/icons';
import I18N from '@src/lang/I18N';
import { App, Button, Input, Select, Table, TableColumnsType, Tag } from 'antd';
import { debounce } from 'lodash-es';
import { FC, useMemo, useState } from 'react';
import { useHistory, useLocation } from 'react-router-dom';

import { checkPermissions } from '@/components/Permission/utils';
import { RouteMaps } from '@/router/route-paths';
import { getYear } from '@/utils';

import AddAnalysisModal from './AddAnalysisModal';
import AnalysisStatusTag from './AnalysisStatusTag';
import {
  IMPORTANCE_ANALYSIS_STATUS,
  IMPORTANCE_ANALYSIS_STATUS_LABEL,
} from './constant';
import styles from './index.module.less';
import {
  deleteLocalPhase1Project,
  getLocalPhase1Projects,
} from './phase1/mockService';
import { ListingMarketType, Phase1AnalysisProject } from './phase1/types';
import { resolveEsgRoute } from '../routeUtils';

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
  status: number;
  submitCount: number | string;
  listingMarket: ListingMarketType;
  evaluationMode: Phase1AnalysisProject['evaluationMode'];
  rawProject: Phase1AnalysisProject;
}

const resolveProjectListStatus = (project: Phase1AnalysisProject): number => {
  if (project.evaluationMode === 'questionnaire') {
    return project.survey?.published
      ? IMPORTANCE_ANALYSIS_STATUS.PUBLISHED
      : IMPORTANCE_ANALYSIS_STATUS.UN_PUBLISHED;
  }
  return project.status === 'approved'
    ? IMPORTANCE_ANALYSIS_STATUS.PUBLISHED
    : IMPORTANCE_ANALYSIS_STATUS.UN_PUBLISHED;
};

const ImportanceAnalysis: FC = () => {
  const { modal } = App.useApp();

  const [searchParams, setSearchParams] = useState<{
    pageNum: number;
    pageSize: number;
    name?: string;
    status?: number;
    year?: number;
  }>({ pageNum: 1, pageSize: 10 });

  const [phase1Projects, setPhase1Projects] = useState<Phase1AnalysisProject[]>(
    () => getLocalPhase1Projects(),
  );

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [editingProject, setEditingProject] =
    useState<Phase1AnalysisProject | null>(null);

  const history = useHistory();
  const location = useLocation();

  const onNameInputChange = useMemo(
    () =>
      debounce((name: string) => {
        setSearchParams({ ...searchParams, name, pageNum: 1 });
      }, 300),
    [searchParams],
  );

  const addPermission = !!checkPermissions(true, 'esg:survey:add');

  const rows = useMemo<ListRowItem[]>(() => {
    const kw = (searchParams.name || '').trim().toLowerCase();
    return phase1Projects
      .filter(p => {
        const matchKw =
          !kw ||
          p.name.toLowerCase().includes(kw) ||
          p.companyName.toLowerCase().includes(kw);
        const matchYear = !searchParams.year || p.year === searchParams.year;
        const mappedStatus = resolveProjectListStatus(p);
        const matchStatus =
          searchParams.status === undefined ||
          searchParams.status === mappedStatus;
        return matchKw && matchYear && matchStatus;
      })
      .map(p => ({
        id: p.id,
        name: p.name,
        year: p.year,
        status: resolveProjectListStatus(p),
        submitCount:
          p.evaluationMode === 'non_questionnaire'
            ? '-'
            : p.survey?.responses.length || 0,
        listingMarket: p.listingMarket,
        evaluationMode: p.evaluationMode,
        rawProject: p,
      }));
  }, [phase1Projects, searchParams]);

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
      dataIndex: 'evaluationMode',
      title: I18N.esg.phase1EvalModeLabel,
      width: 140,
      render: (_, record) =>
        record.evaluationMode === 'non_questionnaire' ? (
          <Tag color='cyan'>{I18N.esg.phase1ModeNonSurvey}</Tag>
        ) : (
          <Tag>{I18N.esg.phase1ModeSurvey}</Tag>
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
      width: 160,
      ellipsis: true,
    },
    {
      dataIndex: 'status',
      title: I18N.carbonFootprint.state,
      width: 160,
      ellipsis: true,
      render: (status: number) => <AnalysisStatusTag status={status} />,
    },
    {
      dataIndex: 'submitCount',
      title: I18N.questionnaire.questionnaireCollectionVolume,
      width: 160,
    },
    {
      dataIndex: '__operator__',
      title: I18N.carbonFootprint.operation,
      width: 300,
      fixed: 'right',
      render: (_, record) => {
        const { id } = record;
        const canViewResult =
          record.evaluationMode === 'non_questionnaire' ||
          record.status === IMPORTANCE_ANALYSIS_STATUS.PUBLISHED;
        return (
          <div className={styles.operateColumn}>
            <Button
              type='link'
              onClick={() =>
                history.push(
                  resolveEsgRoute(
                    RouteMaps.ESGImportanceAnalysisWorkbench.replace(
                      ':id',
                      String(id),
                    ),
                    location.pathname,
                  ),
                )
              }
            >
              {I18N.carbonFootprint3.details}
            </Button>
            {canViewResult && (
              <Button
                type='link'
                onClick={() =>
                  history.push(
                    resolveEsgRoute(
                      `${RouteMaps.ESGImportanceAnalysisWorkbench.replace(
                        ':id',
                        String(id),
                      )}?step=matrix`,
                      location.pathname,
                    ),
                  )
                }
              >
                {I18N.esg.phase1ViewResultBtn}
              </Button>
            )}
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
                    setPhase1Projects(getLocalPhase1Projects());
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

  return (
    <div className={styles.importanceAnalysis}>
      <AddAnalysisModal
        open={addModalOpen}
        editingProject={editingProject}
        onCancel={() => {
          setAddModalOpen(false);
          setEditingProject(null);
        }}
        onSaved={() => {
          setPhase1Projects(getLocalPhase1Projects());
        }}
      />
      <div className={styles.title}>{I18N.esg.importantIssues}</div>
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
          <Select
            className={styles.searchSelect}
            placeholder={I18N.carbonFootprint.state}
            allowClear
            options={[
              IMPORTANCE_ANALYSIS_STATUS.UN_PUBLISHED,
              IMPORTANCE_ANALYSIS_STATUS.PUBLISHED,
            ].map(status => ({
              value: status,
              label: IMPORTANCE_ANALYSIS_STATUS_LABEL[status],
            }))}
            onChange={status =>
              setSearchParams({ ...searchParams, status, pageNum: 1 })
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
    </div>
  );
};

export default ImportanceAnalysis;
