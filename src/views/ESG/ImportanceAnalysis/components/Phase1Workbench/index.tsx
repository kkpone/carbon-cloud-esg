import I18N from '@src/lang/I18N';
import { Button, Empty, Segmented, Select, Space, Tag } from 'antd';
import { FC, useEffect, useState } from 'react';
import { useHistory, useLocation, useParams } from 'react-router-dom';

import IconFont from '@/components/iconfont';
import { RouteMaps } from '@/router/route-paths';
import { Toast } from '@/utils';

import styles from './index.module.less';
import { CandidateTopicPool } from '../CandidateTopicPool';
import { NonSurveyWorkbench } from '../NonSurveyWorkbench';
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

export const Phase1Workbench: FC = () => {
  const { id } = useParams<{ id: string }>();
  const history = useHistory();
  const location = useLocation();
  const [step, setStep] = useState(1);
  const [project, setProject] = useState<Phase1AnalysisProject | null>(null);

  useEffect(() => {
    if (!id) return;
    const found = getLocalPhase1ProjectById(id);
    setProject(found || null);
  }, [id]);

  const persist = (next: Phase1AnalysisProject) => {
    const saved = saveLocalPhase1Project(next);
    setProject(saved);
  };

  const handleBack = () => {
    history.push(
      resolveEsgRoute(RouteMaps.ESGImportanceAnalysis, location.pathname),
    );
  };

  if (!project) {
    return (
      <div className={styles.emptyWrap}>
        <Empty description={I18N.esg.phase1ProjectNotFound} />
        <Button onClick={handleBack}>{I18N.carbonFootprint.return}</Button>
      </div>
    );
  }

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
          <Tag color='cyan'>
            {project.evaluationMode === 'non_questionnaire'
              ? I18N.esg.phase1ModeNonSurvey
              : I18N.esg.phase1ModeSurvey}
          </Tag>
        </div>
        <Space wrap>
          <Select
            size='small'
            value={project.listingMarket}
            style={{ width: 180 }}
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
            style={{ width: 140 }}
            options={[
              {
                value: 'non_questionnaire',
                label: I18N.esg.phase1ModeNonSurvey,
              },
              { value: 'questionnaire', label: I18N.esg.phase1ModeSurvey },
            ]}
            onChange={val => {
              const next: Phase1AnalysisProject = {
                ...project,
                evaluationMode: val as EvaluationModeType,
              };
              next.processStatement = buildAutoProcessStatement(next);
              persist(next);
            }}
          />
          <Segmented
            size='small'
            value={step}
            options={[
              { value: 0, label: I18N.esg.phase1StepPool },
              { value: 1, label: I18N.esg.phase1StepEvaluate },
            ]}
            onChange={val => setStep(Number(val))}
          />
        </Space>
      </div>

      <div className={styles.body}>
        <div className={styles.stepContent}>
          {step === 0 ? (
            <CandidateTopicPool
              project={project}
              onChange={persist}
              onNextStep={() => setStep(1)}
            />
          ) : (
            <NonSurveyWorkbench project={project} onChange={persist} />
          )}
        </div>
      </div>
    </div>
  );
};

export default Phase1Workbench;
