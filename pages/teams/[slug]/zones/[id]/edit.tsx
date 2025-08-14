import React, { useState } from 'react';
import { useFormik } from 'formik';
import { useRouter } from 'next/router';
import * as Yup from 'yup';
import {
  Error as ErrorComponent,
  Loading,
  WithLoadingAndError,
} from '@/components/shared';
import { GetServerSidePropsContext } from 'next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import ButtonFromTheme from '@/components/shared/ButtonFromTheme';
import { IoIosArrowBack } from 'react-icons/io';
// Import custom hooks
import { useZoneDetails } from '@/components/teamDashboard/liveMonitoring/hooks';
import PastureSelect from 'components/pasture/PastureSelect';
import { usePastures } from 'hooks/herdManagement/usePastures';
import { useTenantAccess } from 'utils/tenantAccess';

const EditZone = () => {
  const router = useRouter();
  const { slug, id: zoneId } = router.query;

  // Check tenant type for conditional features
  const { tenantType, isLoading: isTenantLoading } = useTenantAccess();
  const isFarmTenant = tenantType === 'Farm';

  // Use custom hooks for fetching zone details
  const {
    zoneDetails: zone,
    isLoading,
    error,
  } = useZoneDetails(slug as string, zoneId as string);

  const [isUpdating, setIsUpdating] = useState(false);
  const [updateError, setUpdateError] = useState<Error | null>(null);

  // Add modal state for pasture selection
  const [isPastureSelectOpen, setIsPastureSelectOpen] = useState(false);

  // Fetch pastures only for Farm tenants
  const { pastures = [], isLoading: isPasturesLoading, associatePasturesWithZone } = usePastures(
    isFarmTenant ? (slug as string) : ''
  );

  // Get selected pasture IDs for this zone
  const selectedPastureIds = (zone?.pastures || []).map((p: any) => p.id);

  // Handler for saving selected pastures (now calls API)
  const handleSavePastures = async (selectedIds: string[]) => {
    if (!zone || !zone.locationId) {
      setIsPastureSelectOpen(false);
      return;
    }
    try {
      await associatePasturesWithZone(zone.locationId, zone.id, selectedIds);
      setIsPastureSelectOpen(false);
    } catch (err) {
      // Optionally show error to user
      console.error('Failed to associate pastures:', err);
      setIsPastureSelectOpen(false);
    }
  };

  const formik = useFormik({
    initialValues: {
      zoneName: zone?.name || '',
      description: zone?.description || '',
    },
    enableReinitialize: true,
    validationSchema: Yup.object().shape({
      zoneName: Yup.string().required('Zone name is required'),
      description: Yup.string(),
    }),
    onSubmit: async (values) => {
      if (!zone) return;

      try {
        setIsUpdating(true);
        setUpdateError(null);

        const response = await fetch(
          `/api/teams/${slug}/locations/${zone.locationId}/zones/${zone.id}`,
          {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              name: values.zoneName,
              description: values.description,
            }),
          }
        );

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error?.message || 'Failed to update zone');
        }

        router.push(`/teams/${slug}/zones/${zoneId}/view`);
      } catch (err) {
        console.error('Error updating zone:', err);
        setUpdateError(err as Error);
      } finally {
        setIsUpdating(false);
      }
    },
  });

  const groupFieldClass =
    'bg-white border-borderColor border rounded-[20px] flex flex-col px-8 py-4 gap-4 pb-10';

  const inputClass =
    'bg-backgroundColor border hover:bg-hoverColor  border-borderColor placeholder:text-textColor text-hoverTextColor p-2 rounded-[0px] outline-none';

  return (
    <WithLoadingAndError
      isLoading={isLoading || isUpdating || isTenantLoading}
      error={error || updateError}
    >
      <form
        onSubmit={formik.handleSubmit}
        className="bg-[#f6f6fa] dark:bg-backgroundColor py-5 px-4 lg:px-8"
      >
        <div className="flex flex-col gap-4">
          {/* Header */}
          <header className="flex justify-between items-center">
            <div className="flex items-start">
              <button
                type="button"
                onClick={() => router.back()}
                className="text-3xl mt-1 text-[#5E6C84]"
              >
                <IoIosArrowBack />
              </button>
              <div className="ml-2">
                <h1 className="text-4xl font-semibold font-montserrat">
                  Edit Zone
                </h1>
                <p className="text-[#5E6C84]">
                  Update the details of {zone?.name}
                </p>
              </div>
            </div>
            <ButtonFromTheme
              type="button"
              className="border border-solid rounded-md py-1 px-6"
              onClick={() => router.back()}
              outline={true}
            >
              Cancel
            </ButtonFromTheme>
          </header>

          {/* Zone Information */}
          <div className={groupFieldClass}>
            <h2 className="font-semibold text-xl">Zone Information</h2>

            <div className="flex flex-col gap-2">
              <div className="flex flex-col">
                <label htmlFor="zoneName" className="mb-1">
                  Zone Name*
                </label>
                <input
                  id="zoneName"
                  name="zoneName"
                  placeholder="Enter zone name"
                  value={formik.values.zoneName}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  className={inputClass}
                />
                {formik.touched.zoneName && formik.errors.zoneName ? (
                  <div className="text-red-500">{formik.errors.zoneName}</div>
                ) : null}
              </div>
            </div>
          </div>

          {/* Zone Description */}
          <div className={groupFieldClass}>
            <h2 className="font-semibold text-xl">Description</h2>

            <div className="flex flex-col gap-2">
              <div className="flex flex-col">
                <label htmlFor="description" className="mb-1">
                  Zone Description
                </label>
                <textarea
                  id="description"
                  name="description"
                  placeholder="Enter zone description"
                  value={formik.values.description || ''}
                  onChange={formik.handleChange}
                  className={`${inputClass} min-h-[100px]`}
                />
              </div>
            </div>
          </div>

          {/* Location Information (read-only) */}
          <div className={groupFieldClass}>
            <h2 className="font-semibold text-xl">Location</h2>

            <div className="flex flex-col gap-2">
              <div className="flex flex-col">
                <label className="mb-1">Located in</label>
                <div className="border border-[#949494] p-2 bg-gray-50 dark:bg-surfaceColor">
                  {zone?.location?.name || 'Unknown Location'}
                </div>
              </div>
            </div>
          </div>

          {/* Pastures Tile - Only show for Farm tenants */}
          {isFarmTenant && (
            <div className={groupFieldClass}>
              <div className="flex justify-between border-b border-borderColor pb-3 items-center">
                <h2 className="font-semibold text-xl">Pastures</h2>
                <ButtonFromTheme
                  outline={true}
                  className="py-2 px-10 border rounded-md hover:text-white"
                  onClick={() => setIsPastureSelectOpen(true)}
                >
                  Edit Associated Pastures
                </ButtonFromTheme>
              </div>
              {isPasturesLoading ? (
                <div className="py-8 text-center text-gray-500">Loading pastures...</div>
              ) : (
                <div className="mt-4">
                  {selectedPastureIds.length === 0 ? (
                    <div className="text-center py-4 text-gray-500">
                      No pastures are currently associated with this zone.
                    </div>
                  ) : (
                    <ul className="divide-y divide-borderColor">
                      {pastures
                        .filter((p: any) => selectedPastureIds.includes(p.id))
                        .map((pasture: any) => (
                          <li key={pasture.id} className="py-2">
                            <span className="font-medium">{pasture.name}</span>
                            <span className="text-xs text-gray-500 ml-2">
                              {pasture.description || ''}
                              {pasture.sizeAcres ? ` • ${pasture.sizeAcres} acres` : ''}
                              {pasture.location ? ` • ${pasture.location}` : ''}
                            </span>
                          </li>
                        ))}
                    </ul>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Form Actions */}
          <div className="flex justify-end space-x-3 mt-4">
            <ButtonFromTheme
              type="button"
              className="border border-solid rounded-md py-1 px-6"
              onClick={() => router.back()}
              outline={true}
            >
              Cancel
            </ButtonFromTheme>

            <ButtonFromTheme
              type="submit"
              className="border border-solid text-white rounded-md py-1 px-6 hover:text-white"
            >
              Save Changes
            </ButtonFromTheme>
          </div>
        </div>
        {/* PastureSelect Modal - Only render for Farm tenants */}
        {isFarmTenant && (
          <PastureSelect
            isOpen={isPastureSelectOpen}
            onClose={() => setIsPastureSelectOpen(false)}
            availablePastures={pastures}
            selectedPastureIds={selectedPastureIds}
            onSave={handleSavePastures}
            title="Associate Pastures"
            subtitle="Select pastures to associate with this zone"
          />
        )}
      </form>
    </WithLoadingAndError>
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

export default EditZone;
