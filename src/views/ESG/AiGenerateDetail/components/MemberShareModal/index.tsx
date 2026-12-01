import { DeleteOutlined, UserAddOutlined } from '@ant-design/icons';
import I18N from '@src/lang/I18N';
import { Avatar, Badge, Button, Modal, Select, Tag } from 'antd';
import { debounce } from 'lodash-es';
import { FC, useCallback, useEffect, useMemo, useState } from 'react';

import { getUserList } from '@/components/UserSelectModal/service';
import type { User as SystemUser } from '@/components/UserSelectModal/type';
import { Toast } from '@/utils';

import styles from './index.module.less';
import { COLLAB_AVATAR_COLORS } from '../../collaborationStore';
import { CollaboratorMember, CollaboratorRole } from '../../collaborationTypes';

export interface IMemberShareModalProps {
  open: boolean;
  roomName: string;
  members: CollaboratorMember[];
  canManage: boolean;
  onClose: () => void;
  onAddMembers: (members: CollaboratorMember[]) => void;
  onChangeRole: (memberId: string, role: CollaboratorRole) => void;
  onRemoveMember: (memberId: string) => void;
}

export const getRoleLabel = (role: CollaboratorRole): string => {
  if (role === 'admin') return I18N.esg.collabRoleAdmin;
  if (role === 'editor') return I18N.esg.collabRoleEditor;
  if (role === 'reviewer') return I18N.esg.collabRoleReviewer;
  return I18N.esg.collabRoleViewer;
};

export const MemberShareModal: FC<IMemberShareModalProps> = ({
  open,
  roomName,
  members,
  canManage,
  onClose,
  onAddMembers,
  onChangeRole,
  onRemoveMember,
}) => {
  const [systemUsers, setSystemUsers] = useState<SystemUser[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [selectedUserIds, setSelectedUserIds] = useState<number[]>([]);
  const [role, setRole] = useState<CollaboratorRole>('editor');

  const fetchSystemUsers = useCallback(async (searchName?: string) => {
    setLoadingUsers(true);
    try {
      const resp = await getUserList(searchName ? { searchName } : undefined);
      setSystemUsers(Array.isArray(resp?.data?.data) ? resp.data.data : []);
    } catch {
      setSystemUsers([]);
    } finally {
      setLoadingUsers(false);
    }
  }, []);

  useEffect(() => {
    if (!open || !canManage) return;
    fetchSystemUsers();
  }, [open, canManage, fetchSystemUsers]);

  const handleSearchUser = useMemo(
    () =>
      debounce((keyword: string) => {
        fetchSystemUsers(keyword.trim() || undefined);
      }, 300),
    [fetchSystemUsers],
  );

  useEffect(
    () => () => {
      handleSearchUser.cancel();
    },
    [handleSearchUser],
  );

  const roleOptions: { label: string; value: CollaboratorRole }[] = [
    { label: I18N.esg.collabRoleAdmin, value: 'admin' },
    { label: I18N.esg.collabRoleEditor, value: 'editor' },
    { label: I18N.esg.collabRoleReviewer, value: 'reviewer' },
    { label: I18N.esg.collabRoleViewer, value: 'viewer' },
  ];

  const existingUserIdSet = useMemo(
    () =>
      new Set(
        members
          .map(m => m.userId)
          .filter((uid): uid is number => typeof uid === 'number'),
      ),
    [members],
  );

  const existingNameEmailSet = useMemo(
    () => new Set(members.flatMap(m => [m.name, m.email].filter(Boolean))),
    [members],
  );

  const availableUserOptions = useMemo(
    () =>
      systemUsers
        .filter(
          u =>
            !existingUserIdSet.has(u.userId) &&
            !existingNameEmailSet.has(u.employName) &&
            (!u.employEmail || !existingNameEmailSet.has(u.employEmail)),
        )
        .map(u => {
          const contact = [u.employPhone, u.employEmail]
            .filter(Boolean)
            .join(' · ');
          return {
            value: u.userId,
            label: contact ? `${u.employName} (${contact})` : u.employName,
            user: u,
          };
        }),
    [systemUsers, existingUserIdSet, existingNameEmailSet],
  );

  const handleAddSelected = () => {
    if (!selectedUserIds.length) {
      Toast('warn', I18N.esg.collabSelectSystemUserWarn);
      return;
    }
    const picked = systemUsers.filter(u => selectedUserIds.includes(u.userId));
    if (!picked.length) {
      Toast('warn', I18N.esg.collabSelectSystemUserWarn);
      return;
    }
    const added: CollaboratorMember[] = picked.map((u, idx) => ({
      id: `sys-user-${u.userId}`,
      userId: u.userId,
      name: u.employName,
      dept: '',
      title: getRoleLabel(role),
      email: u.employEmail || '',
      phone: u.employPhone || '',
      role,
      color:
        COLLAB_AVATAR_COLORS[
          (members.length + idx) % COLLAB_AVATAR_COLORS.length
        ],
      online: true,
    }));
    onAddMembers(added);
    Toast(
      'success',
      I18N.template(I18N.esg.collabMemberAddedTip, {
        val1: added.map(a => a.name).join('、'),
      }),
    );
    setSelectedUserIds([]);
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
        {canManage && (
          <div className={styles.selectorBox}>
            <div className={styles.sectionLabel}>
              {I18N.esg.collabSystemUserOnlyTip}
            </div>
            <div className={styles.inviteBar}>
              <Select
                mode='multiple'
                allowClear
                showSearch
                filterOption={false}
                loading={loadingUsers}
                value={selectedUserIds}
                placeholder={I18N.esg.collabSelectSystemUserPlaceholder}
                notFoundContent={I18N.esg.collabNoAvailableSystemUser}
                options={availableUserOptions}
                onSearch={handleSearchUser}
                onChange={vals => setSelectedUserIds(vals)}
              />
              <Select
                value={role}
                options={roleOptions}
                onChange={v => setRole(v)}
              />
              <Button
                type='primary'
                icon={<UserAddOutlined />}
                onClick={handleAddSelected}
              >
                {I18N.esg.collabAddSystemUserBtn}
              </Button>
            </div>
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
                    {[member.dept, member.title, member.phone, member.email]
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
        </div>
      </div>
    </Modal>
  );
};
