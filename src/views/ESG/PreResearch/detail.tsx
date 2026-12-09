import { ArrowLeftOutlined, RocketOutlined } from '@ant-design/icons';
import I18N from '@src/lang/I18N';
import { Button, Card, Empty, Spin, Tabs, Tag } from 'antd';
import { FC, useCallback, useEffect, useState } from 'react';
import { useHistory, useLocation, useParams } from 'react-router-dom';

import { RouteMaps } from '@/router/route-paths';
import { Toast } from '@/utils';

import { GapDiagnosisPanel } from './components/GapDiagnosisPanel';
import { InputMaterialsPanel } from './components/InputMaterialsPanel';
import { InterviewOutlinePanel } from './components/InterviewOutlinePanel';
import { PeerBenchmarkPanel } from './components/PeerBenchmarkPanel';
import styles from './detail.module.less';
import {
  buildCrawledPeerReports,
  buildCrawledSelfEsgReport,
  buildGeneratedBenchmarks,
  buildGeneratedGaps,
  buildGeneratedInterviews,
  createDefaultSampleProject,
  getLocalPreResearchById,
  isSelfEsgReportMaterial,
  saveLocalPreResearchProject,
} from './mockService';
import {
  generatePreResearchBenchmarkApi,
  generatePreResearchGapApi,
  generatePreResearchInterviewApi,
  getPreResearchDetail,
  savePreResearchProject,
} from './service';
import { PreResearchProject } from './types';
import { isEsgMockModeEnabled } from '../mockReportService';
import { resolveEsgRoute } from '../routeUtils';

export const PRE_RESEARCH_HANDOFF_KEY = 'esg_pre_research_handoff_v1';

export const PreResearchDetail: FC = () => {
  const { id } = useParams<{ id: string }>();
  const history = useHistory();
  const location = useLocation();

  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [crawlingSelfReport, setCrawlingSelfReport] = useState(false);
  const [activeTab, setActiveTab] = useState('gap');
  const [project, setProject] = useState<PreResearchProject | null>(() => {
    const local = id ? getLocalPreResearchById(id) : undefined;
    if (local) return local;
    return id === 'pr-sample-9001' ? createDefaultSampleProject() : null;
  });

  const loadProject = useCallback(async () => {
    setLoading(true);
    const local = id ? getLocalPreResearchById(id) : undefined;
    if (local) {
      setProject(local);
    } else if (id === 'pr-sample-9001') {
      setProject(createDefaultSampleProject());
    } else {
      setProject(null);
    }
    if (!isEsgMockModeEnabled() && id) {
      try {
        const res = await getPreResearchDetail(id, {
          silentResponseError: true,
        });
        if (res?.data?.data) {
          setProject(res.data.data);
        }
      } catch {
        // fallback to local storage project
      }
    }
    setLoading(false);
  }, [id]);

  useEffect(() => {
    loadProject();
  }, [loadProject]);

  const persistProject = useCallback(async (next: PreResearchProject) => {
    const saved = saveLocalPreResearchProject(next);
    setProject(saved);
    if (!isEsgMockModeEnabled()) {
      await savePreResearchProject(saved, { silentResponseError: true }).catch(
        () => {},
      );
    }
    return saved;
  }, []);

  const handleGenerateGap = async () => {
    if (!project) return;
    const selectedFrameworks = project.gapFrameworks || [];
    if (selectedFrameworks.length === 0) {
      Toast('warn', I18N.esg.preResearchGapSelectAtLeastOneFramework);
      return;
    }
    setGenerating(true);
    const hasSelfEsgReport = project.selfMaterials.some(
      isSelfEsgReportMaterial,
    );
    try {
      let nextSelfMaterials = project.selfMaterials;
      let crawledSelfReport = !hasSelfEsgReport
        ? buildCrawledSelfEsgReport(project, 'done')
        : undefined;

      if (!hasSelfEsgReport) {
        setCrawlingSelfReport(true);
        const crawlingPlaceholder = buildCrawledSelfEsgReport(
          project,
          'crawling',
        );
        setProject({
          ...project,
          selfMaterials: [...project.selfMaterials, crawlingPlaceholder],
        });
        await new Promise<void>(resolve => {
          window.setTimeout(resolve, 650);
        });
      } else {
        await new Promise<void>(resolve => {
          window.setTimeout(resolve, 450);
        });
      }

      let nextGaps = buildGeneratedGaps(project);
      if (!isEsgMockModeEnabled()) {
        const res = await generatePreResearchGapApi(project.id, {
          silentResponseError: true,
        }).catch(() => null);
        const resData = res?.data?.data;
        if (Array.isArray(resData) && resData.length) {
          nextGaps = resData;
        } else if (resData && !Array.isArray(resData)) {
          if (resData.gapItems?.length) {
            nextGaps = resData.gapItems;
          }
          if (!hasSelfEsgReport && resData.crawledSelfReport) {
            crawledSelfReport = {
              ...resData.crawledSelfReport,
              category: 'esg_report',
              source: 'crawled',
              status: 'done',
            };
          }
        }
      }

      if (!hasSelfEsgReport && crawledSelfReport) {
        const exists = nextSelfMaterials.some(
          item =>
            item.id === crawledSelfReport?.id ||
            item.name === crawledSelfReport?.name,
        );
        nextSelfMaterials = exists
          ? nextSelfMaterials.map(item =>
              item.id === crawledSelfReport?.id ||
              item.name === crawledSelfReport?.name
                ? crawledSelfReport
                : item,
            )
          : [...nextSelfMaterials, crawledSelfReport];
      }

      await persistProject({
        ...project,
        status: 'in_progress',
        selfMaterials: nextSelfMaterials,
        gapItems: nextGaps,
      });
      if (!hasSelfEsgReport && crawledSelfReport) {
        Toast(
          'success',
          I18N.template(I18N.esg.preResearchGapCrawledAndDiagnosedTip, {
            val1: crawledSelfReport.name,
          }),
        );
      } else {
        Toast('success', I18N.esg.preResearchGapDirectDiagnosedTip);
      }
    } finally {
      setCrawlingSelfReport(false);
      setGenerating(false);
    }
  };

  const handleGenerateBenchmark = async () => {
    if (!project) return;
    if (project.peers.length === 0) {
      Toast('warn', I18N.esg.preResearchSelectAtLeastOnePeer);
      return;
    }
    setGenerating(true);
    try {
      const crawlingReports = buildCrawledPeerReports(project, 'crawling');
      setProject({
        ...project,
        crawledPeerReports: crawlingReports,
      });
      await new Promise<void>(resolve => {
        window.setTimeout(resolve, 650);
      });
      let crawledReports = buildCrawledPeerReports(project, 'done');
      let bm = buildGeneratedBenchmarks(project);
      if (!isEsgMockModeEnabled()) {
        const res = await generatePreResearchBenchmarkApi(project.id, {
          silentResponseError: true,
        }).catch(() => null);
        if (res?.data?.data?.benchmarkRows?.length) {
          bm = res.data.data;
        }
        if (res?.data?.data?.crawledPeerReports?.length) {
          crawledReports = res.data.data.crawledPeerReports;
        }
      }
      const reportByPeer = new Map(
        crawledReports.map(item => [item.peerId, item]),
      );
      const updatedPeers = project.peers.map(peer => {
        const crawled = reportByPeer.get(peer.id);
        return crawled ? { ...peer, reportFileName: crawled.fileName } : peer;
      });
      await persistProject({
        ...project,
        status: 'in_progress',
        peers: updatedPeers,
        crawledPeerReports: crawledReports,
        benchmarkRows: bm.benchmarkRows,
        highlightCases: bm.highlightCases,
      });
      Toast('success', I18N.esg.preResearchGeneratedTip);
    } finally {
      setGenerating(false);
    }
  };

  const handleGenerateInterview = async (customPrompt?: string) => {
    if (!project) return;
    if (project.departments.length === 0) {
      Toast('warn', I18N.esg.preResearchInterviewSelectAtLeastOneDept);
      return;
    }
    setGenerating(true);
    try {
      await new Promise<void>(resolve => {
        window.setTimeout(resolve, 450);
      });
      let nextQuestions = buildGeneratedInterviews(project);
      if (!isEsgMockModeEnabled()) {
        const res = await generatePreResearchInterviewApi(
          project.id,
          customPrompt ? { prompt: customPrompt } : undefined,
          {
            silentResponseError: true,
          },
        ).catch(() => null);
        if (res?.data?.data?.length) {
          nextQuestions = res.data.data;
        }
      }
      await persistProject({
        ...project,
        status: 'completed',
        interviewQuestions: nextQuestions,
        interviewPrompt: customPrompt ?? project.interviewPrompt,
      });
      Toast('success', I18N.esg.preResearchGeneratedTip);
    } finally {
      setGenerating(false);
    }
  };

  if (!loading && !project) {
    return (
      <div className={styles.wrapper}>
        <div className={styles.body}>
          <Empty description={I18N.esg.preResearchNotFound}>
            <Button
              type='primary'
              onClick={() =>
                history.push(
                  resolveEsgRoute(RouteMaps.ESGPreResearch, location.pathname),
                )
              }
            >
              {I18N.esg.preResearchBackToList}
            </Button>
          </Empty>
        </div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className={styles.wrapper}>
        <Spin spinning />
      </div>
    );
  }

  return (
    <div className={styles.wrapper}>
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <Button
            type='text'
            icon={<ArrowLeftOutlined />}
            onClick={() =>
              history.push(
                resolveEsgRoute(RouteMaps.ESGPreResearch, location.pathname),
              )
            }
          />
          <div>
            <div className={styles.projectTitle}>
              <span>{project.projectName}</span>
              <Tag color='cyan'>{project.period}</Tag>
              <Tag color='geekblue'>{project.listingType}</Tag>
            </div>
          </div>
        </div>
      </div>

      <Spin spinning={loading}>
        <div className={styles.body}>
          <Tabs
            activeKey={activeTab}
            onChange={setActiveTab}
            items={[
              {
                key: 'gap',
                label: I18N.esg.preResearchModuleGapShort,
                children: (
                  <div className={styles.moduleStack}>
                    <Card
                      size='small'
                      title={I18N.esg.preResearchGapCompareTitle}
                      extra={
                        <div className={styles.peerCardExtra}>
                          {(project.gapFrameworks?.length || 0) > 0 && (
                            <span className={styles.peerReportSummary}>
                              {I18N.template(
                                I18N.esg.preResearchGapSelectedFrameworksCount,
                                {
                                  val1: project.gapFrameworks?.length || 0,
                                },
                              )}
                            </span>
                          )}
                          <Button
                            type='primary'
                            size='small'
                            icon={<RocketOutlined />}
                            loading={generating}
                            disabled={
                              (project.gapFrameworks?.length || 0) === 0
                            }
                            onClick={handleGenerateGap}
                          >
                            {I18N.esg.preResearchGapAiDiagnoseBtn}
                          </Button>
                        </div>
                      }
                    >
                      <InputMaterialsPanel
                        project={project}
                        onChange={next => persistProject(next)}
                        generating={generating}
                        sections={['gapCompare', 'self']}
                      />
                    </Card>
                    <GapDiagnosisPanel
                      project={project}
                      onChange={gapItems =>
                        persistProject({ ...project, gapItems })
                      }
                      generating={generating}
                      crawlingSelfReport={crawlingSelfReport}
                    />
                  </div>
                ),
              },
              {
                key: 'benchmark',
                label: I18N.esg.preResearchModuleBenchmarkShort,
                children: (
                  <div className={styles.moduleStack}>
                    <Card
                      size='small'
                      title={I18N.esg.preResearchSelectPeersWithReportsTitle}
                      extra={
                        <div className={styles.peerCardExtra}>
                          {project.peers.length > 0 && (
                            <span className={styles.peerReportSummary}>
                              {I18N.template(
                                I18N.esg.preResearchCrawledMaterialsCount,
                                {
                                  val1: project.peers.length,
                                  val2: project.period,
                                },
                              )}
                            </span>
                          )}
                          <Button
                            type='primary'
                            size='small'
                            icon={<RocketOutlined />}
                            loading={generating}
                            disabled={project.peers.length === 0}
                            onClick={handleGenerateBenchmark}
                          >
                            {I18N.esg.preResearchAiAnalyzeBtn}
                          </Button>
                        </div>
                      }
                    >
                      <InputMaterialsPanel
                        project={project}
                        onChange={next => {
                          const peerIds = new Set(next.peers.map(p => p.id));
                          const existingCrawled = (
                            next.crawledPeerReports || []
                          ).filter(item => peerIds.has(item.peerId));
                          const nextCrawled =
                            existingCrawled.length === next.peers.length
                              ? existingCrawled
                              : buildCrawledPeerReports(
                                  { period: next.period, peers: next.peers },
                                  'done',
                                );
                          persistProject({
                            ...next,
                            crawledPeerReports: nextCrawled,
                          });
                        }}
                        generating={generating}
                        sections={['peer']}
                      />
                    </Card>
                    <PeerBenchmarkPanel
                      project={project}
                      generating={generating}
                    />
                  </div>
                ),
              },
              {
                key: 'interview',
                label: I18N.esg.preResearchModuleInterviewShort,
                children: (
                  <div className={styles.moduleStack}>
                    <Card
                      size='small'
                      title={I18N.esg.preResearchInterviewConfigTitle}
                      extra={
                        project.departments.length > 0 ? (
                          <span className={styles.peerReportSummary}>
                            {I18N.template(I18N.esg.preResearchDeptCountLabel, {
                              val1: project.departments.length,
                            })}
                          </span>
                        ) : null
                      }
                    >
                      <InputMaterialsPanel
                        project={project}
                        onChange={next => persistProject(next)}
                        generating={generating}
                        sections={['dept']}
                      />
                    </Card>
                    <InterviewOutlinePanel
                      project={project}
                      onChange={interviewQuestions =>
                        persistProject({ ...project, interviewQuestions })
                      }
                      onGenerate={handleGenerateInterview}
                      generating={generating}
                    />
                  </div>
                ),
              },
            ]}
          />
        </div>
      </Spin>
    </div>
  );
};

export default PreResearchDetail;
