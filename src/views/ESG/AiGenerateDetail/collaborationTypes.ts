export type CollaboratorRole = 'admin' | 'editor' | 'reviewer' | 'viewer';

export type SectionCollabStatus = 'todo' | 'editing' | 'in_review' | 'locked';

export type CollaborationDrawerTab =
  | 'sections'
  | 'comments'
  | 'revisions'
  | 'versions';

export interface CollaboratorMember {
  id: string;
  userId?: number;
  name: string;
  dept: string;
  title: string;
  email: string;
  phone?: string;
  role: CollaboratorRole;
  color: string;
  online: boolean;
  activeHeading?: string;
}

export interface SectionAssignment {
  headingKey: string;
  headingTitle: string;
  level: number;
  ownerId: string;
  dueDate: string;
  status: SectionCollabStatus;
  locked: boolean;
  aiBusyBy?: string;
  remindedAt?: string;
}

export interface CommentReplyItem {
  id: string;
  authorId: string;
  authorName: string;
  content: string;
  createdAt: string;
}

export interface ReportCommentThread {
  id: string;
  sectionTitle: string;
  quoteText: string;
  authorId: string;
  authorName: string;
  authorRole: CollaboratorRole;
  content: string;
  mentions: string[];
  createdAt: string;
  resolved: boolean;
  replies: CommentReplyItem[];
}

export interface TrackChangeSuggestion {
  id: string;
  sectionTitle: string;
  authorId: string;
  authorName: string;
  originalText: string;
  suggestedText: string;
  reason: string;
  createdAt: string;
  status: 'pending' | 'accepted' | 'rejected';
}

export interface ReportVersionSnapshot {
  id: string;
  label: string;
  createdBy: string;
  createdAt: string;
  trigger: 'manual' | 'review' | 'ai_before' | 'lock';
  summary: string;
  content: string;
  lang: 'zh-CN' | 'en-US' | 'zh-TW';
}

export interface ReportCollaborationState {
  reportId: number;
  currentActorId: string;
  suggestingMode: boolean;
  members: CollaboratorMember[];
  sections: SectionAssignment[];
  comments: ReportCommentThread[];
  suggestions: TrackChangeSuggestion[];
  snapshots: ReportVersionSnapshot[];
}
