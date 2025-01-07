import { Error, LetterAvatar, Loading } from '@/components/shared';
// import { Team, TeamMember } from '@prisma/client';
import useTeamMembers, { TeamMemberWithUser } from 'hooks/useTeamMembers';
// import { useSession } from 'next-auth/react';
import { useTranslation } from 'next-i18next';
import { useState } from 'react';
import { Table } from '@/components/shared/table/Table';
import ConfirmationDialog from '../shared/ConfirmationDialog';

const AssignUser = ({ team, onAssign }) => {
  // const { data: session } = useSession();
  const { t } = useTranslation('common');
  const { isLoading, isError, members } = useTeamMembers(team.slug);
  const [confirmationDialogVisible, setConfirmationDialogVisible] =
    useState(false);
  const [selectedMember, setSelectedMember] =
    useState<TeamMemberWithUser | null>(null);

  if (isLoading) {
    return <Loading />;
  }

  if (isError) {
    return <Error message={isError.message} />;
  }

  if (!members) {
    return null;
  }

  const cols = [t('name'), t('email'), t('role'), t('isAssigned')];

  const handleAssign = (memberId) => {
    onAssign(memberId);
  };

  return (
    <div className="space-y-3">
      <div className="flex justify-between items-center">
        <div className="space-y-3">
          <h2 className="text-xl font-medium leading-none tracking-tight">
            {t('assign-user')}
          </h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {t('assign-user-description')}
          </p>
        </div>
      </div>

      <Table
        cols={cols}
        body={members.map((member) => {
          return {
            id: member.id,
            cells: [
              {
                wrap: true,
                element: (
                  <div className="flex items-center justify-start space-x-2">
                    <LetterAvatar name={member.user.name} />
                    <span>{member.user.name}</span>
                  </div>
                ),
                minWidth: 200,
              },
              { wrap: true, text: member.user.email, minWidth: 250 },
              { text: member.role },
              {
                element: (
                  <input
                    type="checkbox"
                    className="form-checkbox"
                    onChange={() => handleAssign(member.id)}
                  />
                ),
              },
            ],
          };
        })}
      ></Table>

      <ConfirmationDialog
        visible={confirmationDialogVisible}
        onCancel={() => setConfirmationDialogVisible(false)}
        onConfirm={() => {}}
        title={t('confirm-assign-user')}
      >
        {t('assign-user-warning', {
          name: selectedMember?.user.name,
          email: selectedMember?.user.email,
        })}
      </ConfirmationDialog>
    </div>
  );
};

export default AssignUser;
