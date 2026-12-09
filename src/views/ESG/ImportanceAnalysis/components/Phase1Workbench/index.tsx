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

type LogicalStep = 'topics' | 'survey' | 'matrix';

export const Phase1Workbench: FC = () => {
  const { id } = useParams<{ id: string }>();
  const history = useHistory();
  const location = useLocation();
  const [project, setProject] = useState<Phase1AnalysisProject | null>(null);
  const [activeStep, setActiveStep] = useState<LogicalStep>('topics');

  useEffect(() => {
    if (!id) return;
    const found = getLocalPhase1ProjectById(id);
    setProject(found || null);
    const params = new URLSearchParams(location.search);
    const stepParam = params.get('step');
    if (stepParam === 'matrix') {
      setActiveStep('matrix');
    } else if (
      stepParam === 'survey' &&
      found?.evaluationMode === 'questionnaire'
    ) {
      setActiveStep('survey');
    } else {
      setActiveStep('topics');
    }
  }, [id, location.search]);

  const persist = (next: Phase1AnalysisProject) => {
    const saved = saveLocalPhase1Project(next);
    setProject(saved);
  };

  const handleBack = () => {
    history.push(
      resolveEsgRoute(RouteMaps.ESGImportanceAnalysis, location.pathname),
    );
  };

  const stepsConfig = useMemo<{ key: LogicalStep; title: string }[]>(() => {
    if (!project) return [];
    if (project.evaluationMode === 'questionnaire') {
      return [
        { key: 'topics', title: I18N.esg.phase1Step1Topics },
        { key: 'survey', title: I18N.esg.phase1Step2Survey },
        { key: 'matrix', title: I18N.esg.phase1Step3SurveyMatrix },
      ];
    }
    return [
      { key: 'topics', title: I18N.esg.phase1Step1Topics },
      { key: 'matrix', title: I18N.esg.phase1Step3DocMatrix },
    ];
  }, [project]);

  if (!project) {
    return (
      <div className={styles.emptyWrap}>
        <Empty description={I18N.esg.phase1ProjectNotFound} />
        <Button onClick={handleBack}>{I18N.carbonFootprint.return}</Button>
      </div>
    );
  }

  const currentIdx = Math.max(
    0,
    stepsConfig.findIndex(item => item.key === activeStep),
  );
  const isFirst = currentIdx === 0;
  const isLast = currentIdx === stepsConfig.length - 1;

  const handleModeChange = (mode: EvaluationModeType) => {
    const next: Phase1AnalysisProject = {
      ...project,
      evaluationMode: mode,
    };
    next.processStatement = buildAutoProcessStatement(next);
    persist(next);
    if (mode === 'non_questionnaire' && activeStep === 'survey') {
      setActiveStep('matrix');
    }
  };

  const handleNext = () => {
    if (currentIdx < stepsConfig.length - 1) {
      setActiveStep(stepsConfig[currentIdx + 1].key);
    }
  };

  const handlePrev = () => {
    if (currentIdx > 0) {
      setActiveStep(stepsConfig[currentIdx - 1].key);
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <div className={styles.backBtn} onClick={handleBack}>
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
            style={{ width: 170 }}
            options={[
              { value: 'a_share', label: I18N.esg.phase1MarketAShare },
              { value: 'hkex', label: I18N.esg.phase1MarketHkex },
              { value: 'a_plus_h', label: I18N.esg.phase1MarketAPlusH },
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

      <div className={styles.stepsBar}>
        <Steps
          size='small'
          current={currentIdx}
          className={styles.stepsInner}
          items={stepsConfig.map(item => ({ title: item.title }))}
          onChange={idx => {
            const target = stepsConfig[idx];
            if (target) setActiveStep(target.key);
          }}
        />
      </div>

      <div className={styles.body}>
        {activeStep === 'topics' && (
          <CandidateTopicPool project={project} onChange={persist} />
        )}
        {activeStep === 'survey' && (
          <SurveyConfigStep project={project} onChange={persist} />
        )}
        {activeStep === 'matrix' && (
          <MatrixResultStep project={project} onChange={persist} />
        )}
      </div>

      <div className={styles.footer}>
        {isFirst ? (
          <Button onClick={handleBack}>{I18N.carbonFootprint.return}</Button>
        ) : (
          <Button onClick={handlePrev}>{I18N.esg.phase1PrevStepBtn}</Button>
        )}
        {!isLast && (
          <Button type='primary' onClick={handleNext}>
            {activeStep === 'topics' &&
            project.evaluationMode === 'questionnaire'
              ? I18N.esg.phase1NextToSurveyBtn
              : activeStep === 'topics'
              ? I18N.esg.phase1NextToDocMatrixBtn
              : I18N.esg.phase1NextToResultMatrixBtn}
          </Button>
        )}
      </div>
    </div>
  );
};

export default Phase1Workbench;
