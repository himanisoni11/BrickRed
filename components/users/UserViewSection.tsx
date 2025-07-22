import React from 'react';
import ButtonFromTheme from '@/components/shared/ButtonFromTheme';
import { Table } from '@/components/shared/table/Table';
import Switch from '@/components/shared/Switch';
import { UserWithUserLocations } from 'hooks/useLocationHooks';

interface UserViewSectionProps {
  users: UserWithUserLocations[];
  assignUser: (userId: string, isChecked: boolean) => void;
  onAction: () => void;
  actionLabel?: string;
  emptyText?: string;
}

const UserViewSection: React.FC<UserViewSectionProps> = ({
  users,
  assignUser,
  onAction,
  actionLabel = 'Assign User',
  emptyText = 'There is no assigned user yet.',
}) => (
  <div className="bg-white dark:bg-backgroundColor dark:border-borderColor dark:border rounded-[20px] flex flex-col px-8 py-4 gap-4 pb-10">
    <div className="flex justify-between border-b pb-3 items-center">
      <h2 className="font-semibold text-xl">Users</h2>
      <ButtonFromTheme
        outline={true}
        className="py-2 px-10 border rounded-md hover:text-white"
        onClick={onAction}
      >
        {actionLabel}
      </ButtonFromTheme>
    </div>
    {users.length === 0 ? (
      <div className="text-center py-4 text-gray-500 dark:text-gray-400">
        {emptyText}
      </div>
    ) : (
      <div className="mt-4">
        <Table
          cols={['Display Name', 'Email', 'Role', 'Active', 'Action']}
          body={users.map((user) => ({
            id: user.id,
            cells: [
              { wrap: true, text: user.name },
              { wrap: true, text: user.email },
              { wrap: true, text: user.TeamMember?.[0]?.teamRole?.name ?? '' },
              {
                wrap: true,
                element: (
                  <Switch
                    setCheckedUser={assignUser}
                    userId={user.id}
                    isActive={user.UserLocation?.[0]?.isActive ?? false}
                  />
                ),
              },
              {
                actions: [
                  {
                    text: 'Edit',
                    icon: (
                      <span className="text-[#606060] dark:text-textColor">
                        {/* Edit icon */}
                      </span>
                    ),
                    onClick: () => {
                      // Edit action
                    },
                  },
                  {
                    text: 'Options',
                    icon: (
                      <span className="text-[#606060] dark:text-textColor">
                        {/* Options icon */}
                      </span>
                    ),
                    onClick: () => {
                      // Options action
                    },
                  },
                ],
              },
            ],
          }))}
        />
      </div>
    )}
  </div>
);

export default UserViewSection;
