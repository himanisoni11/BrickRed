/* eslint-disable i18next/no-literal-string */
import React, { useState, useEffect } from 'react';
import React, { useState, useEffect } from 'react';
import { useFormik } from 'formik';
import { useRouter } from 'next/router';
import * as Yup from 'yup';
import { WithLoadingAndError } from '@/components/shared';
import useCanAccess from 'hooks/useCanAccess';
import { GetServerSidePropsContext } from 'next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { usePurchasedLicense } from 'hooks/usePurchasedLicenseHooks';
import AddUser from 'components/users/AddUser';
import ManageOrBuyLicenses from '@/components/licenses/ManageOrBuyLicenses';
import {
  useCreateLocation,
  useLocationUserManagement,
  UserWithUserLocations,
} from 'hooks/useLocationHooks';
import LocationHeader from '@/components/locations/LocationHeader';
import LocationForm from '@/components/locations/LocationForm';
import ContactInfoForm from '@/components/locations/ContactInfoForm';
import UsersSection from '@/components/locations/UsersSection';
import LicensesSection from '@/components/locations/LicensesSection';
import FormActions from '@/components/locations/FormActions';
import ButtonFromTheme from '@/components/shared/ButtonFromTheme';
import { useTenantAccess } from 'utils/tenantAccess';
import ZoneForm from '@/components/zones/ZoneForm';
import AssignUserModal from '@/components/locations/AssignUserModal';
import ZonesSection from '@/components/zones/ZonesSection';
import bulls from 'assets/icons/bulls.svg';
import cows from 'assets/icons/cows.svg';
import calves from 'assets/icons/calves.svg';
import Image from 'next/image';
import NumberInput from '@/components/locations/NumberInput';
import bulls from 'assets/icons/bulls.svg';
import cows from 'assets/icons/cows.svg';
import calves from 'assets/icons/calves.svg';
import Image from 'next/image';
import NumberInput from '@/components/locations/NumberInput';

const NewLocation = () => {
  const router = useRouter();
  const { slug } = router.query;

  const [teamUsers, setTeamUsers] = useState<UserWithUserLocations[]>([]);
  const [showAddUserModal, setShowAddUserModal] = useState(false);
  const { canAccess, isLoading: isPermissionsLoading } = useCanAccess();
  const [isLicenseModalOpen, setIsLicenseModalOpen] = useState(false);
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [isZoneModalOpen, setIsZoneModalOpen] = useState(false);
  const [zones, setZones] = useState<any[]>([]);

  // State for active livestock filtering
  const [activeLivestockIds, setActiveLivestockIds] = useState<string[]>([]);

  // Define Animal type for consistency
  type Animal = {
    id: string;
    name: string;
    activeAnimal: number;
    inactiveAnimal: number;
  };

  // State for active livestock filtering
  const [activeLivestockIds, setActiveLivestockIds] = useState<string[]>([]);

  // Define Animal type for consistency
  type Animal = {
    id: string;
    name: string;
    activeAnimal: number;
    inactiveAnimal: number;
  };

  // Get tenant type access information
  const { tenantType, isLoading: isTenantLoading } = useTenantAccess();
  const isFarmTenant = tenantType === 'Farm';
  const isPPETenant = tenantType === 'PPE';
  const locationTypeName = isPPETenant ? 'Facility' : isFarmTenant ? 'Farm' : 'Location';

  // Function to get location type name based on tenant
  const getLocationTypeName = () => {
    if (isPPETenant) return 'Facility';
    if (isFarmTenant) return 'Farm';
    return 'Location';
  };

  const handleOpenLicenseModal = () => setIsLicenseModalOpen(true);
  const handleCloseLicenseModal = () => setIsLicenseModalOpen(false);
  const handleOpenUserModal = () => setIsUserModalOpen(true);
  const handleCloseUserModal = () => setIsUserModalOpen(false);
  const handleOpenZoneModal = () => setIsZoneModalOpen(true);
  const handleCloseZoneModal = () => setIsZoneModalOpen(false);

  // Fetch active livestock
  useEffect(() => {
    async function fetchActiveLivestock() {
      if (!slug) return;
      try {
        const response = await fetch(`/api/teams/${slug}/livestock-items`);
        if (response.ok) {
          const result = await response.json();
          if (result.success && Array.isArray(result.data)) {
            setActiveLivestockIds(result.data.filter((item: { id: string; active: boolean }) => item.active).map((item: { id: string }) => item.id));
          }
        }
      } catch (e) {
        setActiveLivestockIds([]);
      }
    }
    fetchActiveLivestock();
  }, [slug]);

  // Fetch active livestock
  useEffect(() => {
    async function fetchActiveLivestock() {
      if (!slug) return;
      try {
        const response = await fetch(`/api/teams/${slug}/livestock-items`);
        if (response.ok) {
          const result = await response.json();
          if (result.success && Array.isArray(result.data)) {
            setActiveLivestockIds(result.data.filter((item: { id: string; active: boolean }) => item.active).map((item: { id: string }) => item.id));
          }
        }
      } catch (e) {
        setActiveLivestockIds([]);
      }
    }
    fetchActiveLivestock();
  }, [slug]);

  const {
    createLocation,
    isCreating,
    error: createError,
  } = useCreateLocation(slug as string);

  const {
    isPurchasedLicenseLoading,
    isPurchasedLicenseError,
    purchasedLicenses,
  } = usePurchasedLicense(slug as string);

  const groupFieldClass =
    'bg-white dark:bg-surfaceColor border border-borderColor text-headerColor rounded-[20px] flex flex-col px-8 py-4 gap-4 pb-10';
  const inputClass =
    'bg-backgroundColor rounded-[5px] border border-borderColor text-hoverTextColor hover:bg-hoverColor placeholder:text-textColor p-2 outline-none';


  // Define available animals dynamically based on active livestock
  const availableAnimals: Animal[] = [
    { id: 'bulls', name: 'Bulls', activeAnimal: 0, inactiveAnimal: 0 },
    { id: 'cows', name: 'Cows', activeAnimal: 0, inactiveAnimal: 0 },
    { id: 'calves', name: 'Calves', activeAnimal: 0, inactiveAnimal: 0 },
  ];

  // Only show animals that are enabled for the team
  const enabledAnimals: Animal[] = availableAnimals.filter(animal =>
    activeLivestockIds.length === 0 || activeLivestockIds.includes(animal.id)
  );

  // Generate initial values for Formik
  const generateAnimalInitialValues = (animals: Animal[]) => {
    const counts: Record<string, number> = {};
    animals.forEach(animal => {
      const keyActive = `${animal.name.toLowerCase()}Active`;
      const keyInactive = `${animal.name.toLowerCase()}Inactive`;
      counts[keyActive] = 0;
      counts[keyInactive] = 0;
    });
    return counts;
  };

  const formik = useFormik({
    initialValues: {
      locationName: '',
      address1: '',
      address2: '',
      zip: '',
      state: '',
      city: '',
      phoneNumber: '',
      email: '',
      ...generateAnimalInitialValues(enabledAnimals),
    },
    validationSchema: Yup.object().shape({
      locationName: Yup.string().required('Location name is required'),
      address1: Yup.string().required('Address Line 1 is required'),
      zip: Yup.string().required('Zip code is required'),
      state: Yup.string().required('State is required'),
      city: Yup.string().required('City is required'),
      phoneNumber: Yup.string().required('Phone number is required'),
      email: Yup.string().email('Invalid email format'),
    }),
    onSubmit: async (values) => {
      // Collect dynamic animal counts in a type-safe way
      const animalCounts: { [animalType: string]: { active: number; inactive: number } } = {};
      enabledAnimals.forEach(animal => {
        animalCounts[animal.name] = {
          active: Number(values[`${animal.name.toLowerCase()}Active`] || 0),
          inactive: Number(values[`${animal.name.toLowerCase()}Inactive`] || 0)
        };
      });

      const result = await createLocation({
        locationName: values.locationName,
        address1: values.address1,
        address2: values.address2,
        zip: values.zip,
        state: values.state,
        city: values.city,
        phoneNumber: values.phoneNumber,
        email: values.email,
        animalCounts,
        ...(isPPETenant ? { zones } : {})
      });

      if (result && result.id && teamUsers.length > 0) {
        const locationUserManagement = useLocationUserManagement(
          slug as string,
          result.id
        );
        await locationUserManagement.assignMultipleUsers(
          teamUsers.map((user) => user.id)
        );
      }

      if (result) {
        router.push(`/teams/${slug}/locations`);
      }
    },
  });

  const getTotalAnimals = () => {
    let totalActive = 0;
    let totalInactive = 0;
    Object.keys(formik.values).forEach((key) => {
      if (key.endsWith('Active')) {
        totalActive += Number(formik.values[key] ?? 0);
      }
      if (key.endsWith('Inactive')) {
        totalInactive += Number(formik.values[key] ?? 0);
      }
    });
    const totalAnimals = totalActive + totalInactive;
    let totalActive = 0;
    let totalInactive = 0;
    Object.keys(formik.values).forEach((key) => {
      if (key.endsWith('Active')) {
        totalActive += Number(formik.values[key] ?? 0);
      }
      if (key.endsWith('Inactive')) {
        totalInactive += Number(formik.values[key] ?? 0);
      }
    });
    const totalAnimals = totalActive + totalInactive;
    return { totalAnimals, totalActive, totalInactive };
  };

  const { totalAnimals, totalActive, totalInactive } = getTotalAnimals();

  const toggleUserStatus = async (userId: string, isActive: boolean) => {
    console.log(`Toggle user ${userId} to ${isActive ? 'active' : 'inactive'}`);
  };


  const isAccessible = canAccess('location', ['create']);

  if (!isAccessible) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] bg-[#f6f6fa] dark:bg-backgroundColor p-4 md:p-8 rounded-[20px] border dark:border-borderColor">
        <div className="w-16 h-16 mb-4 flex items-center justify-center rounded-full bg-red-100 dark:bg-red-900">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-8 w-8 text-white"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
            />
          </svg>
        </div>
        <h2 className="text-xl md:text-2xl font-bold text-[#17355D] dark:text-white mb-2 text-center">
          Access Restricted
        </h2>
        <p className="text-[#5E6C84] dark:text-gray-300 text-center max-w-md mb-6">
          You do not have permission to create a new location. Please contact
          your administrator for access.
        </p>
        <ButtonFromTheme
          onClick={() => router.back()}
          outline
          className="bg-[#16355D] hover:bg-[#BA2025] text-white dark:text-black py-2 px-6 rounded-md transition-colors w-full md:w-auto"
        >
          Go Back
        </ButtonFromTheme>
      </div>
    );
  }

  const handleAddZone = (zone) => {
    setZones([...zones, zone]);
    setIsZoneModalOpen(false);
  };

  return (
    <WithLoadingAndError
      isLoading={isCreating || isTenantLoading || isPermissionsLoading || isTenantLoading || isPurchasedLicenseLoading}
      error={createError}
    >
      <form
        onSubmit={formik.handleSubmit}
        className="bg-[#f6f6fa] dark:bg-backgroundColor p-4 md:p-6 py-5 lg:px-8"
      >
        <div className="flex flex-col gap-4 max-w-full">
          <LocationHeader
            title={`New ${locationTypeName}`}
            subtitle={`Fill in the details below to add a ${locationTypeName.toLowerCase()}`}
            onBack={() => router.back()}
            actionLabel="Cancel"  
          />

          <LocationForm
            formik={formik}
            inputClass={inputClass}
            groupFieldClass={groupFieldClass}
            locationTypeName={locationTypeName}
          />

          <ContactInfoForm
            formik={formik}
            inputClass={inputClass}
            groupFieldClass={groupFieldClass}
          />

          {/* Show animal count form only for FARM tenant type */}
          {isFarmTenant && (
            <div className="bg-white dark:bg-backgroundColor dark:border-borderColor dark:border rounded-[20px] flex flex-col px-8 py-4 gap-4 pb-10 ">
              <div>
                <h2 className="text-poppins font-semibold text-xl">
                  Animal Information
                </h2>
                <p className="text-poppins font-normal">
                  Please Enter number of Active Animals
                </p>
              </div>
              <div className="flex gap-6">
                {enabledAnimals.length === 0 ? (
                  <p className="text-gray-500 text-center w-full py-8">
                    No animals configured. Please check Configure Livestock settings.
                  </p>
                ) : (
                  enabledAnimals.map((animal) => {
                    const icon = animal.name === 'Bulls' ? bulls.src : animal.name === 'Cows' ? cows.src : animal.name === 'Calves' ? calves.src : bulls.src;
                    const activeKey = `${animal.name.toLowerCase()}Active`;
                    const inactiveKey = `${animal.name.toLowerCase()}Inactive`;
                    const activeValue = typeof formik.values[activeKey] === 'number' ? formik.values[activeKey] : 0;
                    const inactiveValue = typeof formik.values[inactiveKey] === 'number' ? formik.values[inactiveKey] : 0;
                    return (
                      <div
                        key={animal.id}
                        className="flex flex-col bg-[#F6FAFF] rounded-[20px] p-6 flex-1 gap-6 dark:bg-surfaceColor"
                      >
                        <div className="flex gap-6 items-center justify-start">
                          <Image
                            src={icon}
                            width={15}
                            height={15}
                            alt={animal.name}
                            className="w-20 h-20"
                          />
                          <p className="text-poppins font-semibold text-[#17355D] dark:text-textColor text-2xl">
                            {animal.name}
                          </p>
                        </div>
                        <div className="flex">
                          <div className="flex-1">
                            <p>Active</p>
                            <NumberInput
                              name={activeKey}
                              formik={formik}
                              title={''}
                            />
                          </div>
                          <div className="flex-1">
                            <p>Inactive</p>
                            <NumberInput
                              name={inactiveKey}
                              formik={formik}
                              title={''}
                            />
                          </div>
                        </div>
                        <div className="mt-6 font-medium text-left">
                          {`Total ${animal.name}: ${activeValue + inactiveValue}`}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
              {enabledAnimals.length > 0 && (
                <div className="mt-6 py-4 px-8 font-medium text-left bg-[#F6FAFF] rounded-[20px] flex flex-col dark:bg-backgroundColor">
                  <p className="font-semibold">{`Total Animals: ${totalAnimals}`}</p>
                  <div className="flex gap-2">
                    <p>{`Total Active Animals: ${totalActive}`}</p>
                    <p> | </p>
                    <p>{`Total Inactive Animals: ${totalInactive}`}</p>
                  </div>
                </div>
              )}
            </div>
            <div className="bg-white dark:bg-backgroundColor dark:border-borderColor dark:border rounded-[20px] flex flex-col px-8 py-4 gap-4 pb-10 ">
              <div>
                <h2 className="text-poppins font-semibold text-xl">
                  Animal Information
                </h2>
                <p className="text-poppins font-normal">
                  Please Enter number of Active Animals
                </p>
              </div>
              <div className="flex gap-6">
                {enabledAnimals.length === 0 ? (
                  <p className="text-gray-500 text-center w-full py-8">
                    No animals configured. Please check Configure Livestock settings.
                  </p>
                ) : (
                  enabledAnimals.map((animal) => {
                    const icon = animal.name === 'Bulls' ? bulls.src : animal.name === 'Cows' ? cows.src : animal.name === 'Calves' ? calves.src : bulls.src;
                    const activeKey = `${animal.name.toLowerCase()}Active`;
                    const inactiveKey = `${animal.name.toLowerCase()}Inactive`;
                    const activeValue = typeof formik.values[activeKey] === 'number' ? formik.values[activeKey] : 0;
                    const inactiveValue = typeof formik.values[inactiveKey] === 'number' ? formik.values[inactiveKey] : 0;
                    return (
                      <div
                        key={animal.id}
                        className="flex flex-col bg-[#F6FAFF] rounded-[20px] p-6 flex-1 gap-6 dark:bg-surfaceColor"
                      >
                        <div className="flex gap-6 items-center justify-start">
                          <Image
                            src={icon}
                            width={15}
                            height={15}
                            alt={animal.name}
                            className="w-20 h-20"
                          />
                          <p className="text-poppins font-semibold text-[#17355D] dark:text-textColor text-2xl">
                            {animal.name}
                          </p>
                        </div>
                        <div className="flex">
                          <div className="flex-1">
                            <p>Active</p>
                            <NumberInput
                              name={activeKey}
                              formik={formik}
                              title={''}
                            />
                          </div>
                          <div className="flex-1">
                            <p>Inactive</p>
                            <NumberInput
                              name={inactiveKey}
                              formik={formik}
                              title={''}
                            />
                          </div>
                        </div>
                        <div className="mt-6 font-medium text-left">
                          {`Total ${animal.name}: ${activeValue + inactiveValue}`}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
              {enabledAnimals.length > 0 && (
                <div className="mt-6 py-4 px-8 font-medium text-left bg-[#F6FAFF] rounded-[20px] flex flex-col dark:bg-backgroundColor">
                  <p className="font-semibold">{`Total Animals: ${totalAnimals}`}</p>
                  <div className="flex gap-2">
                    <p>{`Total Active Animals: ${totalActive}`}</p>
                    <p> | </p>
                    <p>{`Total Inactive Animals: ${totalInactive}`}</p>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Show zones section only for PPE tenant type */}
          {isPPETenant && (
            <ZonesSection
              zones={zones}
              groupFieldClass={groupFieldClass}
              onAddZone={handleOpenZoneModal}
              setZones={setZones}
              locationId=""
              slug={slug as string}
            />
          )}

          <UsersSection
            users={teamUsers}
            groupFieldClass={groupFieldClass}
            onAddUser={() => setShowAddUserModal(true)}
            onAssignUser={handleOpenUserModal}
            toggleUserStatus={toggleUserStatus}
            slug={slug as string}
            locationId="" // Empty as we don't have a locationId yet
          />

          <LicensesSection
            groupFieldClass={groupFieldClass}
            isPurchasedLicenseLoading={isPurchasedLicenseLoading}
            isPurchasedLicenseError={isPurchasedLicenseError}
            purchasedLicenses={purchasedLicenses || []}
            handleOpenLicenseModal={handleOpenLicenseModal}
          />

          <FormActions
            onSave={formik.handleSubmit}
            onCancel={() => router.back()}
            saveLabel="Save Location"
          />
        </div>

        {showAddUserModal && (
          <AddUser onClose={() => setShowAddUserModal(false)} />
        )}

        <ManageOrBuyLicenses
          isOpen={isLicenseModalOpen}
          onClose={handleCloseLicenseModal}
          purchasedLicenses={purchasedLicenses}
        />

        {/* User assignment modal */}
        <AssignUserModal
          setAssignedUsers={setTeamUsers}
          isOpen={isUserModalOpen}
          onClose={handleCloseUserModal}
          teamSlug={`${slug}`}
          locationName={formik.values.locationName}
          locationId=""
        />

        {/* Zone creation modal - only for PPE tenant type */}
        {isPPETenant && (
          <ZoneForm
            isOpen={isZoneModalOpen}
            onClose={handleCloseZoneModal}
            onSave={handleAddZone}
            locationId=""
            isEdit={false}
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

export default NewLocation;
