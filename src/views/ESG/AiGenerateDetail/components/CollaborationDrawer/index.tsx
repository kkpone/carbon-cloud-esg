import {
  BellOutlined,
  CheckCircleOutlined,
  CheckOutlined,
  CloseOutlined,
  CommentOutlined,
  DiffOutlined,
  EditOutlined,
  HistoryOutlined,
  LockOutlined,
  RobotOutlined,
  RollbackOutlined,
  SyncOutlined,
  TeamOutlined,
  UnlockOutlined,
  UsergroupAddOutlined,
} from '@ant-design/icons';
import I18N from '@src/lang/I18N';
import {
  Avatar,
  Badge,
  Button,
  Empty,
  Input,
  Progress,
  Segmented,
  Select,
  Tabs,
  Tag,
  Tooltip,
} from 'antd';
import classNames from 'classnames';
import dayjs from 'dayjs';
import { FC, useEffect, useMemo, useState } from 'react';

import { Toast, uuid } from '@/utils';

import styles from './index.module.less';
import { getRoleLabel } from '../MemberShareModal';
import {
  CollaborationDrawerTab,
  CollaboratorMember,
  ReportCollaborationState,
  ReportCommentThread,
  ReportVersionSnapshot,
  SectionAssignment,
  SectionCollabStatus,
  TrackChangeSuggestion,
} from '../../collaborationTypes';

export interface ICollaborationDrawerProps {
  open: boolean;
  activeTab: CollaborationDrawerTab;
  state: ReportCollaborationState;
  currentActor: CollaboratorMember;
  draftQuote?: { text: string; sectionTitle: string } | null;
  onClearDraftQuote: () => void;
  onChangeTab: (tab: CollaborationDrawerTab) => void;
  onClose: () => void;
  onOpenShare: () => void;
  onFollowMember: (member: CollaboratorMember) => void;
  onSwitchActor: (memberId: string) => void;
  onLocateSection: (headingTitle: string) => void;
  onUpdateSection: (
    headingKey: string,
    patch: Partial<SectionAssignment>,
  ) => void;
  onRemindOwner: (
    section: SectionAssignment,
    owner?: CollaboratorMember,
  ) => void;
  onSimulateAiLock: (section: SectionAssignment) => void;
  onSyncPreResearch: () => void;
  onCreateComment: (comment: ReportCommentThread) => void;
  onReplyComment: (commentId: string, content: string) => void;
  onToggleResolveComment: (commentId: string) => void;
  onCreateSuggestion: (suggestion: TrackChangeSuggestion) => void;
  onResolveSuggestion: (
    suggestion: TrackChangeSuggestion,
    decision: 'accepted' | 'rejected',
  ) => void;
  onSaveSnapshot: (label: string) => void;
  onOpenDiff: (snapshot: ReportVersionSnapshot) => void;
  onRestoreAll: (snapshot: ReportVersionSnapshot) => void;
}

const getStatusTag = (status: SectionCollabStatus) => {
  if (status === 'locked') {
    return <Tag color='success'>{I18N.esg.collabStatusLocked}</Tag>;
  }
  if (status === 'in_review') {
    return <Tag color='warning'>{I18N.esg.collabStatusReview}</Tag>;
  }
  if (status === 'editing') {
    return <Tag color='processing'>{I18N.esg.collabStatusEditing}</Tag>;
  }
  return <Tag>{I18N.esg.collabStatusTodo}</Tag>;
};

const getTriggerLabel = (trigger: ReportVersionSnapshot['trigger']) => {
  if (trigger === 'review') return I18N.esg.collabVersionTriggerReview;
  if (trigger === 'ai_before') return I18N.esg.collabVersionTriggerAi;
  if (trigger === 'lock') return I18N.esg.collabVersionTriggerLock;
  return I18N.esg.collabVersionTriggerManual;
};

export const CollaborationDrawer: FC<ICollaborationDrawerProps> = ({
  open,
  activeTab,
  state,
  currentActor,
  draftQuote,
  onClearDraftQuote,
  onChangeTab,
  onClose,
  onOpenShare,
  onFollowMember,
  onSwitchActor,
  onLocateSection,
  onUpdateSection,
  onRemindOwner,
  onSimulateAiLock,
  onSyncPreResearch,
  onCreateComment,
  onReplyComment,
  onToggleResolveComment,
  onCreateSuggestion,
  onResolveSuggestion,
  onSaveSnapshot,
  onOpenDiff,
  onRestoreAll,
}) => {
  const [commentFilter, setCommentFilter] = useState<
    'all' | 'open' | 'resolved'
  >('all');
  const [commentSection, setCommentSection] = useState<string>('');
  const [commentText, setCommentText] = useState('');
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});

  const [sugSection, setSugSection] = useState<string>('');
  const [sugOriginal, setSugOriginal] = useState('');
  const [sugNewText, setSugNewText] = useState('');
  const [sugReason, setSugReason] = useState('');

  const [snapshotLabel, setSnapshotLabel] = useState('');

  useEffect(() => {
    if (draftQuote) {
      setCommentSection(draftQuote.sectionTitle);
      setSugSection(draftQuote.sectionTitle);
      setSugOriginal(draftQuote.text);
      setSugNewText(draftQuote.text);
    }
  }, [draftQuote]);

  useEffect(() => {
    if (!commentSection && state.sections[0]) {
      setCommentSection(state.sections[0].headingTitle);
    }
    if (!sugSection && state.sections[0]) {
      setSugSection(state.sections[0].headingTitle);
    }
  }, [state.sections, commentSection, sugSection]);

  const memberMap = useMemo(
    () => new Map(state.members.map(m => [m.id, m])),
    [state.members],
  );

  const progressStats = useMemo(() => {
    const total = state.sections.length;
    const locked = state.sections.filter(s => s.status === 'locked').length;
    const review = state.sections.filter(s => s.status === 'in_review').length;
    const editing = state.sections.filter(s => s.status === 'editing').length;
    const percent = total > 0 ? Math.round((locked / total) * 100) : 0;
    return { total, locked, review, editing, percent };
  }, [state.sections]);

  const filteredComments = useMemo(() => {
    if (commentFilter === 'open') {
      return state.comments.filter(c => !c.resolved);
    }
    if (commentFilter === 'resolved') {
      return state.comments.filter(c => c.resolved);
    }
    return state.comments;
  }, [state.comments, commentFilter]);

  const openCommentCount = state.comments.filter(c => !c.resolved).length;
  const pendingSugCount = state.suggestions.filter(
    s => s.status === 'pending',
  ).length;

  const isAdmin = currentActor.role === 'admin';
  const isReviewer = currentActor.role === 'reviewer';
  const isViewer = currentActor.role === 'viewer';

  if (!open) return null;

  const handlePostComment = () => {
    if (!commentText.trim()) return;
    const mentions = state.members
      .filter(m => commentText.includes(`@${m.name}`))
      .map(m => m.name);
    onCreateComment({
      id: `cmt-${uuid().slice(0, 6)}`,
      sectionTitle:
        draftQuote?.sectionTitle ||
        commentSection ||
        state.sections[0]?.headingTitle ||
        '',
      quoteText: draftQuote?.text || '',
      authorId: currentActor.id,
      authorName: currentActor.name,
      authorRole: currentActor.role,
      content: commentText.trim(),
      mentions,
      createdAt: dayjs().format('MM-DD HH:mm'),
      resolved: false,
      replies: [],
    });
    setCommentText('');
    onClearDraftQuote();
    Toast('success', I18N.esg.collabCommentCreatedTip);
  };

  const handlePostSuggestion = () => {
    if (!sugOriginal.trim() || !sugNewText.trim()) return;
    onCreateSuggestion({
      id: `sug-${uuid().slice(0, 6)}`,
      sectionTitle:
        draftQuote?.sectionTitle ||
        sugSection ||
        state.sections[0]?.headingTitle ||
        '',
      authorId: currentActor.id,
      authorName: currentActor.name,
      originalText: sugOriginal.trim(),
      suggestedText: sugNewText.trim(),
      reason: sugReason.trim() || '-',
      createdAt: dayjs().format('MM-DD HH:mm'),
      status: 'pending',
    });
    setSugOriginal('');
    setSugNewText('');
    setSugReason('');
    onClearDraftQuote();
    Toast('success', I18N.esg.collabSuggestionCreatedTip);
  };

  const sectionOptions = state.sections.map(s => ({
    label: s.headingTitle,
    value: s.headingTitle,
  }));

  return (
    <div className={styles.drawer}>
      <div className={styles.drawerHeader}>
        <div className={styles.drawerTitle}>
          <TeamOutlined />
          <span>{I18N.esg.collabBtn}</span>
        </div>
        <div className={styles.drawerHeaderActions}>
          <Avatar.Group max={{ count: 3 }} size={22}>
            {state.members
              .filter(m => m.online)
              .map(member => (
                <Tooltip
                  key={member.id}
                  title={`${member.name} (${getRoleLabel(member.role)})${
                    member.activeHeading ? ` · ${member.activeHeading}` : ''
                  }`}
                >
                  <Avatar
                    size={22}
                    style={{
                      backgroundColor: member.color,
                      cursor: 'pointer',
                    }}
                    onClick={() => onFollowMember(member)}
                  >
                    {member.name.slice(0, 1)}
                  </Avatar>
                </Tooltip>
              ))}
          </Avatar.Group>
          <Button
            size='small'
            icon={<UsergroupAddOutlined />}
            onClick={onOpenShare}
          >
            {I18N.esg.collabMembersBtn}
          </Button>
          <Button
            type='text'
            size='small'
            icon={<CloseOutlined />}
            onClick={onClose}
          />
        </div>
      </div>

      <div className={styles.actorBar}>
        <span>{I18N.esg.collabSwitchIdentity}</span>
        <Select
          size='small'
          style={{ width: 230 }}
          value={currentActor.id}
          onChange={onSwitchActor}
          options={state.members.map(m => ({
            value: m.id,
            label: `${m.name} · ${getRoleLabel(m.role)}`,
          }))}
        />
      </div>

      <div className={styles.tabsWrap}>
        <Tabs
          size='small'
          activeKey={activeTab}
          onChange={k => onChangeTab(k as CollaborationDrawerTab)}
          items={[
            {
              key: 'sections',
              label: I18N.esg.collabTabSections,
              children: (
                <div className={styles.panelStack}>
                  <div className={styles.progressCard}>
                    <div className={styles.progressHead}>
                      <span>
                        {I18N.template(I18N.esg.collabProgressText, {
                          val1: progressStats.locked,
                          val2: progressStats.total,
                        })}
                      </span>
                      <span>
                        {I18N.template(I18N.esg.collabSectionStatusSummary, {
                          val1: progressStats.editing,
                          val2: progressStats.review,
                          val3: progressStats.locked,
                        })}
                      </span>
                    </div>
                    <Progress
                      percent={progressStats.percent}
                      size='small'
                      strokeColor='#026961'
                    />
                    <Button
                      size='small'
                      icon={<SyncOutlined />}
                      onClick={onSyncPreResearch}
                    >
                      {I18N.esg.collabSyncPreResearchBtn}
                    </Button>
                  </div>

                  {state.sections.map(sec => {
                    const owner = memberMap.get(sec.ownerId);
                    const canEditSection =
                      isAdmin ||
                      (currentActor.role === 'editor' &&
                        sec.ownerId === currentActor.id &&
                        !sec.locked);
                    return (
                      <div
                        key={sec.headingKey}
                        className={classNames(styles.sectionCard, {
                          [styles.sectionCardLocked]: sec.locked,
                        })}
                      >
                        <div className={styles.sectionHead}>
                          <span
                            className={styles.sectionName}
                            onClick={() => onLocateSection(sec.headingTitle)}
                          >
                            {sec.headingTitle}
                          </span>
                          {getStatusTag(sec.status)}
                        </div>

                        {sec.aiBusyBy && (
                          <Tag icon={<SyncOutlined spin />} color='processing'>
                            {I18N.template(I18N.esg.collabAiBusyTag, {
                              val1: sec.aiBusyBy,
                            })}
                          </Tag>
                        )}

                        <div className={styles.sectionControls}>
                          <Select
                            size='small'
                            disabled={!isAdmin}
                            value={sec.ownerId}
                            onChange={ownerId =>
                              onUpdateSection(sec.headingKey, { ownerId })
                            }
                            options={state.members
                              .filter(m => m.role !== 'viewer')
                              .map(m => ({
                                value: m.id,
                                label: `${m.name} (${m.dept})`,
                              }))}
                          />
                          <Input
                            size='small'
                            type='date'
                            disabled={!isAdmin}
                            value={sec.dueDate}
                            onChange={e =>
                              onUpdateSection(sec.headingKey, {
                                dueDate: e.target.value,
                              })
                            }
                          />
                        </div>

                        <div className={styles.sectionActions}>
                          {!sec.locked &&
                            sec.status !== 'in_review' &&
                            canEditSection && (
                              <Button
                                size='small'
                                onClick={() =>
                                  onUpdateSection(sec.headingKey, {
                                    status: 'in_review',
                                  })
                                }
                              >
                                {I18N.esg.collabSubmitReviewBtn}
                              </Button>
                            )}
                          {(isAdmin || isReviewer) &&
                            sec.status === 'in_review' && (
                              <>
                                <Button
                                  size='small'
                                  type='primary'
                                  icon={<CheckOutlined />}
                                  onClick={() =>
                                    onUpdateSection(sec.headingKey, {
                                      status: 'locked',
                                      locked: true,
                                    })
                                  }
                                >
                                  {I18N.esg.collabApproveLockBtn}
                                </Button>
                                <Button
                                  size='small'
                                  danger
                                  onClick={() =>
                                    onUpdateSection(sec.headingKey, {
                                      status: 'editing',
                                      locked: false,
                                    })
                                  }
                                >
                                  {I18N.esg.collabRejectBtn}
                                </Button>
                              </>
                            )}
                          {isAdmin && (
                            <Button
                              size='small'
                              icon={
                                sec.locked ? (
                                  <UnlockOutlined />
                                ) : (
                                  <LockOutlined />
                                )
                              }
                              onClick={() =>
                                onUpdateSection(sec.headingKey, {
                                  locked: !sec.locked,
                                  status: sec.locked ? 'editing' : 'locked',
                                })
                              }
                            >
                              {sec.locked
                                ? I18N.esg.collabUnlockBtn
                                : I18N.esg.collabLockBtn}
                            </Button>
                          )}
                          {!sec.locked && !isViewer && (
                            <Button
                              size='small'
                              icon={<BellOutlined />}
                              onClick={() => onRemindOwner(sec, owner)}
                            >
                              {I18N.esg.collabRemindBtn}
                            </Button>
                          )}
                          {!sec.locked && !isViewer && (
                            <Button
                              size='small'
                              icon={<RobotOutlined />}
                              loading={Boolean(sec.aiBusyBy)}
                              onClick={() => onSimulateAiLock(sec)}
                            >
                              {I18N.esg.collabAiLockBtn}
                            </Button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ),
            },
            {
              key: 'comments',
              label: (
                <Badge count={openCommentCount} size='small' offset={[8, 0]}>
                  <span>{I18N.esg.collabTabComments}</span>
                </Badge>
              ),
              children: (
                <div className={styles.panelStack}>
                  {!isViewer && (
                    <div className={styles.composerCard}>
                      <Select
                        size='small'
                        value={commentSection}
                        options={sectionOptions}
                        placeholder={I18N.esg.collabSelectSectionPlaceholder}
                        onChange={setCommentSection}
                      />
                      {draftQuote?.text && (
                        <div className={styles.quoteBox}>{draftQuote.text}</div>
                      )}
                      <Input.TextArea
                        autoSize={{ minRows: 2, maxRows: 4 }}
                        value={commentText}
                        placeholder={I18N.esg.collabCommentInputPlaceholder}
                        onChange={e => setCommentText(e.target.value)}
                      />
                      <div className={styles.mentionBar}>
                        <span>{I18N.esg.collabCommentMentionTip}</span>
                        {state.members.slice(0, 5).map(m => (
                          <span
                            key={m.id}
                            className={styles.mentionChip}
                            onClick={() =>
                              setCommentText(prev =>
                                prev ? `${prev} @${m.name} ` : `@${m.name} `,
                              )
                            }
                          >
                            @{m.name}
                          </span>
                        ))}
                      </div>
                      <div className={styles.filterRow}>
                        <span />
                        <Button
                          size='small'
                          type='primary'
                          icon={<CommentOutlined />}
                          disabled={!commentText.trim()}
                          onClick={handlePostComment}
                        >
                          {I18N.esg.collabCommentSubmitBtn}
                        </Button>
                      </div>
                    </div>
                  )}

                  <div className={styles.filterRow}>
                    <Segmented
                      size='small'
                      value={commentFilter}
                      onChange={v =>
                        setCommentFilter(v as 'all' | 'open' | 'resolved')
                      }
                      options={[
                        {
                          label: I18N.esg.collabCommentFilterAll,
                          value: 'all',
                        },
                        {
                          label: I18N.esg.collabCommentFilterOpen,
                          value: 'open',
                        },
                        {
                          label: I18N.esg.collabCommentFilterResolved,
                          value: 'resolved',
                        },
                      ]}
                    />
                  </div>

                  {filteredComments.length === 0 ? (
                    <Empty
                      image={Empty.PRESENTED_IMAGE_SIMPLE}
                      description={I18N.esg.collabCommentEmpty}
                    />
                  ) : (
                    filteredComments.map(cmt => {
                      const author = memberMap.get(cmt.authorId);
                      return (
                        <div
                          key={cmt.id}
                          className={classNames(styles.commentCard, {
                            [styles.commentResolved]: cmt.resolved,
                          })}
                        >
                          <div className={styles.commentHead}>
                            <div className={styles.authorWrap}>
                              <Avatar
                                size={22}
                                style={{
                                  backgroundColor: author?.color || '#026961',
                                }}
                              >
                                {cmt.authorName.slice(0, 1)}
                              </Avatar>
                              <span>{cmt.authorName}</span>
                              <span className={styles.timeText}>
                                {cmt.createdAt}
                              </span>
                            </div>
                            <Button
                              size='small'
                              type='link'
                              icon={<CheckCircleOutlined />}
                              onClick={() => onToggleResolveComment(cmt.id)}
                            >
                              {cmt.resolved
                                ? I18N.esg.collabCommentReopenBtn
                                : I18N.esg.collabCommentResolveBtn}
                            </Button>
                          </div>
                          <Tag
                            color='cyan'
                            style={{ width: 'fit-content', cursor: 'pointer' }}
                            onClick={() => onLocateSection(cmt.sectionTitle)}
                          >
                            {cmt.sectionTitle}
                          </Tag>
                          {cmt.quoteText && (
                            <div className={styles.quoteBox}>
                              {cmt.quoteText}
                            </div>
                          )}
                          <div className={styles.commentBody}>
                            {cmt.content}
                          </div>
                          {cmt.replies.length > 0 && (
                            <div className={styles.replyList}>
                              {cmt.replies.map(rep => (
                                <div key={rep.id} className={styles.replyItem}>
                                  <strong>{rep.authorName}</strong>{' '}
                                  <span className={styles.timeText}>
                                    {rep.createdAt}
                                  </span>
                                  <div>{rep.content}</div>
                                </div>
                              ))}
                            </div>
                          )}
                          {!isViewer && !cmt.resolved && (
                            <div className={styles.replyInputRow}>
                              <Input
                                size='small'
                                value={replyDrafts[cmt.id] || ''}
                                placeholder={
                                  I18N.esg.collabCommentReplyPlaceholder
                                }
                                onChange={e =>
                                  setReplyDrafts(prev => ({
                                    ...prev,
                                    [cmt.id]: e.target.value,
                                  }))
                                }
                                onPressEnter={() => {
                                  const val = (
                                    replyDrafts[cmt.id] || ''
                                  ).trim();
                                  if (!val) return;
                                  onReplyComment(cmt.id, val);
                                  setReplyDrafts(prev => ({
                                    ...prev,
                                    [cmt.id]: '',
                                  }));
                                }}
                              />
                              <Button
                                size='small'
                                onClick={() => {
                                  const val = (
                                    replyDrafts[cmt.id] || ''
                                  ).trim();
                                  if (!val) return;
                                  onReplyComment(cmt.id, val);
                                  setReplyDrafts(prev => ({
                                    ...prev,
                                    [cmt.id]: '',
                                  }));
                                }}
                              >
                                {I18N.esg.collabCommentReplyBtn}
                              </Button>
                            </div>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              ),
            },
            {
              key: 'revisions',
              label: (
                <Badge count={pendingSugCount} size='small' offset={[8, 0]}>
                  <span>{I18N.esg.collabTabRevisions}</span>
                </Badge>
              ),
              children: (
                <div className={styles.panelStack}>
                  {!isViewer && (
                    <div className={styles.composerCard}>
                      <div className={styles.versionLabel}>
                        {I18N.esg.collabSuggestionCreateTitle}
                      </div>
                      <Select
                        size='small'
                        value={sugSection}
                        options={sectionOptions}
                        placeholder={I18N.esg.collabSelectSectionPlaceholder}
                        onChange={setSugSection}
                      />
                      <Input.TextArea
                        autoSize={{ minRows: 2, maxRows: 3 }}
                        value={sugOriginal}
                        placeholder={I18N.esg.collabSuggestionOriginalLabel}
                        onChange={e => setSugOriginal(e.target.value)}
                      />
                      <Input.TextArea
                        autoSize={{ minRows: 2, maxRows: 4 }}
                        value={sugNewText}
                        placeholder={I18N.esg.collabSuggestionNewLabel}
                        onChange={e => setSugNewText(e.target.value)}
                      />
                      <Input
                        size='small'
                        value={sugReason}
                        placeholder={I18N.esg.collabSuggestionReasonLabel}
                        onChange={e => setSugReason(e.target.value)}
                      />
                      <div className={styles.filterRow}>
                        <span />
                        <Button
                          size='small'
                          type='primary'
                          icon={<EditOutlined />}
                          disabled={!sugOriginal.trim() || !sugNewText.trim()}
                          onClick={handlePostSuggestion}
                        >
                          {I18N.esg.collabSuggestionSubmitBtn}
                        </Button>
                      </div>
                    </div>
                  )}

                  {state.suggestions.length === 0 ? (
                    <Empty
                      image={Empty.PRESENTED_IMAGE_SIMPLE}
                      description={I18N.esg.collabSuggestionEmpty}
                    />
                  ) : (
                    state.suggestions.map(sug => (
                      <div key={sug.id} className={styles.commentCard}>
                        <div className={styles.commentHead}>
                          <div className={styles.authorWrap}>
                            <span>{sug.authorName}</span>
                            <span className={styles.timeText}>
                              {sug.createdAt}
                            </span>
                          </div>
                          {sug.status === 'pending' && (
                            <Tag color='warning'>
                              {I18N.esg.collabSuggestionPendingTag}
                            </Tag>
                          )}
                          {sug.status === 'accepted' && (
                            <Tag color='success'>
                              {I18N.esg.collabSuggestionAcceptedTag}
                            </Tag>
                          )}
                          {sug.status === 'rejected' && (
                            <Tag>{I18N.esg.collabSuggestionRejectedTag}</Tag>
                          )}
                        </div>
                        <Tag
                          color='cyan'
                          style={{ width: 'fit-content', cursor: 'pointer' }}
                          onClick={() => onLocateSection(sug.sectionTitle)}
                        >
                          {sug.sectionTitle}
                        </Tag>
                        <div className={styles.diffOriginal}>
                          {sug.originalText}
                        </div>
                        <div className={styles.diffSuggested}>
                          {sug.suggestedText}
                        </div>
                        <div className={styles.reasonText}>{sug.reason}</div>
                        {sug.status === 'pending' &&
                          (isAdmin || isReviewer) && (
                            <div className={styles.sectionActions}>
                              <Button
                                size='small'
                                type='primary'
                                icon={<CheckOutlined />}
                                onClick={() =>
                                  onResolveSuggestion(sug, 'accepted')
                                }
                              >
                                {I18N.esg.collabSuggestionAcceptBtn}
                              </Button>
                              <Button
                                size='small'
                                danger
                                onClick={() =>
                                  onResolveSuggestion(sug, 'rejected')
                                }
                              >
                                {I18N.esg.collabSuggestionRejectBtn}
                              </Button>
                            </div>
                          )}
                      </div>
                    ))
                  )}
                </div>
              ),
            },
            {
              key: 'versions',
              label: I18N.esg.collabTabVersions,
              children: (
                <div className={styles.panelStack}>
                  {!isViewer && (
                    <div className={styles.versionCreateRow}>
                      <Input
                        size='small'
                        value={snapshotLabel}
                        placeholder={I18N.esg.collabVersionCreatePlaceholder}
                        onChange={e => setSnapshotLabel(e.target.value)}
                      />
                      <Button
                        size='small'
                        type='primary'
                        icon={<HistoryOutlined />}
                        onClick={() => {
                          const label =
                            snapshotLabel.trim() ||
                            `v${state.snapshots.length + 1}.0 ${dayjs().format(
                              'MM-DD HH:mm',
                            )}`;
                          onSaveSnapshot(label);
                          setSnapshotLabel('');
                        }}
                      >
                        {I18N.esg.collabVersionCreateBtn}
                      </Button>
                    </div>
                  )}

                  {state.snapshots.map(snap => (
                    <div key={snap.id} className={styles.versionCard}>
                      <div className={styles.versionTitleRow}>
                        <span className={styles.versionLabel}>
                          {snap.label}
                        </span>
                        <Tag color='geekblue'>
                          {getTriggerLabel(snap.trigger)}
                        </Tag>
                      </div>
                      <div className={styles.versionMeta}>
                        {snap.createdBy} · {snap.createdAt}
                      </div>
                      <div className={styles.versionSummary}>
                        {snap.summary}
                      </div>
                      <div className={styles.sectionActions}>
                        <Button
                          size='small'
                          icon={<DiffOutlined />}
                          onClick={() => onOpenDiff(snap)}
                        >
                          {I18N.esg.collabVersionCompareBtn}
                        </Button>
                        {isAdmin && (
                          <Button
                            size='small'
                            icon={<RollbackOutlined />}
                            onClick={() => onRestoreAll(snap)}
                          >
                            {I18N.esg.collabVersionRestoreAllBtn}
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ),
            },
          ]}
        />
      </div>
    </div>
  );
};
