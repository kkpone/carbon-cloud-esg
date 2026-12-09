import { Drawer, Empty, Pagination, Spin } from 'antd';
import { useState } from 'react';
import dayjs from 'dayjs';
import I18N from '@/lang/I18N';
import {
  fetchFeishuGroups,
  fetchFeishuReceipts,
  type FeishuReceipt,
} from '../../../FeishuCollection/service';
import styles from './index.module.less';

export type FeishuConversationRecord = {
  receipt: FeishuReceipt;
  bindingId: string;
  groupName: string;
  text: string;
  senderName: string;
  timestamp: string;
};

export type FeishuConversationSession = {
  id: string;
  bindingId: string;
  groupName: string;
  subject: string;
  latestTimestamp: string;
  records: FeishuConversationRecord[];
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

/** 将收件消息按批次（batchReceiptId）聚合为飞书会话，未分批时按单条消息展示。 */
export function buildFeishuConversationSessions(
  records: FeishuConversationRecord[],
  fallbackSubject: string,
): FeishuConversationSession[] {
  const grouped = new Map<string, FeishuConversationRecord[]>();
  for (const record of records) {
    const sessionKey = record.receipt.batchReceiptId
      ? `${record.bindingId}:batch:${record.receipt.batchReceiptId}`
      : `${record.bindingId}:msg:${record.receipt.receiptId}`;
    const bucket = grouped.get(sessionKey);
    if (bucket) bucket.push(record);
    else grouped.set(sessionKey, [record]);
  }
  const sessions: FeishuConversationSession[] = [];
  for (const [id, list] of grouped.entries()) {
    const chronological = [...list].sort(
      (a, b) => dayjs(a.timestamp).valueOf() - dayjs(b.timestamp).valueOf(),
    );
    const firstWithText = chronological.find(item => item.text.trim());
    const latest = chronological[chronological.length - 1];
    const firstLine = (firstWithText?.text || '')
      .split(/\r?\n/)
      .map(line => line.trim())
      .find(Boolean);
    sessions.push({
      id,
      bindingId: latest.bindingId,
      groupName: latest.groupName,
      subject: firstLine || fallbackSubject,
      latestTimestamp: latest.timestamp,
      records: chronological,
    });
  }
  sessions.sort(
    (a, b) =>
      dayjs(b.latestTimestamp).valueOf() - dayjs(a.latestTimestamp).valueOf(),
  );
  return sessions;
}

/** 翻页拉取单个飞书收数群下的对话消息收件，避免大群遗漏较早记录。 */
export async function fetchGroupConversationRecords(
  projectId: string,
  group: { bindingId: string; name: string },
  fallbackSender: string,
  signal: AbortSignal,
): Promise<FeishuConversationRecord[]> {
  const pageSize = 50;
  const maxPages = 10;
  const records: FeishuConversationRecord[] = [];
  for (let index = 0; index < maxPages && !signal.aborted; index += 1) {
    // 顺序按游标翻页直到末页。
    // eslint-disable-next-line no-await-in-loop
    const rows = await fetchFeishuReceipts(projectId, group.bindingId, signal, {
      offset: index * pageSize,
      limit: pageSize,
      filter: 'all',
    });
    for (const receipt of rows) {
      if (isConversationReceipt(receipt)) {
        records.push({
          receipt,
          bindingId: group.bindingId,
          groupName: group.name,
          text: extractFeishuMessageText(receipt.content),
          senderName: receipt.senderName || fallbackSender,
          timestamp: receipt.sentAt || receipt.receivedAt || '',
        });
      }
    }
    if (rows.length < pageSize) break;
  }
  return records;
}

/** 拉取项目下所有飞书收数群并聚合为飞书会话列表。 */
export async function fetchProjectFeishuConversationSessions(
  projectId: string,
  signal: AbortSignal,
): Promise<{ hasGroups: boolean; sessions: FeishuConversationSession[] }> {
  const text = I18N.feishuCollection;
  const groups = await fetchFeishuGroups(projectId, signal);
  if (!groups.length || signal.aborted) {
    return { hasGroups: false, sessions: [] };
  }
  const results = await Promise.allSettled(
    groups.map(group =>
      fetchGroupConversationRecords(
        projectId,
        { bindingId: group.bindingId, name: group.name },
        text.submitterUnavailable,
        signal,
      ),
    ),
  );
  const merged: FeishuConversationRecord[] = [];
  let succeededCount = 0;
  let firstError: unknown;
  for (const result of results) {
    if (result.status === 'fulfilled') {
      succeededCount += 1;
      merged.push(...result.value);
    } else if (!firstError) {
      firstError = result.reason;
    }
  }
  if (!succeededCount && firstError) throw firstError;
  return {
    hasGroups: true,
    sessions: buildFeishuConversationSessions(merged, text.unnamedConversation),
  };
}

/** 将选中的飞书会话格式化为可插入对话输入框的上下文文本。 */
export function formatFeishuConversationContext(
  session: FeishuConversationSession,
): string {
  const text = I18N.feishuCollection;
  const header = I18N.template(text.feishuConversationContextHeader, {
    val1: session.subject,
    val2: session.groupName,
  });
  const lines = session.records.map(item => {
    const time =
      item.timestamp && dayjs(item.timestamp).isValid()
        ? dayjs(item.timestamp).format('YYYY/MM/DD HH:mm')
        : '';
    const prefix = [time, item.senderName].filter(Boolean).join(' ');
    const body = `${prefix}: ${item.text || '—'}`;
    return item.receipt.replyText
      ? `${body}\n${text.recordReply}: ${item.receipt.replyText}`
      : body;
  });
  return [header, ...lines].join('\n');
}

/** 飞书会话表格：展示会话主题、所属群聊、记录时间与查看详情抽屉。 */
export default function FeishuConversationTable({
  sessions,
  loading,
  error,
  hasGroups,
  page,
  pageSize,
  mobile,
  onPageChange,
}: {
  sessions: FeishuConversationSession[];
  loading: boolean;
  error: string;
  hasGroups: boolean;
  page: number;
  pageSize: number;
  mobile: boolean;
  onPageChange: (nextPage: number) => void;
}) {
  const text = I18N.feishuCollection;
  const [activeSession, setActiveSession] =
    useState<FeishuConversationSession>();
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
  const pageItems = sessions.slice(start, start + pageSize);
  const emptyDescription = !hasGroups
    ? text.noFeishuGroupsForRecords
    : text.noConversationRecords;

  return (
    <>
      <Spin spinning={loading}>
        <div
          className={styles.tableScroll}
          role='region'
          aria-label={text.feishuConversations}
        >
          <table className={styles.table}>
            <thead>
              <tr>
                {[
                  text.conversationSubject,
                  text.recordGroup,
                  text.recordTime,
                  text.actions,
                ].map(label => (
                  <th key={label} scope='col'>
                    {label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {!error &&
                pageItems.map(session => (
                  <tr key={session.id}>
                    <td>
                      <div className={styles.subjectCell}>
                        <strong title={session.subject}>
                          {session.subject}
                        </strong>
                        {session.records.length > 1 && (
                          <small>
                            {I18N.template(text.conversationMessageCount, {
                              val1: session.records.length,
                            })}
                          </small>
                        )}
                      </div>
                    </td>
                    <td>
                      <div className={styles.groupCell}>
                        <span title={session.groupName}>
                          {session.groupName}
                        </span>
                      </div>
                    </td>
                    <td className={styles.timeCell}>
                      {session.latestTimestamp &&
                      dayjs(session.latestTimestamp).isValid()
                        ? dayjs(session.latestTimestamp).format(
                            'YYYY/MM/DD HH:mm',
                          )
                        : '—'}
                    </td>
                    <td>
                      <button
                        type='button'
                        className={styles.detailButton}
                        onClick={() => setActiveSession(session)}
                      >
                        {text.viewDetails}
                      </button>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
        {!loading && !error && !sessions.length && (
          <Empty className={styles.empty} description={emptyDescription} />
        )}
      </Spin>
      {sessions.length > pageSize && (
        <Pagination
          className={styles.pagination}
          current={page}
          pageSize={pageSize}
          total={sessions.length}
          showSizeChanger={false}
          onChange={onPageChange}
          simple={mobile}
        />
      )}
      <Drawer
        title={text.conversationDetailTitle}
        open={Boolean(activeSession)}
        width={mobile ? '100%' : 640}
        onClose={() => setActiveSession(undefined)}
      >
        {activeSession && (
          <>
            <div className={styles.drawerMeta}>
              <span>
                {text.recordGroup}: <strong>{activeSession.groupName}</strong>
              </span>
              <span>
                {I18N.template(text.conversationMessageCount, {
                  val1: activeSession.records.length,
                })}
              </span>
            </div>
            <div className={styles.threadList}>
              {activeSession.records.map(item => {
                const statusText =
                  statusLabels[item.receipt.dispatchStatus || ''] ||
                  statusLabels[item.receipt.status] ||
                  text.contextSaved;
                const typeText =
                  typeLabels[item.receipt.messageType] || text.recordTypeOther;
                return (
                  <article
                    key={`${item.bindingId}:${item.receipt.receiptId}`}
                    className={styles.messageCard}
                  >
                    <div className={styles.messageHeader}>
                      <strong>{item.senderName}</strong>
                      <time>
                        {item.timestamp && dayjs(item.timestamp).isValid()
                          ? dayjs(item.timestamp).format('YYYY/MM/DD HH:mm')
                          : '—'}
                      </time>
                    </div>
                    <p className={styles.messageBody}>{item.text || '—'}</p>
                    <div className={styles.messageFooter}>
                      <span className={styles.typeTag}>{typeText}</span>
                      <span className={styles.statusTag}>{statusText}</span>
                    </div>
                    {item.receipt.replyText && (
                      <div className={styles.replyBox}>
                        <strong>{text.recordReply}</strong>
                        <p>{item.receipt.replyText}</p>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          </>
        )}
      </Drawer>
    </>
  );
}
