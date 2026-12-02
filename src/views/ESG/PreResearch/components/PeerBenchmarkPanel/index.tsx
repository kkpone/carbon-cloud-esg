import { DownloadOutlined } from '@ant-design/icons';
import I18N from '@src/lang/I18N';
import { Button, Empty, Spin, Switch, Table, Tag } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { FC, useMemo, useState } from 'react';

import styles from './index.module.less';
import { exportPeerBenchmarkExcel } from '../../exportUtils';
import { PeerBenchmarkRow, PreResearchProject } from '../../types';

export interface IPeerBenchmarkPanelProps {
  project: PreResearchProject;
  generating?: boolean;
}

export const PeerBenchmarkPanel: FC<IPeerBenchmarkPanelProps> = ({
  project,
  generating = false,
}) => {
  const [blindOnly, setBlindOnly] = useState(false);

  const activePeers = project.peers;

  const visibleRows = useMemo(
    () =>
      blindOnly
        ? project.benchmarkRows.filter(r => r.isPeerBlindSpot)
        : project.benchmarkRows,
    [project.benchmarkRows, blindOnly],
  );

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

  return (
    <div className={styles.wrapper}>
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
        </>
      )}
    </div>
  );
};
