import {
  CopyOutlined,
  DeleteOutlined,
  SyncOutlined,
  UserAddOutlined,
} from '@ant-design/icons';
import I18N from '@src/lang/I18N';
import { Avatar, Badge, Button, Input, Modal, Select, Tag } from 'antd';
import { FC, useState } from 'react';

import { Toast, uuid } from '@/utils';
import { copyToClipboard } from '@/utils/clipboard';

import styles from './index.module.less';
import { COLLAB_AVATAR_COLORS } from '../../collaborationStore';
import { CollaboratorMember, CollaboratorRole } from '../../collaborationTypes';

export interface IMemberShareModalProps {
  open: boolean;
  reportId: number;
  roomName: string;
  members: CollaboratorMember[];
  canManage: boolean;
  onClose: () => void;
  onAddMember: (member: CollaboratorMember) => void;
  onChangeRole: (memberId: string, role: CollaboratorRole) => void;
  onRemoveMember: (memberId: string) => void;
  onSyncPreResearch: () => void;
}

export const getRoleLabel = (role: CollaboratorRole): string => {
  if (role === 'admin') return I18N.esg.collabRoleAdmin;
  if (role === 'editor') return I18N.esg.collabRoleEditor;
  if (role === 'reviewer') return I18N.esg.collabRoleReviewer;
  return I18N.esg.collabRoleViewer;
};

export const MemberShareModal: FC<IMemberShareModalProps> = ({
  open,
  reportId,
  roomName,
  members,
  canManage,
  onClose,
  onAddMember,
  onChangeRole,
  onRemoveMember,
  onSyncPreResearch,
}) => {
  const [name, setName] = useState('');
  const [dept, setDept] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<CollaboratorRole>('editor');

  const inviteUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}${window.location.pathname}?id=${reportId}&invite=${role}`
      : `?id=${reportId}`;

  const roleOptions: { label: string; value: CollaboratorRole }[] = [
    { label: I18N.esg.collabRoleAdmin, value: 'admin' },
    { label: I18N.esg.collabRoleEditor, value: 'editor' },
    { label: I18N.esg.collabRoleReviewer, value: 'reviewer' },
    { label: I18N.esg.collabRoleViewer, value: 'viewer' },
  ];

  const handleInvite = () => {
    if (!name.trim()) {
      Toast('warn', I18N.esg.collabInviteNamePlaceholder);
      return;
    }
    const next: CollaboratorMember = {
      id: `mem-${uuid().slice(0, 6)}`,
      name: name.trim(),
      dept: dept.trim() || '-',
      title: getRoleLabel(role),
      email: email.trim() || `${name.trim()}@company.com`,
      role,
      color: COLLAB_AVATAR_COLORS[members.length % COLLAB_AVATAR_COLORS.length],
      online: true,
    };
    onAddMember(next);
    Toast(
      'success',
      I18N.template(I18N.esg.collabMemberAddedTip, { val1: next.name }),
    );
    setName('');
    setDept('');
    setEmail('');
  };

  return (
    <Modal
      open={open}
      title={I18N.esg.collabInviteModalTitle}
      width={720}
      footer={null}
      onCancel={onClose}
    >
      <div className={styles.wrapper}>
        <div className={styles.linkBox}>
          <div className={styles.sectionLabel}>
            {I18N.esg.collabInviteLinkLabel}
          </div>
          <div className={styles.linkRow}>
            <Input value={inviteUrl} readOnly />
            <Button
              icon={<CopyOutlined />}
              onClick={() => {
                copyToClipboard(inviteUrl).then(() => {
                  Toast('success', I18N.common.feedback.copySuccess);
                });
              }}
            >
              {I18N.esg.collabCopyInviteLink}
            </Button>
          </div>
        </div>

        {canManage && (
          <div className={styles.inviteBar}>
            <Input
              value={name}
              placeholder={I18N.esg.collabInviteNamePlaceholder}
              onChange={e => setName(e.target.value)}
            />
            <Input
              value={dept}
              placeholder={I18N.esg.collabInviteDeptPlaceholder}
              onChange={e => setDept(e.target.value)}
            />
            <Input
              value={email}
              placeholder={I18N.esg.collabInviteEmailPlaceholder}
              onChange={e => setEmail(e.target.value)}
            />
            <Select
              value={role}
              options={roleOptions}
              onChange={v => setRole(v)}
            />
            <Button
              type='primary'
              icon={<UserAddOutlined />}
              onClick={handleInvite}
            >
              {I18N.esg.collabAddMemberBtn}
            </Button>
          </div>
        )}

        <div className={styles.memberList}>
          {members.map(member => (
            <div key={member.id} className={styles.memberRow}>
              <div className={styles.memberLeft}>
                <Badge
                  dot
                  status={member.online ? 'success' : 'default'}
                  offset={[-3, 28]}
                >
                  <Avatar style={{ backgroundColor: member.color }}>
                    {member.name.slice(0, 1)}
                  </Avatar>
                </Badge>
                <div className={styles.memberInfo}>
                  <div className={styles.memberNameRow}>
                    <span>{member.name}</span>
                    <Tag color={member.online ? 'success' : 'default'}>
                      {member.online
                        ? I18N.esg.collabOnlineTag
                        : I18N.esg.collabOfflineTag}
                    </Tag>
                  </div>
                  <div className={styles.memberMeta}>
                    {[member.dept, member.title, member.email]
                      .filter(Boolean)
                      .join(' · ')}
                  </div>
                </div>
              </div>
              <div className={styles.memberRight}>
                <Select
                  size='small'
                  style={{ width: 120 }}
                  value={member.role}
                  disabled={!canManage || member.id === 'mem-admin'}
                  options={roleOptions}
                  onChange={v => onChangeRole(member.id, v)}
                />
                {canManage && member.id !== 'mem-admin' && (
                  <Button
                    type='text'
                    danger
                    size='small'
                    icon={<DeleteOutlined />}
                    onClick={() => onRemoveMember(member.id)}
                  />
                )}
              </div>
            </div>
          ))}
        </div>

        <div className={styles.footerRow}>
          <span className={styles.roomTip}>
            {I18N.template(I18N.esg.collabRoomIsolatedTip, {
              val1: roomName,
            })}
          </span>
          <Button icon={<SyncOutlined />} onClick={onSyncPreResearch}>
            {I18N.esg.collabSyncPreResearchBtn}
          </Button>
        </div>
      </div>
    </Modal>
  );
};
