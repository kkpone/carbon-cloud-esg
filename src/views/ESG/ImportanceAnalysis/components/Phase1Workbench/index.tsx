import I18N from '@src/lang/I18N';
import { Button, Empty, Select, Space, Steps } from 'antd';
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
import { buildAutoProcessStatement } from '../../phase1/rules';
import {
  EvaluationModeType,
  ListingMarketType,
  Phase1AnalysisProject,
} from '../../phase1/types';
import { resolveEsgRoute } from '../../../routeUtils';

type DetailStep = 'topics' | 'survey';

export const Phase1Workbench: FC = () => {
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

  const handleBackToList = () => {
    history.push(
      resolveEsgRoute(RouteMaps.ESGImportanceAnalysis, location.pathname),
    );
  };

  const handleOpenResult = () => {
    if (!project) return;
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

  const handleModeChange = (mode: EvaluationModeType) => {
    const next: Phase1AnalysisProject = {
      ...project,
      evaluationMode: mode,
    };
    next.processStatement = buildAutoProcessStatement(next);
    persist(next);
    if (mode === 'non_questionnaire' && detailStep === 'survey') {
      setDetailStep('topics');
    }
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
          <Select
            size='small'
            value={project.listingMarket}
            style={{ width: 240 }}
            options={[
              { value: 'a_share', label: I18N.esg.phase1MarketAShare },
              { value: 'hkex', label: I18N.esg.phase1MarketHkex },
              { value: 'a_plus_h', label: I18N.esg.phase1MarketAPlusH },
              { value: 'us_stock', label: I18N.esg.phase1MarketUs },
              { value: 'eu_market', label: I18N.esg.phase1MarketEu },
              { value: 'non_listed', label: I18N.esg.phase1MarketNonListed },
            ]}
            onChange={val => {
              const next: Phase1AnalysisProject = {
                ...project,
                listingMarket: val as ListingMarketType,
              };
              next.processStatement = buildAutoProcessStatement(next);
              persist(next);
              Toast('success', I18N.esg.phase1MarketSwitchedTip);
            }}
          />
          <Select
            size='small'
            value={project.evaluationMode}
            style={{ width: 120 }}
            options={[
              { value: 'questionnaire', label: I18N.esg.phase1ModeSurvey },
              {
                value: 'non_questionnaire',
                label: I18N.esg.phase1ModeNonSurvey,
              },
            ]}
            onChange={handleModeChange}
          />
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
          <SurveyConfigStep project={project} onChange={persist} />
        ) : (
          <CandidateTopicPool project={project} onChange={persist} />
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
            <Button type='primary' onClick={handleOpenResult}>
              {I18N.esg.phase1ViewResultBtn}
            </Button>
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
