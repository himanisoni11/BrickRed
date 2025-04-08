import React from 'react';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import ButtonFromTheme from '@/components/shared/ButtonFromTheme';
import { IoClose } from 'react-icons/io5';
import { Zone } from '../../services/zoneService';

interface ZoneFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (zoneData: Partial<Zone>) => void;
  initialValues?: Partial<Zone> | null;
  locationId: string;
  isEdit: boolean;
}

const ZoneForm: React.FC<ZoneFormProps> = ({
  isOpen,
  onClose,
  onSave,
  initialValues,
  locationId,
  isEdit,
}) => {
  const getTeamSlug = () => {
    // Use window.location in browser context
    if (typeof window !== 'undefined') {
      const pathParts = window.location.pathname.split('/');
      const teamIndex = pathParts.indexOf('teams');
      if (teamIndex !== -1 && pathParts.length > teamIndex + 1) {
        return pathParts[teamIndex + 1];
      }
    }
    return '';
  };

  const formik = useFormik({
    initialValues: initialValues || {
      name: '',
      description: '',
    },
    validationSchema: Yup.object({
      name: Yup.string().required('Zone name is required'),
      description: Yup.string(),
    }),
    onSubmit: async (values) => {
      if (isEdit && initialValues?.id) {
        try {
          // If we have a real location ID and zone ID, update on the server
          if (locationId && !locationId.startsWith('temp-')) {
            const teamSlug = getTeamSlug();
            await fetch(`/api/teams/${teamSlug}/locations/${locationId}/zones/${initialValues.id}`, {
              method: 'PUT',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify(values),
            });
          }
          
          // Call parent's onSave function
          onSave(values);
        } catch (error) {
          console.error('Failed to update zone:', error);
          alert('Failed to update zone. Please try again.');
        }
      } else {
        try {
          // If we have a real location ID, save to the server
          if (locationId && !locationId.startsWith('temp-')) {
            const teamSlug = getTeamSlug();
            const response = await fetch(`/api/teams/${teamSlug}/locations/${locationId}/zones`, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify(values),
            });
            
            if (response.ok) {
              const newZone = await response.json();
              onSave(newZone);
              return;
            }
          }
          
          // If server save fails or we're working with a temp location, use the values directly
          onSave(values);
        } catch (error) {
          console.error('Failed to create zone:', error);
          // Still save locally if API call fails
          onSave(values);
        }
      }
    },
  });

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black bg-opacity-50 flex items-center justify-center">
      <div className="relative bg-white dark:bg-backgroundColor dark:border dark:border-borderColor w-full max-w-md mx-auto rounded-lg shadow-lg">
        <div className="p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold">
              {isEdit ? 'Edit Zone' : 'Add New Zone'}
            </h2>
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700 dark:text-gray-400"
            >
              <IoClose size={24} />
            </button>
          </div>

          <form onSubmit={formik.handleSubmit}>
            <div className="mb-4">
              <label htmlFor="name" className="block mb-2 font-medium">
                Zone Name*
              </label>
              <input
                id="name"
                name="name"
                type="text"
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                value={formik.values.name}
                className="w-full p-2 border border-gray-300 dark:border-borderColor dark:bg-surfaceColor rounded-md"
              />
              {formik.touched.name && formik.errors.name ? (
                <div className="text-red-500 mt-1">{formik.errors.name}</div>
              ) : null}
            </div>

            <div className="mb-6">
              <label htmlFor="description" className="block mb-2 font-medium">
                Description
              </label>
              <textarea
                id="description"
                name="description"
                rows={3}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                value={formik.values.description ?? ""}
                className="w-full p-2 border border-gray-300 dark:border-borderColor dark:bg-surfaceColor rounded-md"
              />
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 dark:bg-surfaceColor dark:text-gray-300 rounded-md hover:bg-gray-200"
              >
                Cancel
              </button>
              <ButtonFromTheme 
                type="submit" 
                className="px-4 py-2 text-sm font-medium text-white rounded-md"
              >
                {isEdit ? 'Update Zone' : 'Add Zone'}
              </ButtonFromTheme>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ZoneForm;
