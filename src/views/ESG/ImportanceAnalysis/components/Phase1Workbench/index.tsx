import { EditOutlined } from '@ant-design/icons';
import I18N from '@src/lang/I18N';
import { App, Button, Empty, Space, Tabs, Tag } from 'antd';
import { FC, useEffect, useMemo, useState } from 'react';
import { useHistory, useLocation, useParams } from 'react-router-dom';

import IconFont from '@/components/iconfont';
import { RouteMaps } from '@/router/route-paths';
import { Toast } from '@/utils';

import styles from './index.module.less';
import { CandidateTopicPool } from '../CandidateTopicPool';
import { MatrixResultStep } from '../MatrixResultStep';
import { SurveyConfigStep } from '../SurveyConfigStep';
import {
  getLocalPhase1ProjectById,
  saveLocalPhase1Project,
} from '../../phase1/mockService';
import { ListingMarketType, Phase1AnalysisProject } from '../../phase1/types';
import { resolveEsgRoute } from '../../../routeUtils';

type WorkbenchTab = 'topics' | 'survey' | 'matrix';

const getListingMarketLabel = (market: ListingMarketType): string => {
  const map: Record<ListingMarketType, string> = {
    a_share: I18N.esg.phase1MarketAShare,
    hkex: I18N.esg.phase1MarketHkex,
    a_plus_h: I18N.esg.phase1MarketAPlusH,
    us_stock: I18N.esg.phase1MarketUs,
    eu_market: I18N.esg.phase1MarketEu,
    non_listed: I18N.esg.phase1MarketNonListed,
  };
  return map[market];
};

export const Phase1Workbench: FC = () => {
  const { modal } = App.useApp();
  const { id } = useParams<{ id: string }>();
  const history = useHistory();
  const location = useLocation();
  const [project, setProject] = useState<Phase1AnalysisProject | null>(null);
  const [activeTab, setActiveTab] = useState<WorkbenchTab>('topics');

  useEffect(() => {
    if (!id) return;
    const found = getLocalPhase1ProjectById(id);
    setProject(found || null);
    const stepParam = new URLSearchParams(location.search).get('step');
    if (stepParam === 'matrix') {
      setActiveTab('matrix');
    } else if (stepParam === 'survey') {
      setActiveTab('survey');
    } else {
      setActiveTab('topics');
    }
  }, [id, location.search]);

  const persist = (next: Phase1AnalysisProject) => {
    const saved = saveLocalPhase1Project(next);
    setProject(saved);
  };

  const isSurveyLocked = Boolean(project?.survey?.published);

  const switchTab = (nextTab: WorkbenchTab) => {
    setActiveTab(nextTab);
    if (!project) return;
    const base = RouteMaps.ESGImportanceAnalysisWorkbench.replace(
      ':id',
      project.id,
    );
    const query = nextTab === 'topics' ? '' : `?step=${nextTab}`;
    history.replace(resolveEsgRoute(`${base}${query}`, location.pathname));
  };

  const handleUnlockPublishedSurvey = () => {
    if (!project || !project.survey) return;
    const responseCount = project.survey.responses.length;
    modal.confirm({
      icon: null,
      title: I18N.esg.confirmToModifyThis,
      content: I18N.template(I18N.esg.phase1ModifyPublishedConfirmDesc, {
        val1: String(responseCount),
      }),
      onOk: () => {
        persist({
          ...project,
          status: 'draft',
          survey: {
            ...project.survey!,
            published: false,
            publishedAt: undefined,
            responses: [],
          },
        });
        Toast('success', I18N.esg.phase1SurveyUnlockedTip);
      },
    });
  };

  const handleBackToList = () => {
    history.push(
      resolveEsgRoute(RouteMaps.ESGImportanceAnalysis, location.pathname),
    );
  };

  const tabItems = useMemo(
    () => [
      { key: 'topics', label: I18N.esg.phase1TabTopicMgmt },
      { key: 'survey', label: I18N.esg.phase1TabSurveyMgmt },
      { key: 'matrix', label: I18N.esg.phase1TabMatrixMgmt },
    ],
    [],
  );

  if (!project) {
    return (
      <div className={styles.emptyWrap}>
        <Empty description={I18N.esg.phase1ProjectNotFound} />
        <Button onClick={handleBackToList}>
          {I18N.carbonFootprint.return}
        </Button>
      </div>
    );
  }

  const renderBodyContent = () => {
    if (activeTab === 'matrix') {
      return <MatrixResultStep project={project} onChange={persist} />;
    }
    if (activeTab === 'survey') {
      return (
        <SurveyConfigStep
          project={project}
          readOnly={isSurveyLocked}
          onChange={persist}
        />
      );
    }
    return (
      <CandidateTopicPool
        project={project}
        readOnly={isSurveyLocked}
        onChange={persist}
      />
    );
  };

  const renderFooterButtons = () => {
    if (activeTab === 'matrix') {
      return (
        <Button onClick={handleBackToList}>
          {I18N.carbonFootprint.return}
        </Button>
      );
    }
    if (activeTab === 'topics') {
      return (
        <>
          <Button onClick={handleBackToList}>
            {I18N.carbonFootprint.return}
          </Button>
          <Button onClick={() => switchTab('survey')}>
            {I18N.esg.phase1SurveyOptionalBtn}
          </Button>
          <Button type='primary' onClick={() => switchTab('matrix')}>
            {I18N.esg.phase1TabMatrixMgmt}
          </Button>
        </>
      );
    }
    return (
      <>
        <Button onClick={() => switchTab('topics')}>
          {I18N.esg.phase1TabTopicMgmt}
        </Button>
        <Button type='primary' onClick={() => switchTab('matrix')}>
          {I18N.esg.phase1TabMatrixMgmt}
        </Button>
      </>
    );
  };

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <div className={styles.backBtn} onClick={handleBackToList}>
            <IconFont className={styles.backIcon} type='icon-icon-shangyiye' />
          </div>
          <div className={styles.projectTitle} title={project.name}>
            {project.name}
          </div>
          <div className={styles.split} />
          <div className={styles.yearText}>{project.year}</div>
        </div>
        <Space>
          <Tag color='geekblue'>
            {getListingMarketLabel(project.listingMarket)}
          </Tag>
          {isSurveyLocked && (
            <>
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
            </>
          )}
        </Space>
      </div>

      <div className={styles.tabsBar}>
        <Tabs
          activeKey={activeTab}
          items={tabItems}
          className={styles.workbenchTabs}
          onChange={key => switchTab(key as WorkbenchTab)}
        />
      </div>

      <div className={styles.body}>{renderBodyContent()}</div>
      <div className={styles.footer}>{renderFooterButtons()}</div>
    </div>
  );
};

export default Phase1Workbench;
