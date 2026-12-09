import { Empty, Pagination, Spin } from 'antd';
import dayjs from 'dayjs';
import I18N from '@/lang/I18N';
import type { FeishuReceipt } from '../../../FeishuCollection/service';
import styles from './index.module.less';

export type FeishuConversationRecord = {
  receipt: FeishuReceipt;
  bindingId: string;
  groupName: string;
  text: string;
  senderName: string;
  timestamp: string;
};

/** 提取飞书消息正文，兼容文本 JSON、富文本 post 节点及历史纯文本。 */
export function extractFeishuMessageText(content: string): string {
  if (!content) return '';
  try {
    const parsed: unknown = JSON.parse(content);
    if (!parsed || typeof parsed !== 'object') return content;
    if ('text' in parsed && typeof parsed.text === 'string')
      return parsed.text.trim();
    if ('content' in parsed && Array.isArray(parsed.content)) {
      const lines = parsed.content
        .map(row =>
          Array.isArray(row)
            ? row
                .map(node =>
                  node &&
                  typeof node === 'object' &&
                  'text' in node &&
                  typeof node.text === 'string'
                    ? node.text
                    : '',
                )
                .join('')
            : '',
        )
        .filter(Boolean);
      const title =
        'title' in parsed && typeof parsed.title === 'string'
          ? parsed.title.trim()
          : '';
      const joined = [title, ...lines].filter(Boolean).join('\n').trim();
      if (joined) return joined;
    }
    return content;
  } catch {
    return content;
  }
}

/** 判断收件记录是否为对话/文字消息（排除附件和图片文件记录）。 */
export function isConversationReceipt(receipt: FeishuReceipt): boolean {
  return !(
    receipt.messageType === 'file' ||
    receipt.messageType === 'image' ||
    receipt.assetId
  );
}

/** 飞书收数下的对话记录表格，支持分页与空状态展示。 */
export default function FeishuConversationTable({
  records,
  loading,
  error,
  hasGroups,
  page,
  pageSize,
  mobile,
  onPageChange,
}: {
  records: FeishuConversationRecord[];
  loading: boolean;
  error: string;
  hasGroups: boolean;
  page: number;
  pageSize: number;
  mobile: boolean;
  onPageChange: (nextPage: number) => void;
}) {
  const text = I18N.feishuCollection;
  const statusLabels: Record<string, string> = {
    STARTING: text.analysisWaiting,
    RUNNING: text.analyzing,
    WAITING_TOOL: text.backgroundWaiting,
    RESUMING: text.backgroundResuming,
    UNKNOWN: text.analysisBlocked,
    BLOCKED: text.analysisBlocked,
    NEEDS_ATTENTION: text.analysisBlocked,
    CANCELLED: text.analysisCancelled,
    COMPLETED: text.runCompleted,
    CONTEXT_READY: text.contextSaved,
    RECEIVED: text.received,
  };
  const typeLabels: Record<string, string> = {
    text: text.recordTypeText,
    post: text.recordTypePost,
  };
  const start = (page - 1) * pageSize;
  const pageItems = records.slice(start, start + pageSize);
  const emptyDescription = !hasGroups
    ? text.noFeishuGroupsForRecords
    : text.noConversationRecords;

  return (
    <>
      <Spin spinning={loading}>
        <div
          className={styles.tableScroll}
          role='region'
          aria-label={text.conversationRecords}
        >
          <table className={styles.table}>
            <thead>
              <tr>
                {[
                  text.recordGroup,
                  text.recordContent,
                  text.recordReply,
                  text.recordStatus,
                  text.recordTime,
                ].map(label => (
                  <th key={label} scope='col'>
                    {label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {!error &&
                pageItems.map(item => {
                  const statusText =
                    statusLabels[item.receipt.dispatchStatus || ''] ||
                    statusLabels[item.receipt.status] ||
                    text.contextSaved;
                  const typeText =
                    typeLabels[item.receipt.messageType] ||
                    text.recordTypeOther;
                  return (
                    <tr key={`${item.bindingId}:${item.receipt.receiptId}`}>
                      <td>
                        <div className={styles.groupCell}>
                          <strong title={item.groupName}>
                            {item.groupName}
                          </strong>
                          <small title={item.senderName}>
                            {item.senderName}
                          </small>
                        </div>
                      </td>
                      <td>
                        <p className={styles.messageBody}>{item.text || '—'}</p>
                        <span className={styles.typeTag}>{typeText}</span>
                      </td>
                      <td>
                        {item.receipt.replyText ? (
                          <p className={styles.replyBody}>
                            {item.receipt.replyText}
                          </p>
                        ) : (
                          <span className={styles.muted}>—</span>
                        )}
                      </td>
                      <td>
                        <span className={styles.statusTag}>{statusText}</span>
                      </td>
                      <td className={styles.timeCell}>
                        {item.timestamp && dayjs(item.timestamp).isValid()
                          ? dayjs(item.timestamp).format('YYYY/MM/DD HH:mm')
                          : '—'}
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>
        {!loading && !error && !records.length && (
          <Empty className={styles.empty} description={emptyDescription} />
        )}
      </Spin>
      {records.length > pageSize && (
        <Pagination
          className={styles.pagination}
          current={page}
          pageSize={pageSize}
          total={records.length}
          showSizeChanger={false}
          onChange={onPageChange}
          simple={mobile}
        />
      )}
    </>
  );
}
