import useLocations, { useLocationDetails, useLocationUsers } from 'hooks/useLocationHooks';
import { GetServerSidePropsContext } from 'next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useRouter } from 'next/router';
import { Error, LetterAvatar, Loading } from '@/components/shared';
import { Table } from '@/components/shared/table/Table';
import ConfirmationDialog from '@/components/shared/ConfirmationDialog';
import { useSession } from 'next-auth/react';
import useTeamMembers, { TeamMemberWithUser } from 'hooks/useTeamMembers';
import { defaultHeaders } from '@/lib/common';
import { ApiResponse } from 'types';
import { User } from '@prisma/client';
import toast from 'react-hot-toast';



const AssignUserModal = ({ isOpen, onClose, teamSlug, assignUser, assignedUsers }) => {
  const { data: session } = useSession();
  const { t } = useTranslation('common');
  const { isLoading, isError, members } = useTeamMembers(teamSlug);
  const [confirmationDialogVisible, setConfirmationDialogVisible] = React.useState(false);
  const [selectedMember, setSelectedMember] = useState<TeamMemberWithUser | null>(null);
  const [localAssignedUsers, setLocalAssignedUsers] = useState(assignedUsers);

  if (!isOpen) return null;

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
    setLocalAssignedUsers(prevState => {
      const isAlreadyAssigned = prevState.some(user => user.id === memberId);
      if (isAlreadyAssigned) {
        return prevState.filter(user => user.id !== memberId);
      } else {
        const assignedMember = members.find(member => member.user.id === memberId);
        assignUser(memberId)
        return assignedMember ? [...prevState, assignedMember.user] : prevState;
      }
    });

  };

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex justify-center items-center">
      <div className="bg-white p-4 rounded-lg">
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
              const isAssigned = localAssignedUsers.some(user => user.id === member.user.id);
              console.log('isAssigned', localAssignedUsers);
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
                        checked={isAssigned}
                        onChange={() => handleAssign(member.user.id)}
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
        <button onClick={onClose} className="mt-4 bg-red-500 text-white p-2 rounded-lg">Close</button>
      </div>
    </div>
  );
};

const LocationSettings = () => {
  const router = useRouter();

  const { slug: teamSlug, id: locationId } = router.query;

  const { isLoading, isError, locationDetails  } = useLocationDetails(teamSlug as string, locationId as string);

  const {locationUsers} = useLocationUsers(teamSlug as string, locationId as string);

  const { t } = useTranslation('common');

  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleOpenModal = () => setIsModalOpen(true);
  const handleCloseModal = () => setIsModalOpen(false);

  const assignUser = async (userId) => {
    console.log(userId);

    const values = {
      userId,
      teamSlug,
      locationId,
    }

    const response = await fetch(`/api/teams/${teamSlug}/locations/${locationId}/users`, {
      method: 'POST',
      headers: defaultHeaders,
      body: JSON.stringify(values),
    });

    const json = (await response.json()) as ApiResponse<User>;

    if (!response.ok) {
      toast.error(json.error.message);
      return;
    }
  }

  if (isLoading) {
    return <Loading />;
  }

  if (isError) {
    return <Error message={isError.message} />;
  }

  return (
    <div>
      <button onClick={handleOpenModal} className='flex flex-row items-end bg-black text-white p-2 rounded-lg'>Assign User</button>
      <AssignUserModal assignedUsers={locationUsers} isOpen={isModalOpen} onClose={handleCloseModal} teamSlug={teamSlug} assignUser={assignUser} />
      {locationDetails && <h1>{locationDetails.name}</h1>}
      <h2>Users</h2>
      <div style={{ display: 'flex', flexWrap: 'wrap' }}>
        {locationUsers && locationUsers.map(user => (
          <div key={user.id} style={{ border: '1px solid #ccc', padding: '10px', margin: '5px', borderRadius: '5px' }}>
            {user.name}
          </div>
        ))}
      </div>
    </div>
  );
};

export async function getServerSideProps({
    locale,
  }: GetServerSidePropsContext) {
    return {
      props: {
        ...(locale ? await serverSideTranslations(locale, ['common']) : {}),
      },
    };
  }

export default LocationSettings;
