import { DownloadOutlined, MessageOutlined } from '@ant-design/icons';
import I18N from '@src/lang/I18N';
import { Button, Empty, Spin, Switch, Table, Tag } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { FC, useMemo, useState } from 'react';

import {
  exportPeerBenchmarkDatasetExcel,
  exportPeerBenchmarkDatasetWord,
} from './exportUtils';
import styles from './index.module.less';
import type { BenchmarkRowItem, PeerBenchmarkDataset } from './types';

export interface IPeerBenchmarkMatrixProps {
  dataset: PeerBenchmarkDataset;
  generating?: boolean;
  mobile?: boolean;
  showWordExport?: boolean;
  askActionLabel?: string;
  onAskRow?: (row: BenchmarkRowItem) => void;
  onExportExcel?: () => void;
  onExportWord?: () => void;
}

export const PeerBenchmarkMatrix: FC<IPeerBenchmarkMatrixProps> = ({
  dataset,
  generating = false,
  mobile = false,
  showWordExport = false,
  askActionLabel,
  onAskRow,
  onExportExcel,
  onExportWord,
}) => {
  const [blindOnly, setBlindOnly] = useState(false);

  const visibleRows = useMemo(
    () =>
      blindOnly
        ? dataset.benchmarkRows.filter(row => row.isPeerBlindSpot)
        : dataset.benchmarkRows,
    [dataset.benchmarkRows, blindOnly],
  );

  const groupedMobileRows = useMemo(() => {
    const groups = new Map<string, BenchmarkRowItem[]>();
    visibleRows.forEach(row => {
      const key =
        row.dimensionGroup || I18N.esg.preResearchModuleBenchmarkShort;
      const list = groups.get(key) || [];
      list.push(row);
      groups.set(key, list);
    });
    return Array.from(groups.entries());
  }, [visibleRows]);

  const columns: ColumnsType<BenchmarkRowItem> = [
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
      title: dataset.companyName,
      dataIndex: 'selfValue',
      width: 190,
      render: (_, record) => (
        <div className={styles.peerVal}>{record.selfValue || '-'}</div>
      ),
    },
    ...dataset.peers.map(peer => ({
      title: (
        <div>
          <div>{peer.name}</div>
          {peer.ratingSummary ? (
            <div className={styles.peerTag}>{peer.ratingSummary}</div>
          ) : null}
        </div>
      ),
      dataIndex: peer.id,
      width: 190,
      render: (_: unknown, record: BenchmarkRowItem) => (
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
        <div>
          <div className={styles.peerVal}>{record.aiDiagnosis || '-'}</div>
          {onAskRow && askActionLabel ? (
            <Button
              className={styles.askButton}
              type='link'
              size='small'
              icon={<MessageOutlined />}
              onClick={() => onAskRow(record)}
            >
              {askActionLabel}
            </Button>
          ) : null}
        </div>
      ),
    },
  ];

  const handleExportExcel = () => {
    if (onExportExcel) {
      onExportExcel();
      return;
    }
    exportPeerBenchmarkDatasetExcel(dataset);
  };

  const handleExportWord = () => {
    if (onExportWord) {
      onExportWord();
      return;
    }
    exportPeerBenchmarkDatasetWord(dataset);
  };

  if (generating && dataset.benchmarkRows.length === 0) {
    return (
      <div className={styles.wrapper}>
        <div className={styles.emptyPanel}>
          <Spin
            tip={I18N.template(I18N.esg.preResearchCrawlingProgressTip, {
              val1: dataset.period,
            })}
          >
            <div style={{ height: 80 }} />
          </Spin>
        </div>
      </div>
    );
  }

  if (dataset.benchmarkRows.length === 0) {
    return (
      <div className={styles.wrapper}>
        <div className={styles.emptyPanel}>
          <Empty description={I18N.esg.preResearchBenchmarkEmptyTip} />
        </div>
      </div>
    );
  }

  return (
    <div className={styles.wrapper}>
      <div className={styles.toolbar}>
        <div className={styles.switchWrap}>
          <Switch checked={blindOnly} onChange={setBlindOnly} />
          <span>{I18N.esg.preResearchBlindSpotOnly}</span>
        </div>
        <div className={styles.actions}>
          <Button icon={<DownloadOutlined />} onClick={handleExportExcel}>
            {I18N.esg.preResearchExportExcel}
          </Button>
          {showWordExport ? (
            <Button icon={<DownloadOutlined />} onClick={handleExportWord}>
              {I18N.esg.preResearchExportWord}
            </Button>
          ) : null}
        </div>
      </div>

      {mobile ? (
        <div className={styles.mobileGroups}>
          {groupedMobileRows.map(([groupName, rows]) => (
            <div key={groupName} className={styles.mobileGroupCard}>
              <div className={styles.mobileGroupHeader}>{groupName}</div>
              <div className={styles.mobileRowList}>
                {rows.map(row => (
                  <div key={row.id} className={styles.mobileRowItem}>
                    <div className={styles.mobileRowHead}>
                      <div className={styles.metricName}>{row.metricName}</div>
                      {row.isPeerBlindSpot ? (
                        <Tag color='error'>
                          {I18N.esg.preResearchBlindSpotTag}
                        </Tag>
                      ) : null}
                    </div>
                    <div className={styles.mobileMetricBlock}>
                      <div className={styles.mobileFieldLabel}>
                        {dataset.companyName}
                      </div>
                      <div className={styles.peerVal}>
                        {row.selfValue || '-'}
                      </div>
                    </div>
                    {dataset.peers.map(peer => (
                      <div key={peer.id} className={styles.mobileMetricBlock}>
                        <div className={styles.mobileFieldLabel}>
                          {peer.name}
                          {peer.ratingSummary ? ` · ${peer.ratingSummary}` : ''}
                        </div>
                        <div className={styles.peerVal}>
                          {row.peerValues[peer.id] || '-'}
                        </div>
                      </div>
                    ))}
                    <div className={styles.mobileDiagnosisBlock}>
                      <div className={styles.mobileFieldLabel}>
                        {I18N.esg.analysisResults}
                      </div>
                      <div className={styles.peerVal}>
                        {row.aiDiagnosis || '-'}
                      </div>
                      {onAskRow && askActionLabel ? (
                        <Button
                          className={styles.askButton}
                          type='link'
                          size='small'
                          icon={<MessageOutlined />}
                          onClick={() => onAskRow(row)}
                        >
                          {askActionLabel}
                        </Button>
                      ) : null}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <Table
          rowKey='id'
          columns={columns}
          dataSource={visibleRows}
          pagination={false}
          scroll={{ x: Math.max(920, 660 + dataset.peers.length * 190) }}
        />
      )}
    </div>
  );
};

export default PeerBenchmarkMatrix;
