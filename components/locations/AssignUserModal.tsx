import React, { useState, useEffect } from 'react';
import { IoClose } from 'react-icons/io5';
import { Table } from '../shared/table/Table';
import { defaultHeaders } from '@/lib/common';
import ButtonFromTheme from '../shared/ButtonFromTheme';
import { UserWithUserLocations } from 'hooks/useLocationHooks';

interface AssignUserModalProps {
  setAssignedUsers: React.Dispatch<React.SetStateAction<UserWithUserLocations[]>>;
  isOpen: boolean;
  onClose: () => void;
  teamSlug: string;
  locationName: string;
  locationId: string;
}

const AssignUserModal: React.FC<AssignUserModalProps> = ({
  setAssignedUsers,
  isOpen,
  onClose,
  teamSlug,
  locationName,
  locationId,
}) => {
  const [users, setUsers] = useState<UserWithUserLocations[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);

  useEffect(() => {
    // Only fetch when modal is open
    if (isOpen) {
      setLoading(true);
      setError(null);

      const fetchUsers = async () => {
        try {
          const response = await fetch(`/api/teams/${teamSlug}/users`, {
            headers: defaultHeaders,
          });

          if (!response.ok) {
            throw new Error('Failed to fetch users');
          }

          const data = await response.json();
          setUsers(data);
        } catch (err: any) {
          setError(err.message || 'Something went wrong');
        } finally {
          setLoading(false);
        }
      };

      fetchUsers();
    }
  }, [teamSlug, isOpen]);

  const handleSave = async () => {
    if (selectedUsers.length === 0) {
      onClose();
      return;
    }

    try {
      // If we have a locationId (not creating a new location), call the API
      if (locationId) {
        const response = await fetch(
          `/api/teams/${teamSlug}/locations/${locationId}/users`,
          {
            method: 'POST',
            headers: {
              ...defaultHeaders,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ userIds: selectedUsers }),
          }
        );

        if (!response.ok) {
          throw new Error('Failed to assign users');
        }
      }

      // Update the assigned users list in the parent component
      setAssignedUsers((prev) => {
        const newUsers = users.filter((user) =>
          selectedUsers.includes(user.id)
        );
        // Filter out any duplicates
        const uniqueNewUsers = newUsers.filter(
          (newUser) => !prev.some((existingUser) => existingUser.id === newUser.id)
        );
        return [...prev, ...uniqueNewUsers];
      });

      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to assign users');
    }
  };

  const handleToggleUser = (userId: string) => {
    setSelectedUsers((prevSelected) => {
      if (prevSelected.includes(userId)) {
        return prevSelected.filter((id) => id !== userId);
      } else {
        return [...prevSelected, userId];
      }
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black bg-opacity-50 flex items-center justify-center">
      <div className="relative bg-white dark:bg-backgroundColor dark:border dark:border-borderColor w-full max-w-2xl mx-auto rounded-lg shadow-lg">
        <div className="p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold">
              Assign Users to {locationName || 'Location'}
            </h2>
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700 dark:text-gray-400"
            >
              <IoClose size={24} />
            </button>
          </div>

          {error && (
            <div className="bg-red-100 text-red-700 p-3 mb-4 rounded-md">
              {error}
            </div>
          )}

          {loading ? (
            <div className="py-4 text-center">Loading users...</div>
          ) : users.length === 0 ? (
            <div className="py-4 text-center">No users available</div>
          ) : (
            <div className="max-h-96 overflow-y-auto">
              <Table
                cols={['', 'Name', 'Email', 'Role']}
                body={users.map((user) => {
                  return {
                    id: user.id,
                    cells: [
                      {
                        element: (
                          <input
                            type="checkbox"
                            checked={selectedUsers.includes(user.id)}
                            onChange={() => handleToggleUser(user.id)}
                            className="h-4 w-4 text-primary rounded focus:ring-primary border-gray-300"
                          />
                        ),
                      },
                      { wrap: true, text: user.name },
                      { wrap: true, text: user.email },
                      { 
                        wrap: true, 
                        text: user.TeamMember ? 
                          user.TeamMember[0]?.teamRole?.name || 'Member' : 
                          'Member'
                      },
                    ],
                  };
                })}
              />
            </div>
          )}

          <div className="flex justify-end mt-6 gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 bg-gray-100 dark:bg-surfaceColor text-gray-700 dark:text-gray-300 rounded-md hover:bg-gray-200"
            >
              Cancel
            </button>
            <ButtonFromTheme
              onClick={handleSave}
              disabled={loading || selectedUsers.length === 0}
              className="px-4 py-2 rounded-md"
            >
              Assign Users
            </ButtonFromTheme>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AssignUserModal;
