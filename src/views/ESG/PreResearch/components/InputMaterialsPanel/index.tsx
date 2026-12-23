import {
  DeleteOutlined,
  FileTextOutlined,
  FilePdfOutlined,
  InboxOutlined,
  LinkOutlined,
  PlusOutlined,
  RobotOutlined,
  SyncOutlined,
  UploadOutlined,
} from '@ant-design/icons';
import I18N from '@src/lang/I18N';
import {
  Button,
  Card,
  Checkbox,
  Input,
  Modal,
  Select,
  Table,
  Tag,
  Upload,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import type { UploadFile } from 'antd/es/upload/interface';
import dayjs from 'dayjs';
import { FC, ReactNode, useState } from 'react';

import { Toast, uuid } from '@/utils';

import styles from './index.module.less';
import {
  buildCrawledPeerReports,
  buildRecommendedPeers,
  DEFAULT_DEPARTMENTS,
  DEFAULT_RATING_OPTIONS,
  DEFAULT_STANDARD_OPTIONS,
} from '../../mockService';
import { isEsgMockModeEnabled } from '../../../mockReportService';
import {
  CrawledPeerReportItem,
  DepartmentDutyItem,
  DepartmentSourceItem,
  GapCompareFramework,
  PeerCompanyItem,
  PreResearchProject,
  UploadedMaterialItem,
} from '../../types';

export interface IInputMaterialsPanelProps {
  project: PreResearchProject;
  onChange: (next: PreResearchProject) => void;
  onGenerateAll?: () => void;
  generating: boolean;
  sections?: ('self' | 'reg' | 'gapCompare' | 'peer' | 'dept' | 'clues')[];
}

const ACCEPT_FILES = '.pdf,.doc,.docx,.xlsx,.xls,.PDF,.DOC,.DOCX,.XLSX,.XLS';

export const InputMaterialsPanel: FC<IInputMaterialsPanelProps> = ({
  project,
  onChange,
  onGenerateAll,
  generating,
  sections,
}) => {
  const has = (
    sec: 'self' | 'reg' | 'gapCompare' | 'peer' | 'dept' | 'clues',
  ) => !sections || sections.includes(sec);
  const [newPeerName, setNewPeerName] = useState('');
  const [queryingPeerIds, setQueryingPeerIds] = useState<string[]>([]);
  const [deptUploadModalOpen, setDeptUploadModalOpen] = useState(false);
  const [pendingDeptFiles, setPendingDeptFiles] = useState<UploadFile[]>([]);

  const selectedGapFrameworks: GapCompareFramework[] =
    project.gapFrameworks || [];

  const gapFrameworkGroups: {
    key: string;
    title: string;
    options: {
      value: GapCompareFramework;
      label: string;
      desc: string;
    }[];
  }[] = [
    {
      key: 'regulatory',
      title: I18N.esg.preResearchGapGroupRegulatory,
      options: [
        {
          value: 'a_share',
          label: I18N.esg.preResearchGapFrameworkAShare,
          desc: I18N.esg.preResearchGapFrameworkAShareDesc,
        },
        {
          value: 'hkex',
          label: I18N.esg.preResearchGapFrameworkHkex,
          desc: I18N.esg.preResearchGapFrameworkHkexDesc,
        },
        {
          value: 'eu_csrd',
          label: I18N.esg.preResearchGapFrameworkEuCsrd,
          desc: I18N.esg.preResearchGapFrameworkEuCsrdDesc,
        },
      ],
    },
    {
      key: 'disclosure',
      title: I18N.esg.preResearchGapGroupDisclosure,
      options: [
        {
          value: 'mof',
          label: I18N.esg.preResearchGapFrameworkMof,
          desc: I18N.esg.preResearchGapFrameworkMofDesc,
        },
        {
          value: 'issb',
          label: I18N.esg.preResearchGapFrameworkIssb,
          desc: I18N.esg.preResearchGapFrameworkIssbDesc,
        },
        {
          value: 'gri',
          label: I18N.esg.preResearchGapFrameworkGri,
          desc: I18N.esg.preResearchGapFrameworkGriDesc,
        },
      ],
    },
    {
      key: 'rating',
      title: I18N.esg.preResearchGapGroupRating,
      options: [
        {
          value: 'ecovadis',
          label: I18N.esg.preResearchGapFrameworkEv,
          desc: I18N.esg.preResearchGapFrameworkEvDesc,
        },
        {
          value: 'msci',
          label: I18N.esg.preResearchGapFrameworkMsci,
          desc: I18N.esg.preResearchGapFrameworkMsciDesc,
        },
        {
          value: 'cdp',
          label: I18N.esg.preResearchGapFrameworkCdp,
          desc: I18N.esg.preResearchGapFrameworkCdpDesc,
        },
        {
          value: 'sbti',
          label: I18N.esg.preResearchGapFrameworkSbti,
          desc: I18N.esg.preResearchGapFrameworkSbtiDesc,
        },
      ],
    },
  ];

  const toggleGapFramework = (fw: GapCompareFramework) => {
    const exists = selectedGapFrameworks.includes(fw);
    const next = exists
      ? selectedGapFrameworks.filter(item => item !== fw)
      : [...selectedGapFrameworks, fw];
    updateField('gapFrameworks', next);
  };

  const updateField = <K extends keyof PreResearchProject>(
    key: K,
    value: PreResearchProject[K],
  ) => {
    onChange({
      ...project,
      [key]: value,
    });
  };

  const appendSelfMaterial = (name: string, url?: string, size?: number) => {
    const lower = name.toLowerCase();
    let category: UploadedMaterialItem['category'] = 'org_doc';
    if (
      /(esg|可持续发展|可持續發展|社会责任|社會責任|csr|sustainability)/i.test(
        name,
      )
    ) {
      category = 'esg_report';
    } else if (
      lower.includes('annual') ||
      name.includes('年报') ||
      name.includes('年度报告') ||
      name.includes('年度報告')
    ) {
      category = 'annual_report';
    }
    const item: UploadedMaterialItem = {
      id: `mat-${uuid().slice(0, 8)}`,
      name,
      url,
      fileSize: size ? `${(size / 1024).toFixed(1)} KB` : '—',
      category,
      source: 'uploaded',
      status: 'done',
      uploadedAt: dayjs().format('YYYY-MM-DD'),
    };
    updateField('selfMaterials', [...project.selfMaterials, item]);
  };

  const handleRecommendDepartments = () => {
    const existingNames = new Set(project.departments.map(d => d.deptName));
    const toAppend = DEFAULT_DEPARTMENTS.filter(
      d => !existingNames.has(d.deptName),
    );
    const nextDepts =
      toAppend.length > 0
        ? [...project.departments, ...toAppend]
        : project.departments;
    const defaultSources: DepartmentSourceItem[] = [
      {
        id: 'src-official-site',
        type: 'url',
        title: `${project.companyName} 官网组织架构与公司治理专栏`,
        url: 'https://www.cninfo.com.cn/',
        addedAt: dayjs().format('YYYY-MM-DD'),
      },
      {
        id: 'src-annual-report',
        type: 'url',
        title: `${project.companyName} ${project.period} 年度报告（公司治理与部门职责章节）`,
        url: 'https://www.sse.com.cn/',
        addedAt: dayjs().format('YYYY-MM-DD'),
      },
    ];
    const existingSources = project.departmentSources || [];
    const existingSourceIds = new Set(existingSources.map(s => s.id));
    const nextSources = [
      ...existingSources,
      ...defaultSources.filter(s => !existingSourceIds.has(s.id)),
    ];
    onChange({
      ...project,
      departments: nextDepts,
      departmentSources: nextSources,
    });
    Toast('success', I18N.esg.preResearchInterviewRecommendDeptsTip);
  };

  const handleConfirmUploadDeptFiles = () => {
    if (pendingDeptFiles.length === 0) {
      Toast('warn', I18N.esg.preResearchInterviewUploadEmptyWarn);
      return;
    }
    const parsedExtras: DepartmentDutyItem[] = [
      {
        id: 'dept-fin',
        deptCode: 'FIN',
        deptName: '财务与内控部',
        pillars: ['G'],
        topics: ['财务重要性与气候风险评估', '研发与环保资本开支'],
        dutySummary:
          '配合评估气候与ESG议题财务影响、核实绿色技改与研发投入台账及内控合规',
      },
      {
        id: 'dept-ops',
        deptCode: 'OPS',
        deptName: '生产运营部',
        pillars: ['E', 'S'],
        topics: ['精益制造与节能降耗', '产线安全与职业健康'],
        dutySummary:
          '统筹各基地生产排程与技改落地、提供单位产值能耗与良率改进案例',
      },
    ];
    const candidates = [...DEFAULT_DEPARTMENTS, ...parsedExtras];
    const existingNames = new Set(project.departments.map(d => d.deptName));
    const toAppend = candidates.filter(d => !existingNames.has(d.deptName));
    const nextDepts =
      toAppend.length > 0
        ? [...project.departments, ...toAppend]
        : project.departments;
    const uploadedSources: DepartmentSourceItem[] = pendingDeptFiles.map(
      file => ({
        id: `src-file-${uuid().slice(0, 8)}`,
        type: 'file',
        title: file.name,
        fileSize: file.size ? `${(file.size / 1024).toFixed(1)} KB` : undefined,
        addedAt: dayjs().format('YYYY-MM-DD'),
      }),
    );
    const existingSources = project.departmentSources || [];
    const existingFileNames = new Set(
      existingSources.filter(s => s.type === 'file').map(s => s.title),
    );
    const nextSources = [
      ...existingSources,
      ...uploadedSources.filter(s => !existingFileNames.has(s.title)),
    ];
    onChange({
      ...project,
      departments: nextDepts,
      departmentSources: nextSources,
    });
    const firstFileName = pendingDeptFiles.map(f => f.name).join('、');
    setDeptUploadModalOpen(false);
    setPendingDeptFiles([]);
    Toast(
      'success',
      I18N.template(I18N.esg.preResearchInterviewUploadParseSuccess, {
        val1: firstFileName,
        val2: toAppend.length > 0 ? toAppend.length : nextDepts.length,
      }),
    );
  };

  const displayDeptSources: DepartmentSourceItem[] =
    project.departmentSources && project.departmentSources.length > 0
      ? project.departmentSources
      : project.departments.length > 0
      ? [
          {
            id: 'src-default-site',
            type: 'url',
            title: `${project.companyName} 官网组织架构与公司治理专栏`,
            url: 'https://www.cninfo.com.cn/',
            addedAt: dayjs().format('YYYY-MM-DD'),
          },
          ...project.selfMaterials.map(mat => ({
            id: `src-self-${mat.id}`,
            type: 'file' as const,
            title: mat.name,
            fileSize: mat.fileSize,
            addedAt: mat.uploadedAt,
          })),
        ]
      : [];

  const handleAddPeer = () => {
    const trimmedName = newPeerName.trim();
    if (!trimmedName) {
      Toast('warn', I18N.esg.preResearchAddPeer);
      return;
    }
    const peer: PeerCompanyItem = {
      id: `peer-${uuid().slice(0, 6)}`,
      name: trimmedName,
      tag: I18N.esg.preResearchDefaultPeerTagFallback,
      listingMarket: I18N.esg.preResearchDefaultPeerMarket,
      ratingSummary: '-',
      recommendReason: I18N.esg.preResearchManualAddReason,
    };
    const nextPeers = [...project.peers, peer];
    const nextCrawled = buildCrawledPeerReports(
      { period: project.period, peers: nextPeers },
      'done',
    );
    const reportMap = new Map(nextCrawled.map(item => [item.peerId, item]));
    const syncedPeers = nextPeers.map(item => {
      const report = reportMap.get(item.id);
      return report ? { ...item, reportFileName: report.fileName } : item;
    });
    onChange({
      ...project,
      peers: syncedPeers,
      crawledPeerReports: nextCrawled,
    });
    setNewPeerName('');
    setQueryingPeerIds(prev => [...prev, peer.id]);
    window.setTimeout(() => {
      setQueryingPeerIds(prev => prev.filter(id => id !== peer.id));
    }, 450);
    Toast(
      'success',
      I18N.template(I18N.esg.preResearchPeerAddedWithReportTip, {
        val1: trimmedName,
        val2: project.period,
      }),
    );
  };

  const handleRecommendPeers = () => {
    const recommended = buildRecommendedPeers(project);
    const existingNames = new Set(project.peers.map(p => p.name));
    const toAppend = recommended.filter(p => !existingNames.has(p.name));
    const nextPeers =
      toAppend.length > 0 ? [...project.peers, ...toAppend] : project.peers;
    const nextCrawled = buildCrawledPeerReports(
      { period: project.period, peers: nextPeers },
      'done',
    );
    const reportMap = new Map(nextCrawled.map(item => [item.peerId, item]));
    const syncedPeers = nextPeers.map(item => {
      const report = reportMap.get(item.id);
      return report ? { ...item, reportFileName: report.fileName } : item;
    });
    onChange({
      ...project,
      peers: syncedPeers,
      crawledPeerReports: nextCrawled,
    });
    const appendedIds = toAppend.map(item => item.id);
    if (appendedIds.length > 0) {
      setQueryingPeerIds(prev =>
        Array.from(new Set([...prev, ...appendedIds])),
      );
      window.setTimeout(() => {
        setQueryingPeerIds(prev =>
          prev.filter(id => !appendedIds.includes(id)),
        );
      }, 450);
    }
    Toast('success', I18N.esg.preResearchAiRecommendPeersTip);
  };

  const handleRemovePeer = (peerId: string) => {
    const nextPeers = project.peers.filter(p => p.id !== peerId);
    const nextCrawled = (project.crawledPeerReports || []).filter(
      item => item.peerId !== peerId,
    );
    onChange({
      ...project,
      peers: nextPeers,
      crawledPeerReports: nextCrawled,
    });
  };

  const crawledReportByPeerId = new Map<string, CrawledPeerReportItem>(
    buildCrawledPeerReports(
      { period: project.period, peers: project.peers },
      'done',
    ).map(item => [item.peerId, item]),
  );
  (project.crawledPeerReports || []).forEach(item => {
    crawledReportByPeerId.set(item.peerId, item);
  });

  const defaultReasonByPeerId = new Map<string, string>(
    buildRecommendedPeers(project).map(item => [
      item.id,
      item.recommendReason || '',
    ]),
  );

  const peerColumns: ColumnsType<PeerCompanyItem> = [
    {
      title: I18N.esg.preResearchCompanyName,
      dataIndex: 'name',
      width: 240,
      render: (_, record) => (
        <div className={styles.peerCompanyCell}>
          <span className={styles.peerName}>{record.name}</span>
          <div className={styles.peerMeta}>
            <Tag color='geekblue'>{record.tag}</Tag>
            {record.ratingSummary && record.ratingSummary !== '-' && (
              <span>{record.ratingSummary}</span>
            )}
          </div>
        </div>
      ),
    },
    {
      title: I18N.esg.preResearchRecommendReasonCol,
      dataIndex: 'recommendReason',
      render: (_, record) => (
        <div className={styles.recommendReasonText}>
          {record.recommendReason ||
            defaultReasonByPeerId.get(record.id) ||
            I18N.esg.preResearchManualAddReason}
        </div>
      ),
    },
    {
      title: I18N.esg.preResearchEsgReportCol,
      dataIndex: 'reportFileName',
      width: 260,
      render: (_, record) => {
        const crawled = crawledReportByPeerId.get(record.id);
        const fileName = crawled?.fileName || record.reportFileName || '-';
        const isQuerying =
          queryingPeerIds.includes(record.id) || crawled?.status === 'crawling';
        return (
          <div className={styles.reportCell}>
            <FilePdfOutlined className={styles.pdfIcon} />
            <span className={styles.reportFileName}>{fileName}</span>
            {isQuerying && (
              <Tag icon={<SyncOutlined spin />} color='processing'>
                {I18N.esg.preResearchCrawlingTag}
              </Tag>
            )}
          </div>
        );
      },
    },
    {
      title: I18N.esg.preResearchActionCol,
      width: 72,
      align: 'center',
      render: (_, record) => (
        <Button
          type='text'
          danger
          size='small'
          icon={<DeleteOutlined />}
          onClick={() => handleRemovePeer(record.id)}
        />
      ),
    },
  ];

  const deptColumns: ColumnsType<DepartmentDutyItem> = [
    {
      title: I18N.esg.preResearchDeptCol,
      dataIndex: 'deptName',
      width: 200,
      render: (_, record) => (
        <span className={styles.peerName}>{record.deptName}</span>
      ),
    },
    {
      title: I18N.esg.preResearchInterviewDutyCol,
      dataIndex: 'dutySummary',
      render: (_, record) => (
        <div className={styles.recommendReasonText}>{record.dutySummary}</div>
      ),
    },
    {
      title: I18N.esg.preResearchActionCol,
      width: 72,
      align: 'center',
      render: (_, record) => (
        <Button
          type='text'
          danger
          size='small'
          icon={<DeleteOutlined />}
          onClick={() =>
            updateField(
              'departments',
              project.departments.filter(d => d.id !== record.id),
            )
          }
        />
      ),
    },
  ];

  return (
    <div className={styles.wrapper}>
      {has('gapCompare') && (
        <div className={styles.gapCompareSection}>
          {gapFrameworkGroups.map(group => (
            <div key={group.key} className={styles.gapFrameworkGroup}>
              <div className={styles.gapFrameworkGroupTitle}>{group.title}</div>
              <div className={styles.gapFrameworkGrid}>
                {group.options.map(opt => {
                  const checked = selectedGapFrameworks.includes(opt.value);
                  return (
                    <div
                      key={opt.value}
                      className={
                        checked
                          ? styles.gapFrameworkCardActive
                          : styles.gapFrameworkCard
                      }
                      onClick={() => toggleGapFramework(opt.value)}
                    >
                      <div className={styles.gapFrameworkHead}>
                        <Checkbox
                          checked={checked}
                          onClick={e => e.stopPropagation()}
                          onChange={() => toggleGapFramework(opt.value)}
                        />
                        <span className={styles.gapFrameworkTitle}>
                          {opt.label}
                        </span>
                      </div>
                      <div className={styles.gapFrameworkDesc}>{opt.desc}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {(has('self') || has('reg')) && (
        <div
          className={
            has('self') && has('reg') ? styles.topGrid : styles.singleCol
          }
        >
          {has('self') && (
            <div
              className={
                has('gapCompare')
                  ? styles.subSectionWithDivider
                  : styles.subSection
              }
            >
              <div className={styles.subSectionHeader}>
                <div className={styles.subSectionTitleGroup}>
                  <span className={styles.subSectionTitle}>
                    {I18N.esg.preResearchLookSelf}
                  </span>
                  <span className={styles.subSectionMeta}>
                    {I18N.template(I18N.esg.preResearchSelfFileCount, {
                      val1: project.selfMaterials.length,
                    })}
                  </span>
                </div>
                <Upload
                  name='file'
                  multiple
                  showUploadList={false}
                  accept={ACCEPT_FILES}
                  action={`${
                    process.env.REACT_APP_API_URL || ''
                  }/file/file/uploadImg`}
                  beforeUpload={file => {
                    if (
                      isEsgMockModeEnabled() ||
                      !process.env.REACT_APP_API_URL
                    ) {
                      appendSelfMaterial(file.name, undefined, file.size);
                      return false;
                    }
                    return true;
                  }}
                  onChange={({ file }) => {
                    if (file.status === 'done') {
                      const url = (file.response as { data?: string })?.data;
                      appendSelfMaterial(file.name, url, file.size);
                    } else if (file.status === 'error') {
                      appendSelfMaterial(file.name, undefined, file.size);
                    }
                  }}
                >
                  <Button size='small' icon={<UploadOutlined />}>
                    {I18N.esg.preResearchUploadSelfFile}
                  </Button>
                </Upload>
              </div>
              {project.selfMaterials.length === 0 ? (
                <div className={styles.peerEmptyHint}>
                  {I18N.esg.preResearchSelfMaterialsEmptyTip}
                </div>
              ) : (
                <div className={styles.fileTags}>
                  {project.selfMaterials.map(mat => {
                    const isCrawling = mat.status === 'crawling';
                    const isCrawled = mat.source === 'crawled';
                    let tagIcon: ReactNode;
                    let tagColor = 'cyan';
                    let tagLabel = `${mat.name} (${mat.fileSize || '—'})`;
                    if (isCrawling) {
                      tagIcon = <SyncOutlined spin />;
                      tagColor = 'processing';
                      tagLabel = `${I18N.esg.preResearchSelfCrawlingBadge}：${mat.name}`;
                    } else if (isCrawled) {
                      tagIcon = <RobotOutlined />;
                      tagColor = 'geekblue';
                      tagLabel = `[${I18N.esg.preResearchSelfCrawledBadge}] ${
                        mat.name
                      } (${mat.fileSize || '—'})`;
                    }
                    return (
                      <Tag
                        key={mat.id}
                        closable={!isCrawling}
                        icon={tagIcon}
                        color={tagColor}
                        onClose={() =>
                          updateField(
                            'selfMaterials',
                            project.selfMaterials.filter(m => m.id !== mat.id),
                          )
                        }
                      >
                        {tagLabel}
                      </Tag>
                    );
                  })}
                </div>
              )}
              {has('clues') && (
                <>
                  <div className={styles.fieldGroup}>
                    <div className={styles.fieldLabel}>
                      {I18N.esg.preResearchAnnualClues}
                    </div>
                    <Input.TextArea
                      value={project.annualReportClues}
                      autoSize={{ minRows: 2, maxRows: 4 }}
                      onChange={e =>
                        updateField('annualReportClues', e.target.value)
                      }
                    />
                  </div>
                  <div className={styles.fieldGroup}>
                    <div className={styles.fieldLabel}>
                      {I18N.esg.preResearchWebsiteClues}
                    </div>
                    <Input.TextArea
                      value={project.websiteHighlights}
                      autoSize={{ minRows: 2, maxRows: 4 }}
                      onChange={e =>
                        updateField('websiteHighlights', e.target.value)
                      }
                    />
                  </div>
                </>
              )}
            </div>
          )}

          {has('reg') && (
            <Card size='small' title={I18N.esg.preResearchLookReg}>
              <div className={styles.fieldGroup}>
                <div className={styles.fieldLabel}>
                  {I18N.esg.referenceStandards}
                </div>
                <Select
                  mode='multiple'
                  style={{ width: '100%' }}
                  value={project.standards}
                  options={DEFAULT_STANDARD_OPTIONS.map(s => ({
                    label: s,
                    value: s,
                  }))}
                  onChange={vals => updateField('standards', vals)}
                />
              </div>
              <div className={styles.fieldGroup}>
                <div className={styles.fieldLabel}>{I18N.esg.esgRating}</div>
                <Select
                  mode='multiple'
                  style={{ width: '100%' }}
                  value={project.ratings}
                  options={DEFAULT_RATING_OPTIONS.map(r => ({
                    label: r,
                    value: r,
                  }))}
                  onChange={vals => updateField('ratings', vals)}
                />
              </div>
              {onGenerateAll && (
                <div className={styles.generateBanner}>
                  <Button
                    type='primary'
                    loading={generating}
                    onClick={onGenerateAll}
                  >
                    {I18N.esg.preResearchGenerateAll}
                  </Button>
                </div>
              )}
            </Card>
          )}
        </div>
      )}

      {has('peer') && (
        <div className={styles.peerSection}>
          <div className={styles.peerAddBar}>
            <Input
              value={newPeerName}
              onChange={e => setNewPeerName(e.target.value)}
              onPressEnter={handleAddPeer}
              placeholder={I18N.esg.preResearchCompanyName}
              style={{ width: 220 }}
            />
            <Button icon={<PlusOutlined />} onClick={handleAddPeer}>
              {I18N.esg.preResearchAddPeer}
            </Button>
            <Button icon={<RobotOutlined />} onClick={handleRecommendPeers}>
              {I18N.esg.preResearchAiRecommendPeersBtn}
            </Button>
          </div>
          {project.peers.length === 0 ? (
            <div className={styles.peerEmptyHint}>
              {I18N.esg.preResearchPeersEmptyTip}
            </div>
          ) : (
            <Table
              rowKey='id'
              size='small'
              pagination={false}
              columns={peerColumns}
              dataSource={project.peers}
            />
          )}
        </div>
      )}

      {has('dept') && (
        <div className={styles.peerSection}>
          <div className={styles.peerAddBar}>
            <Button
              icon={<RobotOutlined />}
              onClick={handleRecommendDepartments}
            >
              {I18N.esg.preResearchInterviewRecommendDeptsBtn}
            </Button>
            <Button
              icon={<UploadOutlined />}
              onClick={() => {
                setPendingDeptFiles([]);
                setDeptUploadModalOpen(true);
              }}
            >
              {I18N.esg.preResearchInterviewUploadParseBtn}
            </Button>
          </div>
          {project.departments.length === 0 ? (
            <div className={styles.peerEmptyHint}>
              {I18N.esg.preResearchInterviewDeptsEmptyTip}
            </div>
          ) : (
            <Table
              rowKey='id'
              size='small'
              pagination={false}
              columns={deptColumns}
              dataSource={project.departments}
            />
          )}
          {displayDeptSources.length > 0 && (
            <div className={styles.deptSourcesBox}>
              <div className={styles.deptSourcesTitle}>
                {I18N.esg.preResearchInterviewSourcesTitle}
              </div>
              <div className={styles.deptSourceList}>
                {displayDeptSources.map(src => (
                  <div key={src.id} className={styles.deptSourceItem}>
                    {src.type === 'url' ? (
                      <LinkOutlined className={styles.deptSourceIcon} />
                    ) : (
                      <FileTextOutlined className={styles.deptSourceIcon} />
                    )}
                    <span className={styles.deptSourceType}>
                      {src.type === 'url'
                        ? I18N.esg.preResearchInterviewSourceTypeUrl
                        : I18N.esg.preResearchInterviewSourceTypeFile}
                    </span>
                    {src.url ? (
                      <a
                        className={styles.deptSourceLink}
                        href={src.url}
                        target='_blank'
                        rel='noreferrer'
                      >
                        {`${src.title} (${src.url})`}
                      </a>
                    ) : (
                      <span className={styles.deptSourceText}>
                        {src.fileSize
                          ? `${src.title} (${src.fileSize})`
                          : src.title}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
          <Modal
            title={I18N.esg.preResearchInterviewUploadModalTitle}
            open={deptUploadModalOpen}
            okText={I18N.esg.preResearchInterviewUploadConfirmBtn}
            onOk={handleConfirmUploadDeptFiles}
            onCancel={() => {
              setDeptUploadModalOpen(false);
              setPendingDeptFiles([]);
            }}
            destroyOnClose
          >
            <Upload.Dragger
              multiple
              accept={ACCEPT_FILES}
              fileList={pendingDeptFiles}
              beforeUpload={file => {
                setPendingDeptFiles(prev => [...prev, file]);
                return false;
              }}
              onRemove={file => {
                setPendingDeptFiles(prev =>
                  prev.filter(item => item.uid !== file.uid),
                );
              }}
            >
              <p className='ant-upload-drag-icon'>
                <InboxOutlined />
              </p>
              <p className='ant-upload-text'>
                {I18N.esg.preResearchInterviewUploadDragText}
              </p>
              <p className='ant-upload-hint'>
                {I18N.esg.preResearchInterviewUploadDragHint}
              </p>
            </Upload.Dragger>
          </Modal>
        </div>
      )}

      {has('clues') && !has('self') && (
        <div
          className={
            has('dept') ? styles.subSectionWithDivider : styles.subSection
          }
        >
          <div className={styles.subSectionHeader}>
            <span className={styles.subSectionTitle}>
              {I18N.esg.preResearchCluesSummary}
            </span>
          </div>
          <div className={styles.cluesGrid}>
            <div className={styles.fieldGroup}>
              <div className={styles.fieldLabel}>
                {I18N.esg.preResearchAnnualClues}
              </div>
              <Input.TextArea
                value={project.annualReportClues}
                autoSize={{ minRows: 2, maxRows: 4 }}
                onChange={e => updateField('annualReportClues', e.target.value)}
              />
            </div>
            <div className={styles.fieldGroup}>
              <div className={styles.fieldLabel}>
                {I18N.esg.preResearchWebsiteClues}
              </div>
              <Input.TextArea
                value={project.websiteHighlights}
                autoSize={{ minRows: 2, maxRows: 4 }}
                onChange={e => updateField('websiteHighlights', e.target.value)}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
