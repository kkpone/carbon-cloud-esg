import {
  CopyOutlined,
  DownloadOutlined,
  FilePdfOutlined,
  SyncOutlined,
} from '@ant-design/icons';
import I18N from '@src/lang/I18N';
import { Button, Card, Empty, Select, Spin, Switch, Table, Tag } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { FC, useMemo, useState } from 'react';

import { Toast } from '@/utils';
import { copyToClipboard } from '@/utils/clipboard';

import styles from './index.module.less';
import { exportPeerBenchmarkExcel } from '../../exportUtils';
import {
  CrawledPeerReportItem,
  HighlightCaseItem,
  PeerBenchmarkRow,
  PreResearchProject,
} from '../../types';

export interface IPeerBenchmarkPanelProps {
  project: PreResearchProject;
  generating?: boolean;
}

export const PeerBenchmarkPanel: FC<IPeerBenchmarkPanelProps> = ({
  project,
  generating = false,
}) => {
  const [blindOnly, setBlindOnly] = useState(false);
  const [selectedCaseCompany, setSelectedCaseCompany] = useState<string>('ALL');

  const activePeers = project.peers;
  const crawledReports = project.crawledPeerReports || [];

  const crawledColumns: ColumnsType<CrawledPeerReportItem> = [
    {
      title: I18N.esg.preResearchReportNameCol,
      dataIndex: 'fileName',
      render: (_, record) => (
        <div className={styles.materialTitleWrap}>
          <FilePdfOutlined className={styles.pdfIcon} />
          <span className={styles.materialFileName}>{record.fileName}</span>
          {record.status === 'crawling' && (
            <Tag icon={<SyncOutlined spin />} color='processing'>
              {I18N.esg.preResearchCrawlingTag}
            </Tag>
          )}
        </div>
      ),
    },
    {
      title: I18N.esg.preResearchCompanyCol,
      dataIndex: 'peerName',
      width: 240,
    },
  ];

  const visibleRows = useMemo(
    () =>
      blindOnly
        ? project.benchmarkRows.filter(r => r.isPeerBlindSpot)
        : project.benchmarkRows,
    [project.benchmarkRows, blindOnly],
  );

  const caseCompanyOptions = useMemo(() => {
    const names = Array.from(
      new Set(
        project.highlightCases.map(item => item.peerName).filter(Boolean),
      ),
    );
    return [
      { label: I18N.esg.preResearchAllCompanies, value: 'ALL' },
      ...names.map(name => ({ label: name, value: name })),
    ];
  }, [project.highlightCases]);

  const effectiveCaseCompany =
    selectedCaseCompany === 'ALL' ||
    caseCompanyOptions.some(opt => opt.value === selectedCaseCompany)
      ? selectedCaseCompany
      : 'ALL';

  const filteredCases = useMemo(
    () =>
      effectiveCaseCompany === 'ALL'
        ? project.highlightCases
        : project.highlightCases.filter(
            item => item.peerName === effectiveCaseCompany,
          ),
    [project.highlightCases, effectiveCaseCompany],
  );

  const handleCopyCase = (item: HighlightCaseItem) => {
    const textBlock = `[${item.peerName}][${item.esgPillar}] ${item.title}\n${item.summary}`;
    copyToClipboard(textBlock).then(() => {
      Toast('success', I18N.common.feedback.copySuccess);
    });
  };

  const columns: ColumnsType<PeerBenchmarkRow> = [
    {
      title: I18N.esg.preResearchModuleBenchmarkShort,
      dataIndex: 'metricName',
      width: 210,
      fixed: 'left',
      render: (_, record) => (
        <div>
          <div className={styles.dimGroup}>{record.dimensionGroup}</div>
          <div className={styles.metricName}>{record.metricName}</div>
          {record.isPeerBlindSpot && (
            <Tag color='error' style={{ marginTop: 6 }}>
              {I18N.esg.preResearchBlindSpotTag}
            </Tag>
          )}
        </div>
      ),
    },
    {
      title: project.companyName,
      dataIndex: 'selfValue',
      width: 190,
      render: (_, record) => (
        <div className={styles.peerVal}>{record.selfValue || '-'}</div>
      ),
    },
    ...activePeers.map(peer => ({
      title: (
        <div>
          <div>{peer.name}</div>
          <div className={styles.peerTag}>{peer.ratingSummary}</div>
        </div>
      ),
      dataIndex: peer.id,
      width: 190,
      render: (_: unknown, record: PeerBenchmarkRow) => (
        <div className={styles.peerVal}>
          {record.peerValues[peer.id] || '-'}
        </div>
      ),
    })),
    {
      title: I18N.esg.analysisResults,
      dataIndex: 'aiDiagnosis',
      width: 260,
      render: (_, record) => (
        <div className={styles.peerVal}>{record.aiDiagnosis || '-'}</div>
      ),
    },
  ];

  const materialsSection = (
    <Card
      size='small'
      title={I18N.esg.preResearchCrawledMaterialsTitle}
      extra={
        crawledReports.length > 0 ? (
          <span className={styles.materialsSummary}>
            {I18N.template(I18N.esg.preResearchCrawledMaterialsCount, {
              val1: crawledReports.length,
              val2: project.period,
            })}
          </span>
        ) : null
      }
    >
      {crawledReports.length === 0 ? (
        <div className={styles.materialsEmpty}>
          {I18N.template(I18N.esg.preResearchCrawledMaterialsEmpty, {
            val1: project.period,
          })}
        </div>
      ) : (
        <Table
          rowKey='id'
          size='small'
          pagination={false}
          columns={crawledColumns}
          dataSource={crawledReports}
        />
      )}
    </Card>
  );

  return (
    <div className={styles.wrapper}>
      {materialsSection}
      {generating && project.benchmarkRows.length === 0 ? (
        <div className={styles.emptyPanel}>
          <Spin
            tip={I18N.template(I18N.esg.preResearchCrawlingProgressTip, {
              val1: project.period,
            })}
          >
            <div style={{ height: 80 }} />
          </Spin>
        </div>
      ) : project.benchmarkRows.length === 0 ? (
        <div className={styles.emptyPanel}>
          <Empty description={I18N.esg.preResearchBenchmarkEmptyTip} />
        </div>
      ) : (
        <>
          <div className={styles.toolbar}>
            <div className={styles.switchWrap}>
              <Switch checked={blindOnly} onChange={setBlindOnly} />
              <span>{I18N.esg.preResearchBlindSpotOnly}</span>
            </div>
            <div className={styles.actions}>
              <Button
                icon={<DownloadOutlined />}
                onClick={() => exportPeerBenchmarkExcel(project)}
              >
                {I18N.esg.preResearchExportExcel}
              </Button>
            </div>
          </div>

          <Table
            rowKey='id'
            columns={columns}
            dataSource={visibleRows}
            pagination={false}
            scroll={{ x: 1150 }}
          />

          <Card
            size='small'
            title={I18N.esg.preResearchHighlightPool}
            extra={
              caseCompanyOptions.length > 1 ? (
                <Select
                  size='small'
                  value={effectiveCaseCompany}
                  onChange={setSelectedCaseCompany}
                  options={caseCompanyOptions}
                  style={{ width: 200 }}
                />
              ) : null
            }
          >
            {filteredCases.length === 0 ? (
              <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />
            ) : (
              <div className={styles.caseGrid}>
                {filteredCases.map(item => (
                  <div key={item.id} className={styles.caseCard}>
                    <div className={styles.caseCompanyRow}>
                      <Tag color='cyan'>{item.esgPillar}</Tag>
                      <span className={styles.caseCompanyName}>
                        {item.peerName}
                      </span>
                    </div>
                    <div className={styles.caseTitle}>{item.title}</div>
                    <div className={styles.caseSummary}>{item.summary}</div>
                    <div className={styles.caseFooter}>
                      <Button
                        size='small'
                        icon={<CopyOutlined />}
                        onClick={() => handleCopyCase(item)}
                      >
                        {I18N.common.shared.copy}
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </>
      )}
    </div>
  );
};
