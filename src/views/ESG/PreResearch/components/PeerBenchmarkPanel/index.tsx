import {
  CheckCircleOutlined,
  CheckOutlined,
  DownloadOutlined,
  FilePdfOutlined,
  FileWordOutlined,
  SyncOutlined,
} from '@ant-design/icons';
import I18N from '@src/lang/I18N';
import { Button, Card, Empty, Input, Spin, Switch, Table, Tag } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { FC, useMemo, useState } from 'react';

import styles from './index.module.less';
import {
  exportPeerBenchmarkExcel,
  exportPeerBenchmarkWord,
} from '../../exportUtils';
import {
  HighlightCaseItem,
  PeerBenchmarkRow,
  PreResearchProject,
} from '../../types';

export interface IPeerBenchmarkPanelProps {
  project: PreResearchProject;
  generating?: boolean;
  onChangeRows: (rows: PeerBenchmarkRow[]) => void;
  onChangeCases: (cases: HighlightCaseItem[]) => void;
}

export const PeerBenchmarkPanel: FC<IPeerBenchmarkPanelProps> = ({
  project,
  generating = false,
  onChangeRows,
  onChangeCases,
}) => {
  const [blindOnly, setBlindOnly] = useState(false);

  const activePeers = project.peers;
  const crawledReports = project.crawledPeerReports || [];

  const visibleRows = useMemo(
    () =>
      blindOnly
        ? project.benchmarkRows.filter(r => r.isPeerBlindSpot)
        : project.benchmarkRows,
    [project.benchmarkRows, blindOnly],
  );

  const updateRowDiagnosis = (rowId: string, aiDiagnosis: string) => {
    onChangeRows(
      project.benchmarkRows.map(r =>
        r.id === rowId ? { ...r, aiDiagnosis } : r,
      ),
    );
  };

  const updateSelfValue = (rowId: string, selfValue: string) => {
    onChangeRows(
      project.benchmarkRows.map(r =>
        r.id === rowId ? { ...r, selfValue } : r,
      ),
    );
  };

  const toggleCaseAdopted = (caseId: string) => {
    onChangeCases(
      project.highlightCases.map(c =>
        c.id === caseId ? { ...c, adoptedForReport: !c.adoptedForReport } : c,
      ),
    );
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
        <Input.TextArea
          size='small'
          autoSize={{ minRows: 2, maxRows: 4 }}
          value={record.selfValue}
          onChange={e => updateSelfValue(record.id, e.target.value)}
        />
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
        <Input.TextArea
          size='small'
          autoSize={{ minRows: 2, maxRows: 4 }}
          value={record.aiDiagnosis}
          onChange={e => updateRowDiagnosis(record.id, e.target.value)}
        />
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
        <div className={styles.materialsGrid}>
          {crawledReports.map(report => (
            <div key={report.id} className={styles.materialCard}>
              <div className={styles.materialHead}>
                <div className={styles.materialTitleWrap}>
                  <FilePdfOutlined className={styles.pdfIcon} />
                  <span className={styles.materialFileName}>
                    {report.fileName}
                  </span>
                </div>
                {report.status === 'crawling' ? (
                  <Tag icon={<SyncOutlined spin />} color='processing'>
                    {I18N.esg.preResearchCrawlingTag}
                  </Tag>
                ) : (
                  <Tag icon={<CheckCircleOutlined />} color='success'>
                    {I18N.esg.preResearchCrawledDoneTag}
                  </Tag>
                )}
              </div>
              <div className={styles.materialSub}>
                <span>{report.peerName}</span>
                <Tag color='cyan'>{report.reportYear}</Tag>
              </div>
              <div className={styles.materialMeta}>
                {I18N.template(I18N.esg.preResearchCrawledMeta, {
                  val1: report.source,
                  val2: report.pages,
                  val3: report.language,
                })}
              </div>
            </div>
          ))}
        </div>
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
              <Button
                type='primary'
                icon={<FileWordOutlined />}
                onClick={() => exportPeerBenchmarkWord(project)}
              >
                {I18N.esg.preResearchExportWord}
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

          <Card size='small' title={I18N.esg.preResearchHighlightPool}>
            <div className={styles.caseGrid}>
              {project.highlightCases.map(item => (
                <div
                  key={item.id}
                  className={
                    item.adoptedForReport
                      ? styles.caseCardAdopted
                      : styles.caseCard
                  }
                >
                  <div className={styles.caseHead}>
                    <Tag color='cyan'>{item.esgPillar}</Tag>
                    <span className={styles.casePeer}>{item.peerName}</span>
                  </div>
                  <div className={styles.caseTitle}>{item.title}</div>
                  <div className={styles.caseSummary}>{item.summary}</div>
                  <div className={styles.caseFooter}>
                    <Button
                      size='small'
                      type={item.adoptedForReport ? 'primary' : 'default'}
                      icon={
                        item.adoptedForReport ? <CheckOutlined /> : undefined
                      }
                      onClick={() => toggleCaseAdopted(item.id)}
                    >
                      {item.adoptedForReport
                        ? I18N.esg.preResearchAdoptedTag
                        : I18N.esg.preResearchAdoptBtn}
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </>
      )}
    </div>
  );
};
