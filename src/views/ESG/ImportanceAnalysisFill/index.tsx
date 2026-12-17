/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import I18N, { serviceLangMap } from '@src/lang/I18N';
import { useMount } from 'ahooks';
import { Spin, Select, Input, Button, Drawer } from 'antd';
import classNames from 'classnames';
import dayjs from 'dayjs';
import { isNil } from 'lodash-es';
import { FC, useContext, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';

import { FullscreenModal } from '@/components/FullscreenModal';
import { LocaleContext } from '@/components/LocaleProvider';
import { IconAlibabaNew } from '@/components/iconfont';
import { LocaleType } from '@/lang/I18N';
import { generateUUID, Toast } from '@/utils';

import styles from './index.module.less';
import { submitImportanceAnalysis } from './service';
import {
  buildDefaultSurveyState,
  getLocalPhase1ProjectById,
  saveLocalPhase1Project,
} from '../ImportanceAnalysis/phase1/mockService';
import { buildAutoProcessStatement } from '../ImportanceAnalysis/phase1/rules';
import {
  applySurveyCleaningRules,
  DEFAULT_CLEANING_RULES,
  recalculateTopicsFromSurvey,
} from '../ImportanceAnalysis/phase1/surveyRecalc';
import {
  Phase1AnalysisProject,
  SurveyResponseRecord,
  SurveyResponseTopicScore,
  TopicPillar,
} from '../ImportanceAnalysis/phase1/types';
import {
  IMPORTANCE,
  IMPORTANCE_LABEL,
} from '../ImportanceAnalysisInfo/constant';
import { getImportanceAnalysisInfo } from '../ImportanceAnalysisInfo/service';

const PILLAR_MODULE_META: Array<{
  pillar: TopicPillar;
  moduleType: '1' | '2' | '3';
  getModuleName: () => string;
}> = [
  { pillar: 'E', moduleType: '1', getModuleName: () => I18N.esg.environment },
  { pillar: 'S', moduleType: '2', getModuleName: () => I18N.esg.society },
  { pillar: 'G', moduleType: '3', getModuleName: () => I18N.esg.governance },
];

const buildPhase1FillViewModel = (project: Phase1AnalysisProject) => {
  const enabledTopics = project.topics.filter(t => t.enabled);
  const survey =
    project.survey ||
    buildDefaultSurveyState(
      project.companyName,
      project.year,
      enabledTopics.length,
    );

  const topics = PILLAR_MODULE_META.map(meta => ({
    moduleType: meta.moduleType,
    moduleName: meta.getModuleName(),
    moduleNameEn: meta.getModuleName(),
    topicList: enabledTopics
      .filter(t => t.pillar === meta.pillar)
      .map(t => ({
        topicId: t.id,
        related: 1,
        name: t.name,
        nameEn: t.nameEn || t.name,
        analysis: t.definition,
        analysisEn: t.definitionEn || t.definition,
      })),
  })).filter(group => group.topicList.length > 0);

  return {
    id: project.id,
    name: survey.title,
    nameEn: survey.title,
    introduction: survey.introduction,
    introductionEn: survey.introduction,
    roles: survey.roles.map(r => ({
      id: r.id,
      role: r.name,
      roleEn: r.name,
    })),
    topics,
    questions: survey.openQuestions.map(q => ({
      id: q.id,
      question: q.question,
      questionEn: q.question,
    })),
  };
};

const getTopicAnswerRefKey = (
  topicId: number | string,
  resultType: 'company' | 'self',
) => `${topicId}:${resultType}`;

const scrollToQuestionnaireField = (element?: HTMLElement | null) => {
  if (!element) {
    return;
  }

  element.scrollIntoView({
    behavior: 'smooth',
    block: 'center',
  });
  Array.from(
    element.querySelectorAll<HTMLElement>(
      'button, [role="combobox"], input, textarea',
    ),
  )
    .find(control => control.offsetParent !== null)
    ?.focus({ preventScroll: true });
};

const ImportanceAnalysisFill: FC = () => {
  const { id } = useParams<{ id: string }>();

  const [phase1Project, setPhase1Project] =
    useState<Phase1AnalysisProject | null>(null);

  const [analysisInfo, setAnalysisInfo] = useState<Record<string, any>>();

  const [answer, setAnswer] = useState<Record<string, any>>({});

  const [loading, setLoading] = useState(false);

  const [submitLoading, setSubmitLoading] = useState(false);

  const { locale, changeLocale } = useContext(LocaleContext);

  const [submitted, setSubmitted] = useState(false);

  const [roleSelectorOpen, setRoleSelectorOpen] = useState(false);

  const timeRef = useRef(0);
  const roleFieldRef = useRef<HTMLDivElement>(null);
  const topicAnswerFieldRefs = useRef(new Map<string, HTMLDivElement>());

  const isZh = locale === LocaleType.zhCN;

  const isPhase1Mode = Boolean(phase1Project);
  const phase1ScoreScale = phase1Project?.scoreScale || 5;
  const phase1ScoreOptions = Array.from(
    { length: phase1ScoreScale },
    (_, idx) => idx + 1,
  );
  const isPhase1Hkex = phase1Project?.listingMarket === 'hkex';

  const selectedRole = analysisInfo?.roles?.find(
    role => role.id === answer.roleId,
  );

  const submit = async () => {
    try {
      setSubmitLoading(true);
      if (isNil(answer.roleId)) {
        Toast('error', I18N.esg.pleaseSelectYour);
        scrollToQuestionnaireField(roleFieldRef.current);
        return;
      }
      const firstIncompleteTopic = answer.topics?.find(
        topic => isNil(topic.companyResult) || isNil(topic.selfResult),
      );

      if (firstIncompleteTopic) {
        const resultType = isNil(firstIncompleteTopic.companyResult)
          ? 'company'
          : 'self';

        Toast('error', I18N.esg.pleaseChooseATopic);
        scrollToQuestionnaireField(
          topicAnswerFieldRefs.current.get(
            getTopicAnswerRefKey(firstIncompleteTopic.topicId, resultType),
          ),
        );
        return;
      }

      const durationSec = Math.max(
        1,
        Number(((Date.now() - timeRef.current) / 1000).toFixed(0)),
      );

      if (phase1Project) {
        const latestProject =
          getLocalPhase1ProjectById(phase1Project.id) || phase1Project;
        const enabledTopics = latestProject.topics.filter(t => t.enabled);
        const currentSurvey =
          latestProject.survey ||
          buildDefaultSurveyState(
            latestProject.companyName,
            latestProject.year,
            enabledTopics.length,
          );
        const chosenRole = currentSurvey.roles.find(
          r => r.id === answer.roleId,
        );
        const topicScores: SurveyResponseTopicScore[] = (
          answer.topics || []
        ).map((item: Record<string, any>) => ({
          topicId: String(item.topicId),
          financialScore: Number(item.companyResult),
          impactScore: Number(item.selfResult),
        }));
        const firstScore = topicScores[0];
        const isStraightLine =
          topicScores.length > 1 &&
          topicScores.every(
            s =>
              s.financialScore === firstScore.financialScore &&
              s.impactScore === firstScore.impactScore,
          );
        const openAnswer = (answer.questions || [])
          .map((q: Record<string, any>) => String(q.answer || '').trim())
          .filter(Boolean)
          .join('；');

        const nextSeq = currentSurvey.responses.length + 1;
        const newRecord: SurveyResponseRecord = {
          id: `resp-${Date.now()}`,
          respondentCode: `U-${latestProject.year}${String(nextSeq).padStart(3, '0')}`,
          roleId: String(answer.roleId),
          roleName: chosenRole?.name || String(answer.roleId),
          submittedAt: dayjs().format('YYYY-MM-DD HH:mm'),
          durationSec,
          valid: true,
          openAnswer: openAnswer || undefined,
          topicScores,
          isStraightLine,
          missingRatePct: 0,
        };

        const rules = currentSurvey.cleaningRules || DEFAULT_CLEANING_RULES;
        const cleanedResponses = applySurveyCleaningRules(
          [...currentSurvey.responses, newRecord],
          rules,
          {
            minDuration: sec =>
              I18N.template(I18N.esg.phase1InvalidMinDuration, {
                val1: String(sec),
              }),
            straightLine: () => I18N.esg.phase1InvalidStraightLine,
            duplicate: mins =>
              I18N.template(I18N.esg.phase1InvalidDuplicate, {
                val1: String(mins),
              }),
            maxIpSubmits: limit =>
              I18N.template(I18N.esg.phase1InvalidMaxIp, {
                val1: String(limit),
              }),
            missing: pct =>
              I18N.template(I18N.esg.phase1InvalidMissing, {
                val1: String(pct),
              }),
          },
        );

        const updatedProject: Phase1AnalysisProject = {
          ...latestProject,
          survey: {
            ...currentSurvey,
            roles: currentSurvey.roles.map(role =>
              role.id === newRecord.roleId
                ? { ...role, submittedCount: role.submittedCount + 1 }
                : role,
            ),
            responses: cleanedResponses,
          },
        };
        updatedProject.topics = recalculateTopicsFromSurvey(
          updatedProject,
          false,
        );
        updatedProject.processStatement =
          buildAutoProcessStatement(updatedProject);
        saveLocalPhase1Project(updatedProject);
        setSubmitted(true);
        return;
      }

      await submitImportanceAnalysis({
        ...answer,
        useTime: durationSec,
        lang: serviceLangMap[locale],
      });
      setSubmitted(true);
    } finally {
      setSubmitLoading(false);
    }
  };

  useMount(() => {
    timeRef.current = Date.now();

    if (id) {
      const localProject = getLocalPhase1ProjectById(id);
      if (localProject) {
        const viewModel = buildPhase1FillViewModel(localProject);
        setPhase1Project(localProject);
        setAnalysisInfo(viewModel);
        setAnswer({
          surveyId: localProject.id,
          roleId: null,
          topics: viewModel.topics.reduce(
            (
              prev: Array<{
                topicId: string;
                companyResult: number | null;
                selfResult: number | null;
              }>,
              topicGroup,
            ) => [
              ...prev,
              ...topicGroup.topicList.map(topic => ({
                topicId: topic.topicId,
                companyResult: null,
                selfResult: null,
              })),
            ],
            [],
          ),
          questions: viewModel.questions.map(question => ({
            id: question.id,
            answer: '',
          })),
        });
        return;
      }

      setLoading(true);
      getImportanceAnalysisInfo({ id: Number(id) })
        .then(async ({ data }) => {
          const questionnaireInfo = data.data;

          const userId = await generateUUID();
          setAnswer({
            surveyId: questionnaireInfo.id,
            userId,
            roleId: null,
            topics: questionnaireInfo.topics?.reduce(
              (prev, topicGroup) => [
                ...prev,
                ...(topicGroup.topicList || [])
                  .filter(topic => topic.related === 1)
                  .map(topic => ({
                    topicId: topic.topicId,
                    companyResult: null,
                    selfResult: null,
                  })),
              ],
              [],
            ),
            questions: questionnaireInfo.questions?.map(question => ({
              id: question.id,
              answer: null,
            })),
          });
          setAnalysisInfo(questionnaireInfo);
        })
        .finally(() => {
          setLoading(false);
        });
    }
  });

  if (submitted) {
    return (
      <FullscreenModal>
        <div className={styles.importanceAnalysisFill}>
          <div className={styles.header}>
            <div className={styles.headerTitle}>{I18N.esg.esgIsImportant2}</div>
          </div>
          <div className={styles.content}>
            <div className={styles.submittedContent}>
              <IconAlibabaNew
                className={styles.submittedIcon}
                type='icon-sucesse'
              />
              <div className={styles.submittedText}>
                {I18N.esg.theQuestionnaireHasBeenSubmitted}
              </div>
            </div>
          </div>
        </div>
      </FullscreenModal>
    );
  }

  return (
    <FullscreenModal>
      <div className={styles.importanceAnalysisFill}>
        <div className={styles.header}>
          <div className={styles.headerTitle}>{I18N.esg.esgIsImportant2}</div>
          <button
            aria-label={isZh ? 'Switch to English' : '切换为中文'}
            className={styles.langBtn}
            type='button'
            onClick={() =>
              changeLocale({
                currentLocale:
                  locale === LocaleType.zhCN
                    ? LocaleType.enUS
                    : LocaleType.zhCN,
                onlyFeSwitch: true,
              })
            }
          >
            <IconAlibabaNew
              className={styles.langIcon}
              type={isZh ? 'icon-zhongwen' : 'icon-EN'}
            />
          </button>
        </div>
        <div className={styles.content}>
          <Spin spinning={loading}>
            {analysisInfo && (
              <div
                className={classNames(styles.questionnaire, {
                  [styles.enQuestionnaire]: !isZh,
                })}
              >
                <div className={styles.questionnaireHeader}>
                  <div className={styles.questionnaireTitle}>
                    {analysisInfo[isZh ? 'name' : 'nameEn']}
                  </div>
                  <div className={styles.questionnaireDescription}>
                    {analysisInfo[isZh ? 'introduction' : 'introductionEn']}
                  </div>
                </div>
                <div className={styles.questionnaireContent}>
                  <div className={styles.questionnaireItem}>
                    <div className={styles.questionnaireItemTitle}>
                      {I18N.carbonFootprint3.basicInformation}
                    </div>
                    <div className={styles.questionnaireRow} ref={roleFieldRef}>
                      <div>{I18N.esg.whatIsYourIdentity}</div>
                      <Select
                        className={styles.desktopRoleSelect}
                        placeholder={I18N.esg.pleaseSelectYour}
                        value={answer.roleId}
                        options={analysisInfo.roles?.map(role => ({
                          label: role[isZh ? 'role' : 'roleEn'],
                          value: role.id,
                        }))}
                        onChange={roleId => {
                          setAnswer({ ...answer, roleId });
                        }}
                      />
                      <button
                        aria-expanded={roleSelectorOpen}
                        aria-haspopup='dialog'
                        className={styles.mobileRoleSelect}
                        type='button'
                        onClick={() => setRoleSelectorOpen(true)}
                      >
                        <span
                          className={classNames(styles.mobileRoleSelectValue, {
                            [styles.mobileRoleSelectPlaceholder]: !selectedRole,
                          })}
                        >
                          {selectedRole
                            ? selectedRole[isZh ? 'role' : 'roleEn']
                            : I18N.esg.pleaseSelectYour}
                        </span>
                        <span className={styles.mobileRoleSelectArrow} />
                      </button>
                    </div>
                  </div>
                  <div className={styles.questionnaireItem}>
                    <div className={styles.questionnaireItemTitle}>
                      {I18N.esg.importanceOfTheTopic}
                    </div>
                    <div className={styles.topicGroup}>
                      {analysisInfo.topics?.map(topicGroup => (
                        <div
                          key={topicGroup.moduleType}
                          className={classNames(styles.topicGroupItem, {
                            [styles.ETopicGroupItem]:
                              topicGroup.moduleType === '1',
                            [styles.STopicGroupItem]:
                              topicGroup.moduleType === '2',
                            [styles.GTopicGroupItem]:
                              topicGroup.moduleType === '3',
                          })}
                        >
                          <div className={styles.topicGroupName}>
                            {topicGroup[isZh ? 'moduleName' : 'moduleNameEn']}
                          </div>
                          {topicGroup.topicList
                            ?.filter(topic => topic.related === 1)
                            ?.map(topic => {
                              const topicName = topic[isZh ? 'name' : 'nameEn'];
                              const topicAnswer =
                                answer.topics?.find(
                                  t => t.topicId === topic.topicId,
                                ) || {};

                              return (
                                <div
                                  key={topic.topicId}
                                  className={styles.topicItem}
                                >
                                  <div className={styles.topicInfoItem}>
                                    <div className={styles.topicTitle}>
                                      {topicName}
                                    </div>
                                    <div>
                                      {topic[isZh ? 'analysis' : 'analysisEn']}
                                    </div>
                                  </div>
                                  <div
                                    className={styles.topicInfoItem}
                                    ref={element => {
                                      const key = getTopicAnswerRefKey(
                                        topic.topicId,
                                        'company',
                                      );

                                      if (element) {
                                        topicAnswerFieldRefs.current.set(
                                          key,
                                          element,
                                        );
                                      } else {
                                        topicAnswerFieldRefs.current.delete(
                                          key,
                                        );
                                      }
                                    }}
                                  >
                                    <div className={styles.topicTitle}>
                                      {isPhase1Mode ? (
                                        <>
                                          {isPhase1Hkex
                                            ? I18N.esg.phase1AxisBusiness
                                            : I18N.esg.phase1AxisFinancial}
                                          ：
                                          {isPhase1Hkex
                                            ? I18N.esg.phase1SurveyPromptBusiness
                                            : I18N.esg
                                                .phase1SurveyPromptFinancial}
                                        </>
                                      ) : (
                                        <>
                                          {I18N.esg.importantToTheCompany}
                                          {topicName}
                                          {I18N.esg.forTheCompanysBusiness}
                                        </>
                                      )}
                                    </div>
                                    <div className={styles.scoreContent}>
                                      <div className={styles.importanceTab}>
                                        {isPhase1Mode
                                          ? phase1ScoreOptions.map(score => (
                                              <button
                                                key={score}
                                                type='button'
                                                className={classNames(
                                                  styles.importanceTabItem,
                                                  {
                                                    [styles.currentImportanceTabItem]:
                                                      topicAnswer.companyResult ===
                                                      score,
                                                    [styles.enImportanceTabItem]:
                                                      !isZh,
                                                  },
                                                )}
                                                onClick={() => {
                                                  Object.assign(topicAnswer, {
                                                    companyResult: score,
                                                  });
                                                  setAnswer({ ...answer });
                                                }}
                                              >
                                                {score}
                                              </button>
                                            ))
                                          : Object.values(IMPORTANCE).map(
                                              importance => (
                                                <button
                                                  key={importance}
                                                  type='button'
                                                  className={classNames(
                                                    styles.importanceTabItem,
                                                    {
                                                      [styles.currentImportanceTabItem]:
                                                        topicAnswer.companyResult ===
                                                        importance,
                                                      [styles.enImportanceTabItem]:
                                                        !isZh,
                                                    },
                                                  )}
                                                  onClick={() => {
                                                    Object.assign(topicAnswer, {
                                                      companyResult: importance,
                                                    });
                                                    setAnswer({ ...answer });
                                                  }}
                                                >
                                                  {IMPORTANCE_LABEL(importance)}
                                                </button>
                                              ),
                                            )}
                                      </div>
                                      {!isNil(topicAnswer.companyResult) &&
                                        topicAnswer.companyResult >= 0 && (
                                          <div className={styles.score}>
                                            {topicAnswer.companyResult}
                                          </div>
                                        )}
                                    </div>
                                  </div>
                                  <div
                                    className={styles.topicInfoItem}
                                    ref={element => {
                                      const key = getTopicAnswerRefKey(
                                        topic.topicId,
                                        'self',
                                      );

                                      if (element) {
                                        topicAnswerFieldRefs.current.set(
                                          key,
                                          element,
                                        );
                                      } else {
                                        topicAnswerFieldRefs.current.delete(
                                          key,
                                        );
                                      }
                                    }}
                                  >
                                    <div className={styles.topicTitle}>
                                      {isPhase1Mode ? (
                                        <>
                                          {isPhase1Hkex
                                            ? I18N.esg.phase1AxisStakeholder
                                            : I18N.esg.phase1AxisImpact}
                                          ：
                                          {isPhase1Hkex
                                            ? I18N.esg
                                                .phase1SurveyPromptStakeholder
                                            : I18N.esg.phase1SurveyPromptImpact}
                                        </>
                                      ) : (
                                        <>
                                          {
                                            I18N.esg
                                              .regardingStakeholdersInterests
                                          }
                                          {topicName}
                                          {I18N.esg.forYou}
                                        </>
                                      )}
                                    </div>
                                    <div className={styles.scoreContent}>
                                      <div className={styles.importanceTab}>
                                        {isPhase1Mode
                                          ? phase1ScoreOptions.map(score => (
                                              <button
                                                key={score}
                                                type='button'
                                                className={classNames(
                                                  styles.importanceTabItem,
                                                  {
                                                    [styles.currentImportanceTabItem]:
                                                      topicAnswer.selfResult ===
                                                      score,
                                                    [styles.enImportanceTabItem]:
                                                      !isZh,
                                                  },
                                                )}
                                                onClick={() => {
                                                  Object.assign(topicAnswer, {
                                                    selfResult: score,
                                                  });
                                                  setAnswer({ ...answer });
                                                }}
                                              >
                                                {score}
                                              </button>
                                            ))
                                          : Object.values(IMPORTANCE).map(
                                              importance => (
                                                <button
                                                  key={importance}
                                                  type='button'
                                                  className={classNames(
                                                    styles.importanceTabItem,
                                                    {
                                                      [styles.currentImportanceTabItem]:
                                                        topicAnswer.selfResult ===
                                                        importance,
                                                      [styles.enImportanceTabItem]:
                                                        !isZh,
                                                    },
                                                  )}
                                                  onClick={() => {
                                                    Object.assign(topicAnswer, {
                                                      selfResult: importance,
                                                    });
                                                    setAnswer({ ...answer });
                                                  }}
                                                >
                                                  {IMPORTANCE_LABEL(importance)}
                                                </button>
                                              ),
                                            )}
                                      </div>
                                      {!isNil(topicAnswer.selfResult) &&
                                        topicAnswer.selfResult >= 0 && (
                                          <div className={styles.score}>
                                            {topicAnswer.selfResult}
                                          </div>
                                        )}
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className={styles.questionnaireItem}>
                    <div className={styles.questionnaireItemTitle}>
                      {I18N.esg.otherIssues}
                    </div>
                    <div className={styles.otherQuestionContent}>
                      {analysisInfo.questions?.map(question => {
                        const questionAnswer =
                          answer.questions?.find(q => q.id === question.id) ||
                          {};

                        return (
                          <div
                            key={question.id}
                            className={styles.questionnaireRow}
                          >
                            <div>
                              {question[isZh ? 'question' : 'questionEn']}
                            </div>
                            <Input.TextArea
                              autoSize={{ minRows: 3, maxRows: 6 }}
                              value={questionAnswer.answer}
                              onChange={e => {
                                Object.assign(questionAnswer, {
                                  answer: e.target.value,
                                });
                                setAnswer({ ...answer });
                              }}
                            />
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </Spin>
        </div>
        <div className={styles.footer}>
          <Button
            className={styles.submitBtn}
            type='primary'
            loading={submitLoading}
            onClick={submit}
          >
            {I18N.questionnaire.submitQuestionnaire}
          </Button>
        </div>
      </div>
      <Drawer
        height='auto'
        open={roleSelectorOpen}
        placement='bottom'
        rootClassName={styles.mobileRoleDrawerRoot}
        title={I18N.esg.whatIsYourIdentity}
        zIndex={1100}
        onClose={() => setRoleSelectorOpen(false)}
      >
        <div className={styles.mobileRoleOptions}>
          {analysisInfo?.roles?.map(role => {
            const selected = role.id === answer.roleId;

            return (
              <button
                aria-pressed={selected}
                className={classNames(styles.mobileRoleOption, {
                  [styles.mobileRoleOptionSelected]: selected,
                })}
                key={role.id}
                type='button'
                onClick={() => {
                  setAnswer({ ...answer, roleId: role.id });
                  setRoleSelectorOpen(false);
                }}
              >
                <span>{role[isZh ? 'role' : 'roleEn']}</span>
                {selected && (
                  <span className={styles.mobileRoleOptionCheck}>✓</span>
                )}
              </button>
            );
          })}
        </div>
      </Drawer>
    </FullscreenModal>
  );
};

export default ImportanceAnalysisFill;
