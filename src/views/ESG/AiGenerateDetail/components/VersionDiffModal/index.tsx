import { RollbackOutlined } from '@ant-design/icons';
import I18N from '@src/lang/I18N';
import { Button, Modal, Select, Tag } from 'antd';
import classNames from 'classnames';
import { FC, useMemo, useState } from 'react';

import styles from './index.module.less';
import { extractHeadingsFromMarkdown } from '../../collaborationStore';
import { ReportVersionSnapshot } from '../../collaborationTypes';

export interface IVersionDiffModalProps {
  open: boolean;
  snapshot: ReportVersionSnapshot | null;
  currentMarkdown: string;
  canRestore: boolean;
  onClose: () => void;
  onRestoreAll: (snapshot: ReportVersionSnapshot) => void;
  onRestoreSection: (
    snapshot: ReportVersionSnapshot,
    sectionTitle: string,
  ) => void;
}

interface DiffRow {
  id: string;
  type: 'same' | 'added' | 'removed';
  text: string;
}

const buildLineDiff = (oldText: string, newText: string): DiffRow[] => {
  const oldLines = (oldText || '').split('\n');
  const newLines = (newText || '').split('\n');
  const oldSet = new Set(oldLines);
  const newSet = new Set(newLines);
  const rows: DiffRow[] = [];
  let i = 0;
  let j = 0;
  let seq = 0;
  const pushRow = (type: DiffRow['type'], text: string) => {
    seq += 1;
    rows.push({ id: `diff-${seq}-${type}`, type, text });
  };
  while (i < oldLines.length || j < newLines.length) {
    if (
      i < oldLines.length &&
      j < newLines.length &&
      oldLines[i] === newLines[j]
    ) {
      pushRow('same', newLines[j]);
      i += 1;
      j += 1;
    } else if (i < oldLines.length && !newSet.has(oldLines[i])) {
      pushRow('removed', oldLines[i]);
      i += 1;
    } else if (j < newLines.length && !oldSet.has(newLines[j])) {
      pushRow('added', newLines[j]);
      j += 1;
    } else {
      if (i < oldLines.length) {
        pushRow('removed', oldLines[i]);
        i += 1;
      }
      if (j < newLines.length) {
        pushRow('added', newLines[j]);
        j += 1;
      }
    }
  }
  return rows;
};

export const VersionDiffModal: FC<IVersionDiffModalProps> = ({
  open,
  snapshot,
  currentMarkdown,
  canRestore,
  onClose,
  onRestoreAll,
  onRestoreSection,
}) => {
  const [selectedSection, setSelectedSection] = useState<string>();

  const diffRows = useMemo(
    () => (snapshot ? buildLineDiff(snapshot.content, currentMarkdown) : []),
    [snapshot, currentMarkdown],
  );

  const sectionOptions = useMemo(
    () =>
      snapshot
        ? extractHeadingsFromMarkdown(snapshot.content).map(h => ({
            label: h.headingTitle,
            value: h.headingTitle,
          }))
        : [],
    [snapshot],
  );

  const stats = useMemo(() => {
    let added = 0;
    let removed = 0;
    let same = 0;
    diffRows.forEach(r => {
      if (r.type === 'added') added += 1;
      else if (r.type === 'removed') removed += 1;
      else same += 1;
    });
    return { added, removed, same };
  }, [diffRows]);

  return (
    <Modal
      open={open}
      width={860}
      title={
        snapshot
          ? I18N.template(I18N.esg.collabVersionDiffModalTitle, {
              val1: snapshot.label,
            })
          : ''
      }
      footer={null}
      onCancel={onClose}
    >
      {snapshot && (
        <>
          <div className={styles.summaryBar}>
            <div className={styles.stats}>
              <Tag color='success'>
                {I18N.template(I18N.esg.collabVersionDiffAdded, {
                  val1: stats.added,
                })}
              </Tag>
              <Tag color='error'>
                {I18N.template(I18N.esg.collabVersionDiffRemoved, {
                  val1: stats.removed,
                })}
              </Tag>
              <Tag>
                {I18N.template(I18N.esg.collabVersionDiffUnchanged, {
                  val1: stats.same,
                })}
              </Tag>
            </div>
            {canRestore && (
              <div className={styles.sectionRestoreBar}>
                <Select
                  size='small'
                  style={{ width: 220 }}
                  placeholder={I18N.esg.collabSelectSectionPlaceholder}
                  value={selectedSection}
                  options={sectionOptions}
                  onChange={setSelectedSection}
                />
                <Button
                  size='small'
                  disabled={!selectedSection}
                  onClick={() => {
                    if (selectedSection) {
                      onRestoreSection(snapshot, selectedSection);
                    }
                  }}
                >
                  {I18N.esg.collabVersionRestoreSectionBtn}
                </Button>
                <Button
                  size='small'
                  type='primary'
                  icon={<RollbackOutlined />}
                  onClick={() => onRestoreAll(snapshot)}
                >
                  {I18N.esg.collabVersionRestoreAllBtn}
                </Button>
              </div>
            )}
          </div>
          <div className={styles.diffBox}>
            {diffRows.map(row => (
              <div
                key={row.id}
                className={classNames(styles.diffLine, {
                  [styles.added]: row.type === 'added',
                  [styles.removed]: row.type === 'removed',
                  [styles.same]: row.type === 'same',
                })}
              >
                <span className={styles.sign}>
                  {row.type === 'added'
                    ? '+'
                    : row.type === 'removed'
                    ? '-'
                    : ' '}
                </span>
                <span>{row.text || ' '}</span>
              </div>
            ))}
          </div>
        </>
      )}
    </Modal>
  );
};
