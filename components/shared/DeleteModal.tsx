import React, { useState } from 'react';
import ButtonFromTheme from '@/components/shared/ButtonFromTheme';

interface DeleteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: string;
  resourceName?: string;
  isDeleting?: boolean;
  confirmText?: string;
  allowTypedConfirmation?: boolean;
}

const DeleteModal: React.FC<DeleteModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  description,
  resourceName = '',
  isDeleting = false,
  confirmText = 'Delete',
  allowTypedConfirmation = false,
}) => {
  const [deleteConfirmText, setDeleteConfirmText] = useState('');

  if (!isOpen) return null;

  const handleConfirm = () => {
    // Validate typed confirmation if required
    if (allowTypedConfirmation && deleteConfirmText !== resourceName) {
      return; // Don't proceed if name doesn't match
    }
    onConfirm();
  };

  const handleClose = () => {
    setDeleteConfirmText('');
    onClose();
  };

  const isConfirmDisabled = () => {
    if (isDeleting) return true;
    if (allowTypedConfirmation && resourceName) {
      return deleteConfirmText !== resourceName;
    }
    return false;
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white dark:bg-backgroundColor dark:border-borderColor dark:border rounded-lg p-6 max-w-md w-full mx-4 shadow-xl">
        <h3 className="text-lg font-semibold mb-2 text-red-600">{title}</h3>
        
        <div className="mb-4">
          <p className="text-sm leading-6 text-gray-600 dark:text-gray-300 mb-3">
            {description}
          </p>
          
          {/* Typed Confirmation Input - Only show if allowTypedConfirmation is true */}
          {allowTypedConfirmation && resourceName && (
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Type "{resourceName}" to confirm deletion:
              </label>
              <input
                type="text"
                value={deleteConfirmText}
                onChange={(e) => setDeleteConfirmText(e.target.value)}
                placeholder={resourceName}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-red-500 dark:bg-surfaceColor dark:text-textColor"
                autoComplete="off"
              />
              {deleteConfirmText && deleteConfirmText !== resourceName && (
                <p className="mt-1 text-xs text-red-500">
                  {resourceName} name does not match
                </p>
              )}
            </div>
          )}
        </div>

        <div className="flex justify-end space-x-3">
          <ButtonFromTheme
            type="button"
            onClick={handleClose}
            disabled={isDeleting}
            outline={true}
            className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md text-sm font-medium"
          >
            Cancel
          </ButtonFromTheme>
          <ButtonFromTheme
            type="button"
            onClick={handleConfirm}
            disabled={isConfirmDisabled()}
            className="px-4 py-2 bg-red-600 border border-transparent rounded-md text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isDeleting ? 'Deleting...' : confirmText}
          </ButtonFromTheme>
        </div>
      </div>
    </div>
  );
};

export default DeleteModal;
                   