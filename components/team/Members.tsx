import { Error, LetterAvatar, Loading } from '@/components/shared';
import { Team, TeamMember } from '@prisma/client';
import useCanAccess from 'hooks/useCanAccess';
import useTeamMembers, { TeamMemberWithUser } from 'hooks/useTeamMembers';
import useTeamMemberActions from 'hooks/useTeamMemberActions';
import { useSession } from 'next-auth/react';
import { useTranslation } from 'next-i18next';
import { useState } from 'react';

import UpdateMemberRole from './UpdateMemberRole';
import ConfirmationDialog from '../shared/ConfirmationDialog';
import { Table } from '@/components/shared/table/Table';
import Link from 'next/link';
import ButtonFromTheme from '../shared/ButtonFromTheme';
import { MagnifyingGlassIcon } from '@heroicons/react/24/outline';
import Switch from '@/components/shared/Switch';
import { InviteMember } from '../invitation';

const Members = ({
  team,
  currentUserEmail,
}: {
  team: Team;
  currentUserEmail: string;
}) => {
  const { data: session } = useSession();
  const { t } = useTranslation('common');
  const { canAccess } = useCanAccess();
  const [visible, setVisible] = useState(false);
  const [selectedMember, setSelectedMember] =
    useState<TeamMemberWithUser | null>(null);
  const [confirmationDialogVisible, setConfirmationDialogVisible] =
    useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('');

  const { isLoading, isError, members, mutateTeamMembers } = useTeamMembers(
    team.slug
  );

  const { removeTeamMember, isLoading: isRemovingMember } =
    useTeamMemberActions({
      teamSlug: team.slug,
      onSuccess: mutateTeamMembers,
    });

  if (isLoading) {
    return <Loading />;
  }

  if (isError) {
    return <Error message={isError.message} />;
  }

  // Original removeTeamMember function has been moved to the hook

  const canUpdateRole = (member: TeamMember) => {
    return (
      session?.user.id != member.userId && canAccess('team_member', ['update'])
    );
  };

  const canRemoveMember = (member: TeamMember) => {
    return (
      session?.user.id != member.userId && canAccess('team_member', ['delete'])
    );
  };

  // Get unique roles for dropdown
  const uniqueRoles = Array.from(new Set(members?.map((m) => m.role)));

  // Filter members by search and role
  const filteredMembers = (members || []).filter((member) => {
    const matchesSearch =
      member.user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      member.user.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = !roleFilter || member.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  // Add 'Active' column before 'Actions'
  const cols = [t('name'), t('email'), t('role')];
  if (canAccess('team_member', ['delete'])) {
    cols.push(t('active'));
    cols.push(t('actions'));
  }

  return (
    <div className="space-y-3 h-full flex flex-col py-5 lg:px-8">
      <div className="flex flex-col md:flex-row justify-between md:items-center space-y-3 md:space-y-0">
        <div>
          <h2 className="text-2xl font-semibold leading-none tracking-tight font-montserrat">
            {t('members')}
          </h2>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
          <div className="flex justify-center items-center h-10 bg-white dark:bg-surfaceColor rounded-md w-full sm:w-auto">
            <MagnifyingGlassIcon className="h-5 text-center text-textColor ml-3" />
            <input
              type="search"
              placeholder={t('Search')}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input border-0 input-xs h-full px-3 text-sm placeholder:font-poppins placeholder:text-sm placeholder:dark:text-textColor focus:border-0 active:border-0 focus:outline-none w-full sm:w-60 dark:bg-surfaceColor dark:text-textColor"
            />
          </div>
          <Link href={`/teams/${team.slug}/members/new`} passHref legacyBehavior>
            <a>
              <ButtonFromTheme>
                {t('Add New User')}
              </ButtonFromTheme>
            </a>
          </Link>
          <ButtonFromTheme onClick={() => setVisible(!visible)}>
            {t('add-member')}
          </ButtonFromTheme>
        </div>
      </div>

      <div className="overflow-x-auto overflow-y-auto flex-grow max-h-[calc(100vh-220px)]">
        <div className="min-w-full md:w-auto">
          <Table
            heading={roleFilter ? `Members with role: ${roleFilter}` : 'All Members'}
            cols={cols}
            body={filteredMembers.length > 0 ? filteredMembers.map((member) => {
              return {
                id: member.id,
                cells: [
                  {
                    wrap: true,
                    element: (
                      <Link
                        href={`/teams/${team.slug}/members/${member.user.id}/view`}
                      >
                        <div className="flex items-center justify-start space-x-2">
                          <LetterAvatar name={member.user.name} />
                          <span>
                            {member.user.name}{' '}
                            {member.user.email === currentUserEmail ? '(Me)' : ''}
                          </span>
                        </div>
                      </Link>
                    ),
                    minWidth: 200,
                  },
                  { wrap: true, text: member.user.email, minWidth: 250 },
                  {
                    element: canUpdateRole(member) ? (
                      <UpdateMemberRole team={team} member={member} />
                    ) : (
                      <span>{member.role}</span>
                    ),
                  },
                  {
                    element: (
                      <Switch
                        isActive={member.active}
                        userId={member.user.id}
                        setCheckedUser={() => {}}
                      />
                    ),
                  },
                  {
                    buttons: canRemoveMember(member)
                      ? [
                          {
                            color: 'error',
                            text: t('remove'),
                            onClick: () => {
                              setSelectedMember(member);
                              setConfirmationDialogVisible(true);
                            },
                          },
                        ]
                      : [],
                  },
                ],
              };
            }) : [{
              id: 'no-members',
              cells: [
                {
                  wrap: true,
                  element: <span className="text-textColor">{t('No members found') || 'No members found'}</span>,
                  minWidth: 200,
                },
                ...Array(cols.length - 1).fill({ wrap: true, text: '' })
              ],
            }]}
            showDropdown={false}
          />
        </div>
      </div>

      <ConfirmationDialog
        visible={confirmationDialogVisible}
        onCancel={() => setConfirmationDialogVisible(false)}
        onConfirm={() => {
          removeTeamMember(selectedMember);
          setConfirmationDialogVisible(false);
        }}
        title={t('confirm-delete-member')}
      >
        {t('delete-member-warning', {
          name: selectedMember?.user.name,
          email: selectedMember?.user.email,
        })}
      </ConfirmationDialog>
      <InviteMember visible={visible} setVisible={setVisible} team={team} />
    </div>
  );
};

export default Members;
