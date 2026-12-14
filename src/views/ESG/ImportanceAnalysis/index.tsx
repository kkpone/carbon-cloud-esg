import { PlusOutlined, SearchOutlined } from '@ant-design/icons';
import I18N, { LocaleType } from '@src/lang/I18N';
import { App, Button, Input, Select, Table, TableColumnsType, Tag } from 'antd';
import { debounce } from 'lodash-es';
import { FC, useContext, useEffect, useMemo, useState } from 'react';
import { useHistory, useLocation } from 'react-router-dom';

import { LocaleContext } from '@/components/LocaleProvider';
import { checkPermissions } from '@/components/Permission/utils';
import { RouteMaps } from '@/router/route-paths';
import { getYear, Toast } from '@/utils';

import AddAnalysisModal from './AddAnalysisModal';
import AnalysisStatusTag from './AnalysisStatusTag';
import LinkModal from './LinkModal';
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
import {
  getImportanceAnalysisList,
  publishImportanceAnalysis,
} from './service';
import { resolveEsgRoute } from '../routeUtils';

const getListingMarketLabel = (market?: ListingMarketType) => {
  if (market === 'hkex') return I18N.esg.phase1MarketHkex;
  if (market === 'a_plus_h') return I18N.esg.phase1MarketAPlusH;
  if (market === 'us_stock') return I18N.esg.phase1MarketUs;
  if (market === 'eu_market') return I18N.esg.phase1MarketEu;
  if (market === 'non_listed') return I18N.esg.phase1MarketNonListed;
  return I18N.esg.phase1MarketAShare;
};

const ImportanceAnalysis: FC = () => {
  const { modal } = App.useApp();
  const [loading, setLoading] = useState(false);

  const [searchParams, setSearchParams] = useState<{
    pageNum: number;
    pageSize: number;
    name?: string;
    status?: number;
    year?: number;
  }>({ pageNum: 1, pageSize: 10 });

  const [tableData, setTableData] = useState<Record<string, any>[]>([]);
  const [phase1Projects, setPhase1Projects] = useState<Phase1AnalysisProject[]>(
    () => getLocalPhase1Projects(),
  );

  const [total, setTotal] = useState(0);

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [editingProject, setEditingProject] =
    useState<Phase1AnalysisProject | null>(null);

  const [linkModalProps, setLinkModalProps] = useState<{
    open: boolean;
    id?: number;
  }>({
    open: false,
  });

  const { locale } = useContext(LocaleContext);

  const isZh = locale === LocaleType.zhCN;

  const history = useHistory();
  const location = useLocation();

  const getTableData = async params => {
    try {
      setLoading(true);
      const { data } = await getImportanceAnalysisList(params);
      setTableData(data.rows);
      setTotal(data.total);
    } catch {
      setTableData([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  };

  const onNameInputChange = useMemo(
    () =>
      debounce((name: string) => {
        setSearchParams({ ...searchParams, name, pageNum: 1 });
      }, 300),
    [searchParams],
  );

  const onPublish = async id => {
    modal.confirm({
      icon: null,
      title: I18N.esg.confirmTheReleaseOfThis,
      content: I18N.esg.modifyAfterPublishing,
      onOk: async () => {
        await publishImportanceAnalysis(id);
        Toast('success', I18N.cbam.publishedSuccessfully);
        setSearchParams({ ...searchParams });
      },
    });
  };

  const editPermission = !!checkPermissions(true, 'esg:survey:edit');
  const addPermission = !!checkPermissions(true, 'esg:survey:add');

  const mergedRows = useMemo(() => {
    const kw = (searchParams.name || '').trim().toLowerCase();
    const localRows = phase1Projects
      .filter(p => {
        const matchKw =
          !kw ||
          p.name.toLowerCase().includes(kw) ||
          p.companyName.toLowerCase().includes(kw);
        const matchYear = !searchParams.year || p.year === searchParams.year;
        const mappedStatus =
          p.status === 'approved'
            ? IMPORTANCE_ANALYSIS_STATUS.CLOSED
            : p.status === 'in_progress'
            ? IMPORTANCE_ANALYSIS_STATUS.PUBLISHED
            : IMPORTANCE_ANALYSIS_STATUS.UN_PUBLISHED;
        const matchStatus =
          searchParams.status === undefined ||
          searchParams.status === mappedStatus;
        return matchKw && matchYear && matchStatus;
      })
      .map(p => ({
        id: p.id,
        name: p.name,
        nameEn: p.name,
        year: p.year,
        status:
          p.status === 'approved'
            ? IMPORTANCE_ANALYSIS_STATUS.CLOSED
            : p.status === 'in_progress'
            ? IMPORTANCE_ANALYSIS_STATUS.PUBLISHED
            : IMPORTANCE_ANALYSIS_STATUS.UN_PUBLISHED,
        submitCount: p.evaluationMode === 'non_questionnaire' ? '-' : 0,
        isPhase1Local: true,
        listingMarket: p.listingMarket,
        evaluationMode: p.evaluationMode,
        approvedVersion: p.approvedVersion,
        rawProject: p,
      }));
    return [...localRows, ...tableData];
  }, [phase1Projects, tableData, searchParams]);

  const columns: TableColumnsType<Record<string, any>> = [
    {
      dataIndex: 'name',
      title: I18N.esg.analysisName,
      width: 360,
      ellipsis: true,
      fixed: 'left',
      render: (_, record) => record[isZh ? 'name' : 'nameEn'] || '-',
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
        const { status, id } = record;
        if (record.isPhase1Local) {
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
        }
        return (
          <div className={styles.operateColumn}>
            {[
              IMPORTANCE_ANALYSIS_STATUS.PUBLISHED,
              IMPORTANCE_ANALYSIS_STATUS.CLOSED,
            ].includes(status) && (
              <Button
                type='link'
                onClick={() =>
                  history.push(
                    RouteMaps.ESGImportanceAnalysisResult.replace(
                      ':id',
                      `${id}`,
                    ),
                  )
                }
              >
                {I18N.carbonFootprint3.details}
              </Button>
            )}

            {status === IMPORTANCE_ANALYSIS_STATUS.UN_PUBLISHED &&
              editPermission && (
                <Button type='link' onClick={() => onPublish(id)}>
                  {I18N.cbam.release}
                </Button>
              )}
            {[
              IMPORTANCE_ANALYSIS_STATUS.UN_PUBLISHED,
              IMPORTANCE_ANALYSIS_STATUS.PUBLISHED,
            ].includes(status) &&
              editPermission && (
                <Button
                  type='link'
                  onClick={() => {
                    if (status === IMPORTANCE_ANALYSIS_STATUS.UN_PUBLISHED) {
                      history.push(
                        `${RouteMaps.ESGImportanceAnalysisInfo.replace(
                          ':id',
                          '',
                        )}${id}`,
                      );
                      return;
                    }
                    modal.confirm({
                      icon: null,
                      title: I18N.esg.confirmToModifyThis,
                      content: I18N.esg.pleaseMakeModifications,
                      onOk: () => {
                        history.push(
                          `${RouteMaps.ESGImportanceAnalysisInfo.replace(
                            ':id',
                            '',
                          )}${id}`,
                        );
                      },
                    });
                  }}
                >
                  {I18N.esg.modifyQuestionnaire}
                </Button>
              )}

            {status === IMPORTANCE_ANALYSIS_STATUS.PUBLISHED && (
              <Button
                type='link'
                onClick={() => setLinkModalProps({ open: true, id })}
              >
                {I18N.questionnaire.questionnaireLink}
              </Button>
            )}
          </div>
        );
      },
    },
  ];

  useEffect(() => {
    getTableData(searchParams);
  }, [searchParams]);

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
      <LinkModal
        open={linkModalProps.open}
        id={linkModalProps.id}
        onCancel={() => setLinkModalProps({ open: false })}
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
            options={Object.values(IMPORTANCE_ANALYSIS_STATUS)
              .filter(
                status =>
                  status !== IMPORTANCE_ANALYSIS_STATUS.PUBLISHED_OR_CLOSED,
              )
              .map(status => ({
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
        loading={loading}
        columns={columns}
        dataSource={mergedRows}
        scroll={{ x: 1200 }}
        pagination={{
          current: searchParams.pageNum,
          pageSize: searchParams.pageSize,
          total: total + phase1Projects.length,
          onChange: (page, pageSize) => {
            setSearchParams({ ...searchParams, pageNum: page, pageSize });
          },
        }}
      />
    </div>
  );
};

export default ImportanceAnalysis;
