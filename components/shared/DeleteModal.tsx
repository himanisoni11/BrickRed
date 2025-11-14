import React, { useState, useEffect, useCallback } from 'react';
import ButtonFromTheme from '@/components/shared/ButtonFromTheme';
import { TrashIcon, XMarkIcon } from '@heroicons/react/24/outline';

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
  placement?: 'center' | 'top';
  topOffset?: number;
  // New: popover support
  variant?: 'modal' | 'popover';
  anchorRect?: DOMRect | null;
  offset?: number;
  backdrop?: 'dim' | 'transparent';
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
  placement = 'center',
  topOffset = 32,
  // New defaults for popover
  variant = 'modal',
  anchorRect = null,
  offset = 8,
  backdrop = 'dim',
}) => {
  const [deleteConfirmText, setDeleteConfirmText] = useState('');

  const handleConfirm = useCallback(() => {
    // Validate typed confirmation if required
    if (allowTypedConfirmation && deleteConfirmText !== resourceName) return;
    onConfirm();
  }, [allowTypedConfirmation, deleteConfirmText, resourceName, onConfirm]);

  const handleClose = useCallback(() => {
    setDeleteConfirmText('');
    onClose();
  }, [onClose]);

  const isConfirmDisabled = useCallback(() => {
    if (isDeleting) return true;
    if (allowTypedConfirmation && resourceName) {
      return deleteConfirmText !== resourceName;
    }
    return false;
  }, [isDeleting, allowTypedConfirmation, resourceName, deleteConfirmText]);

  // Keyboard event handlers
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        handleClose();
      } else if (event.key === 'Enter' && !isConfirmDisabled()) {
        event.preventDefault();
        handleConfirm();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
      return () => document.removeEventListener('keydown', handleKeyDown);
    }
  }, [isOpen, handleClose, handleConfirm, isConfirmDisabled]);

  // If popover and have an anchor, compute positioning
  const usePopover = variant === 'popover' && !!anchorRect;

  // Better positioning logic
  const popoverWidth = 160;
  const popoverHeight = 50;

  let popoverStyle: React.CSSProperties | undefined;

  if (usePopover) {
    const viewportHeight = window.innerHeight;
    const viewportWidth = window.innerWidth;

    // Determine if we should show above or below - prefer above for shorter mouse travel
    const spaceAbove = anchorRect!.top;
    const spaceBelow = viewportHeight - anchorRect!.bottom;
    const preferAbove = spaceAbove > popoverHeight + offset;

    // Calculate vertical position - closer to the button
    let top: number;
    if (preferAbove) {
      top = anchorRect!.top - popoverHeight - 4; // Reduced offset for closer positioning
    } else {
      top = anchorRect!.bottom + 4; // Reduced offset for closer positioning
    }

    // Calculate horizontal position (center on button, but keep in viewport)
    let left = anchorRect!.left + anchorRect!.width / 2 - popoverWidth / 2;

    // Keep popover in viewport horizontally
    if (left < 10) left = 10;
    if (left + popoverWidth > viewportWidth - 10) {
      left = viewportWidth - popoverWidth - 10;
    }

    popoverStyle = {
      position: 'fixed',
      top: Math.max(10, top),
      left,
      width: popoverWidth,
      zIndex: 9999999,
    };
  }

  // MOVED: Early return AFTER all hooks
  if (!isOpen) return null;

  return (
    <div
      className={`fixed inset-0 ${backdrop === 'dim' ? 'bg-black bg-opacity-50' : ''} z-[9999998]`}
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      {usePopover ? (
        <div style={popoverStyle}>
          <div className="relative bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-3 shadow-2xl shadow-black/20">
            {/* Arrow - position based on button center vs popover center */}
            {(() => {
              const buttonCenter = anchorRect!.left + anchorRect!.width / 2;
              const popoverLeft = popoverStyle?.left as number;
              const arrowLeft = Math.max(
                8,
                Math.min(popoverWidth - 8, buttonCenter - popoverLeft)
              );

              const spaceAbove = anchorRect!.top;
              const showAbove = spaceAbove > popoverHeight + 4; // Adjusted for closer positioning

              return (
                <div
                  className={`absolute w-2 h-2 rotate-45 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 ${
                    showAbove
                      ? 'bottom-[-4px] border-t-0 border-l-0'
                      : 'top-[-4px] border-b-0 border-r-0'
                  }`}
                  style={{ left: arrowLeft - 4 }}
                />
              );
            })()}

            {/* Content in horizontal layout */}
            <div className="flex items-center justify-between">
              <p className="text-xs text-gray-700 dark:text-gray-300">
                {confirmText}?
              </p>

              {/* Icon buttons with circular hover effects */}
              <div className="flex items-center gap-1 ml-2">
                <button
                  type="button"
                  onClick={handleClose}
                  disabled={isDeleting}
                  className="w-5 h-5 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                  aria-label="Cancel"
                >
                  <XMarkIcon className="w-3 h-3 text-gray-600 dark:text-gray-400" />
                </button>
                <button
                  type="button"
                  onClick={handleConfirm}
                  disabled={isConfirmDisabled()}
                  className="w-5 h-5 rounded-full hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors disabled:cursor-not-allowed flex items-center justify-center text-red-600 dark:text-red-400"
                  aria-label="Delete"
                >
                  {isDeleting ? (
                    <svg
                      className="animate-spin h-2.5 w-2.5"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      ></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      ></path>
                    </svg>
                  ) : (
                    <TrashIcon className="w-3 h-3" />
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        // Fallback to top placement when no anchor (instead of center)
        <div
          className="flex justify-center items-start h-full"
          style={{ paddingTop: 80 }}
        >
          <div className="bg-white dark:bg-backgroundColor dark:border-borderColor dark:border rounded-lg p-6 max-w-md w-full mx-4 shadow-xl">
            <h3 className="text-lg font-semibold mb-2 text-red-600">{title}</h3>
            <div className="mb-4">
              <p className="text-sm leading-6 text-gray-600 dark:text-gray-300 mb-3">
                {description}
              </p>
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
      )}
    </div>
  );
};

export default DeleteModal;
