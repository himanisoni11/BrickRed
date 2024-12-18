import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSession } from 'next-auth/react';
import useTeamMembers, { TeamMemberWithUser } from 'hooks/useTeamMembers';
import { Error, LetterAvatar, Loading } from '@/components/shared';
import { Table } from '@/components/shared/table/Table';
import ConfirmationDialog from '@/components/shared/ConfirmationDialog';
import { IoMdClose } from 'react-icons/io';
import { useLocationUsers } from 'hooks/useLocationHooks';

const AssignUserModal = ({
  isOpen,
  onClose,
  teamSlug,
  locationName,
  locationId,
  setAssignedUsers,
}) => {
  const { data: session } = useSession();
  const { t } = useTranslation('common');
  const { isLoading, isError, members } = useTeamMembers(teamSlug);
  const [confirmationDialogVisible, setConfirmationDialogVisible] =
    React.useState(false);
  const [selectedMember, setSelectedMember] =
    useState<TeamMemberWithUser | null>(null);

  const { locationUsers } =
    locationId === 0
      ? useLocationUsers(teamSlug as string, locationId as string)
      : { locationUsers: [] };
  const [localAssignedUsers, setLocalAssignedUsers] = useState(
    locationUsers || []
  );

  const assignUser = (abc) => {
    // console.log("added users",abc)
    setAssignedUsers(abc);
    onClose();
  };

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

  const cols = ['Display Name', 'User name', 'role'];

  const handleAssign = (memberId) => {
    setLocalAssignedUsers((prevState) => {
      const isAlreadyAssigned = prevState.some((user) => user.id === memberId);
      if (isAlreadyAssigned) {
        return prevState.filter((user) => user.id !== memberId);
      } else {
        const assignedMember = members.find(
          (member) => member.user.id === memberId
        );
        return assignedMember ? [...prevState, assignedMember.user] : prevState;
      }
    });
  };

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex justify-end">
      <div className="bg-white w-1/2 h-full p-4 rounded-l-lg relative flex flex-col justify-between">
        <div>
          <button
            onClick={onClose}
            className="flex items-center text-[#707070] mt-6 gap-4"
          >
            <IoMdClose className="text-4xl font-thin" />
            <p className="text-md">Close</p>
          </button>
          <div className="space-y-3 mt-12">
            <div className="flex justify-between items-center border-b-2 pb-3 border-b-[#707070]">
              <div className="space-y-3">
                <p className="text-md text-gray-500 dark:text-gray-400">
                  Existing User List
                </p>
                <h2 className="text-2xl font-bold leading-none tracking-tight">
                  Add Users to{' '}
                  <span className="text-[#DB282E]">'{locationName}'</span>
                </h2>
              </div>
            </div>

            <Table
              cols={cols}
              body={members.map((member) => {
                const isAssigned = localAssignedUsers.some(
                  (user) => user.id === member.user.id
                );
                //   console.log('isAssigned', localAssignedUsers);
                return {
                  id: member.id,
                  cells: [
                    {
                      wrap: true,
                      element: (
                        <div className="flex items-center justify-start space-x-2">
                          {/* <LetterAvatar name={member.user.name} /> */}
                          <input
                            type="checkbox"
                            className="form-checkbox"
                            checked={isAssigned}
                            onChange={() => handleAssign(member.user.id)}
                          />
                          <span>{member.user.name}</span>
                        </div>
                      ),
                      minWidth: 200,
                    },
                    { wrap: true, text: member.user.email, minWidth: 250 },
                    { text: member.role },
                    //   {
                    //     element: (
                    //       <input
                    //         type="checkbox"
                    //         className="form-checkbox"
                    //         checked={isAssigned}
                    //         onChange={() => handleAssign(member.user.id)}
                    //       />
                    //     ),
                    //   },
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
        </div>

        <div className="flex gap-4">
          <button
            type="button"
            onClick={() => assignUser(localAssignedUsers)}
            className="px-14 py-2 rounded-md bg-[#16355D] hover:bg-[#BA2025] text-white text-lg"
          >
            Add Selected
          </button>
          <button
            onClick={onClose}
            className="px-14 py-2 rounded-md border text-[#17355D] border-[#16355D] hover:border-[#BA2025] hover:text-white hover:bg-[#BA2025]"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

export default AssignUserModal;
