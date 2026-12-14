import { EditOutlined } from '@ant-design/icons';
import I18N from '@src/lang/I18N';
import { App, Button, Empty, Space, Steps, Tag } from 'antd';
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

type DetailStep = 'topics' | 'survey';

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
  const [detailStep, setDetailStep] = useState<DetailStep>('topics');

  const isResultView = useMemo(
    () => new URLSearchParams(location.search).get('step') === 'matrix',
    [location.search],
  );

  useEffect(() => {
    if (!id) return;
    const found = getLocalPhase1ProjectById(id);
    setProject(found || null);
    const stepParam = new URLSearchParams(location.search).get('step');
    if (stepParam === 'survey' && found?.evaluationMode === 'questionnaire') {
      setDetailStep('survey');
    } else {
      setDetailStep('topics');
    }
  }, [id, location.search]);

  const persist = (next: Phase1AnalysisProject) => {
    const saved = saveLocalPhase1Project(next);
    setProject(saved);
  };

  const isSurveyLocked = Boolean(
    project &&
      project.evaluationMode === 'questionnaire' &&
      project.survey?.published,
  );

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

  const handleOpenResult = () => {
    if (!project) return;
    if (
      project.evaluationMode === 'questionnaire' &&
      !project.survey?.published
    ) {
      Toast('warn', I18N.esg.phase1PublishBeforeResultTip);
      return;
    }
    history.push(
      resolveEsgRoute(
        `${RouteMaps.ESGImportanceAnalysisWorkbench.replace(
          ':id',
          project.id,
        )}?step=matrix`,
        location.pathname,
      ),
    );
  };

  const detailSteps = useMemo<{ key: DetailStep; title: string }[]>(() => {
    if (!project || project.evaluationMode !== 'questionnaire') {
      return [];
    }
    return [
      { key: 'topics', title: I18N.esg.phase1Step1Topics },
      { key: 'survey', title: I18N.esg.phase1Step2Survey },
    ];
  }, [project]);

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

  const currentIdx = Math.max(
    0,
    detailSteps.findIndex(item => item.key === detailStep),
  );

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
          <Tag
            color={
              project.evaluationMode === 'non_questionnaire'
                ? 'cyan'
                : undefined
            }
          >
            {project.evaluationMode === 'non_questionnaire'
              ? I18N.esg.phase1ModeNonSurvey
              : I18N.esg.phase1ModeSurvey}
          </Tag>
          {!isResultView && isSurveyLocked && (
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

      {!isResultView && detailSteps.length > 0 && (
        <div className={styles.stepsBar}>
          <Steps
            size='small'
            current={currentIdx}
            className={styles.stepsInner}
            items={detailSteps.map(item => ({ title: item.title }))}
            onChange={idx => {
              const target = detailSteps[idx];
              if (target) setDetailStep(target.key);
            }}
          />
        </div>
      )}

      <div className={styles.body}>
        {isResultView ? (
          <MatrixResultStep project={project} onChange={persist} />
        ) : detailStep === 'survey' &&
          project.evaluationMode === 'questionnaire' ? (
          <SurveyConfigStep
            project={project}
            readOnly={isSurveyLocked}
            onRequestModify={handleUnlockPublishedSurvey}
            onChange={persist}
          />
        ) : (
          <CandidateTopicPool
            project={project}
            readOnly={isSurveyLocked}
            onChange={persist}
          />
        )}
      </div>

      <div className={styles.footer}>
        {isResultView ? (
          <Button onClick={handleBackToList}>
            {I18N.carbonFootprint.return}
          </Button>
        ) : project.evaluationMode === 'questionnaire' &&
          detailStep === 'topics' ? (
          <>
            <Button onClick={handleBackToList}>
              {I18N.carbonFootprint.return}
            </Button>
            <Button type='primary' onClick={() => setDetailStep('survey')}>
              {I18N.esg.phase1NextToSurveyBtn}
            </Button>
          </>
        ) : project.evaluationMode === 'questionnaire' &&
          detailStep === 'survey' ? (
          <>
            <Button onClick={() => setDetailStep('topics')}>
              {I18N.esg.phase1PrevStepBtn}
            </Button>
            {isSurveyLocked && (
              <Button type='primary' onClick={handleOpenResult}>
                {I18N.esg.phase1ViewResultBtn}
              </Button>
            )}
          </>
        ) : (
          <>
            <Button onClick={handleBackToList}>
              {I18N.carbonFootprint.return}
            </Button>
            <Button type='primary' onClick={handleOpenResult}>
              {I18N.esg.phase1ViewResultBtn}
            </Button>
          </>
        )}
      </div>
    </div>
  );
};

export default Phase1Workbench;
