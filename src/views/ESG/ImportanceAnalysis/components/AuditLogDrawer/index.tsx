import { DownloadOutlined, HistoryOutlined } from '@ant-design/icons';
import I18N from '@src/lang/I18N';
import { Button, Drawer, Empty, Tag, Timeline } from 'antd';
import { FC } from 'react';

import styles from './index.module.less';
import { exportPhase1WorkpaperExcel } from '../../phase1/exportUtils';
import { getDisclosureLabel } from '../../phase1/rules';
import { Phase1AnalysisProject } from '../../phase1/types';

interface AuditLogDrawerProps {
  open: boolean;
  project: Phase1AnalysisProject;
  onClose: () => void;
}

export const AuditLogDrawer: FC<AuditLogDrawerProps> = ({
  open,
  project,
  onClose,
}) => (
  <Drawer
    open={open}
    width={540}
    title={
      <div className={styles.drawerTitle}>
        <HistoryOutlined />
        <span>{I18N.esg.phase1AuditDrawerTitle}</span>
        {project.approvedVersion && (
          <Tag color='green'>{project.approvedVersion}</Tag>
        )}
      </div>
    }
    extra={
      <Button
        size='small'
        type='primary'
        icon={<DownloadOutlined />}
        onClick={() => exportPhase1WorkpaperExcel(project)}
      >
        {I18N.esg.phase1ExportExcelBtn}
      </Button>
    }
    onClose={onClose}
  >
    {project.auditLogs.length === 0 ? (
      <Empty description={I18N.esg.phase1AuditEmpty} />
    ) : (
      <Timeline
        items={project.auditLogs.map(log => ({
          key: log.id,
          color: '#026961',
          children: (
            <div className={styles.logCard}>
              <div className={styles.logHeader}>
                <span className={styles.topicName}>{log.topicName}</span>
                <span className={styles.logTime}>{log.operatedAt}</span>
              </div>
              <div className={styles.scoreDiff}>
                <span>
                  X: {log.beforeX.toFixed(2)} → {log.afterX.toFixed(2)}
                </span>
                <span>
                  Y: {log.beforeY.toFixed(2)} → {log.afterY.toFixed(2)}
                </span>
              </div>
              <div className={styles.disclosureDiff}>
                <Tag>{getDisclosureLabel(log.beforeDisclosure)}</Tag>
                <span>→</span>
                <Tag color='cyan'>
                  {getDisclosureLabel(log.afterDisclosure)}
                </Tag>
              </div>
              <div className={styles.reasonTags}>
                {log.reasonTags.map(tag => (
                  <Tag key={tag} color='blue'>
                    {tag}
                  </Tag>
                ))}
              </div>
              {log.reasonText && (
                <div className={styles.reasonText}>{log.reasonText}</div>
              )}
              <div className={styles.operatorText}>
                {I18N.esg.phase1AuditOperator}: {log.operator}
              </div>
            </div>
          ),
        }))}
      />
    )}
  </Drawer>
);

export default AuditLogDrawer;
