import {
  DeleteOutlined,
  FilePdfOutlined,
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
  Select,
  Table,
  Tag,
  Upload,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import dayjs from 'dayjs';
import { FC, useState } from 'react';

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
  EsgPillar,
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
  const [newDeptName, setNewDeptName] = useState('');

  const pillarTagColor: Record<EsgPillar, string> = {
    E: 'green',
    S: 'blue',
    G: 'purple',
  };

  const selectedGapFrameworks: GapCompareFramework[] =
    project.gapFrameworks || [];

  const gapFrameworkOptions: {
    value: GapCompareFramework;
    label: string;
    desc: string;
  }[] = [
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
      value: 'ecovadis',
      label: I18N.esg.preResearchGapFrameworkEv,
      desc: I18N.esg.preResearchGapFrameworkEvDesc,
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
    let category: UploadedMaterialItem['category'] = 'esg_report';
    if (lower.includes('annual') || /\b20\d{2}.*report/i.test(name)) {
      category = 'annual_report';
    } else if (lower.includes('org') || lower.includes('.xls')) {
      category = 'org_doc';
    }
    const item: UploadedMaterialItem = {
      id: `mat-${uuid().slice(0, 8)}`,
      name,
      url,
      fileSize: size ? `${(size / 1024).toFixed(1)} KB` : '—',
      category,
      uploadedAt: dayjs().format('YYYY-MM-DD'),
    };
    updateField('selfMaterials', [...project.selfMaterials, item]);
  };

  const handleAddDepartment = () => {
    const trimmedName = newDeptName.trim();
    if (!trimmedName) {
      Toast('warn', I18N.esg.preResearchInterviewDeptPlaceholder);
      return;
    }
    if (project.departments.some(d => d.deptName === trimmedName)) {
      Toast(
        'warn',
        I18N.template(I18N.esg.preResearchInterviewDeptExistsTip, {
          val1: trimmedName,
        }),
      );
      return;
    }
    const nextDept: DepartmentDutyItem = {
      id: `dept-${uuid().slice(0, 6)}`,
      deptCode: `D${project.departments.length + 1}`,
      deptName: trimmedName,
      pillars: ['S'],
      topics: [I18N.esg.preResearchDefaultDeptTopic],
      dutySummary: I18N.esg.preResearchDefaultDeptDuty,
    };
    updateField('departments', [...project.departments, nextDept]);
    setNewDeptName('');
    Toast(
      'success',
      I18N.template(I18N.esg.preResearchInterviewDeptAddedTip, {
        val1: trimmedName,
      }),
    );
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
    updateField('departments', nextDepts);
    Toast('success', I18N.esg.preResearchInterviewRecommendDeptsTip);
  };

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
        <div className={styles.peerCompanyCell}>
          <span className={styles.peerName}>{record.deptName}</span>
          {record.contactRole && (
            <span className={styles.deptContactRole}>{record.contactRole}</span>
          )}
        </div>
      ),
    },
    {
      title: I18N.esg.preResearchFilterPillar,
      dataIndex: 'pillars',
      width: 130,
      render: (_, record) => (
        <div className={styles.pillarTagRow}>
          {record.pillars.map(p => (
            <Tag key={p} color={pillarTagColor[p]}>
              {p}
            </Tag>
          ))}
        </div>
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
          <div className={styles.gapFrameworkGrid}>
            {gapFrameworkOptions.map(opt => {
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
                  {project.selfMaterials.map(mat => (
                    <Tag
                      key={mat.id}
                      closable
                      color='cyan'
                      onClose={() =>
                        updateField(
                          'selfMaterials',
                          project.selfMaterials.filter(m => m.id !== mat.id),
                        )
                      }
                    >
                      {`${mat.name} (${mat.fileSize || '—'})`}
                    </Tag>
                  ))}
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
            <Input
              value={newDeptName}
              onChange={e => setNewDeptName(e.target.value)}
              onPressEnter={handleAddDepartment}
              placeholder={I18N.esg.preResearchInterviewDeptPlaceholder}
              style={{ width: 220 }}
            />
            <Button icon={<PlusOutlined />} onClick={handleAddDepartment}>
              {I18N.esg.preResearchAddDept}
            </Button>
            <Button
              icon={<RobotOutlined />}
              onClick={handleRecommendDepartments}
            >
              {I18N.esg.preResearchInterviewRecommendDeptsBtn}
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
