/* eslint-disable i18next/no-literal-string */
import React, { useState } from 'react';
import { useFormik } from 'formik';
import { useRouter } from 'next/router';
import * as Yup from 'yup';
import { User } from '@prisma/client';
import { Error, Loading, WithLoadingAndError } from '@/components/shared';
import useCanAccess from 'hooks/useCanAccess';
import { GetServerSidePropsContext } from 'next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { usePurchasedLicense } from 'hooks/usePurchasedLicenseHooks';
import AddUser from 'components/users/AddUser';
import ManageOrBuyLicenses from '@/components/licenses/ManageOrBuyLicenses';

// Import our custom hooks
import { useCreateLocation, useLocationUserManagement } from 'hooks/useLocationHooks';

// Import our reusable components
import LocationHeader from '@/components/locations/LocationHeader';
import FarmLocationForm from '@/components/locations/FarmLocationForm';
import ContactInfoForm from '@/components/locations/ContactInfoForm';
import AnimalCountForm from '@/components/locations/AnimalCountForm';
import UsersSection from '@/components/locations/UsersSection';
import LicensesSection from '@/components/locations/LicensesSection';
import FormActions from '@/components/locations/FormActions';

const NewLocation = () => {
  const router = useRouter();
  const { slug } = router.query;

  const [teamUsers, setTeamUsers] = useState<User[]>([]);
  const [showAddUserModal, setShowAddUserModal] = useState(false);
  const { canAccess } = useCanAccess();
  const [isLicenseModalOpen, setIsLicenseModalOpen] = useState(false);

  const handleOpenLicenseModal = () => setIsLicenseModalOpen(true);
  const handleCloseLicenseModal = () => setIsLicenseModalOpen(false);

  const [isModalOpen, setIsModalOpen] = useState(false);
  
  const { 
    createLocation, 
    isCreating, 
    error: createError 
  } = useCreateLocation(slug as string);
  
  const {
    isPurchasedLicenseLoading,
    isPurchasedLicenseError,
    purchasedLicenses,
  } = usePurchasedLicense(slug as string);

  const groupFieldClass =
    'bg-white dark:bg-backgroundColor dark:border-borderColor dark:border rounded-[20px] flex flex-col px-8 py-4 gap-4 pb-10';
  const inputClass =
    'bg-[#6A707E00] border border-[#949494] placeholder:text-[#ABAFB3] p-2 rounded-[0px] outline-none';

  const formik = useFormik({
    initialValues: {
      farmName: '',
      address1: '',
      address2: '',
      zip: '',
      state: '',
      city: '',
      phoneNumber: '',
      email: '',
      bullsActive: 0,
      bullsInactive: 0,
      cowsActive: 0,
      cowsInactive: 0,
      calvesActive: 0,
      calvesInactive: 0,
    },
    validationSchema: Yup.object().shape({
      farmName: Yup.string().required('Farm name is required'),
      address1: Yup.string().required('Address Line 1 is required'),
      zip: Yup.string().required('Zip code is required'),
      state: Yup.string().required('State is required'),
      city: Yup.string().required('City is required'),
      phoneNumber: Yup.string().required('Phone number is required'),
      email: Yup.string().email('Invalid email format'),
    }),
    onSubmit: async (values) => {
      const result = await createLocation(values);
      
      if (result && result.id && teamUsers.length > 0) {
        // After creating the location, we need to assign users
        const locationUserManagement = useLocationUserManagement(slug as string, result.id);
        await locationUserManagement.assignMultipleUsers(teamUsers.map(user => user.id));
      }
      
      if (result) {
        router.push(`/teams/${slug}/locations`);
      }
    },
  });

  const getTotalAnimals = () => {
    const totalBulls = formik.values.bullsActive + formik.values.bullsInactive;
    const totalCows = formik.values.cowsActive + formik.values.cowsInactive;
    const totalCalves =
      formik.values.calvesActive + formik.values.calvesInactive;
    const totalActive =
      formik.values.bullsActive +
      formik.values.cowsActive +
      formik.values.calvesActive;
    const totalInactive =
      formik.values.bullsInactive +
      formik.values.cowsInactive +
      formik.values.calvesInactive;
    const totalAnimals = totalBulls + totalCows + totalCalves;

    return { totalAnimals, totalActive, totalInactive };
  };

  const { totalAnimals, totalActive, totalInactive } = getTotalAnimals();

  const toggleUserStatus = async (userId: string, isActive: boolean) => {
    // This is a placeholder for new.tsx as there are no users to toggle yet
    console.log(`Toggle user ${userId} to ${isActive ? 'active' : 'inactive'}`);
  };

  const isAccessible = canAccess('location', ['create']);

  if (isCreating) {
    return <Loading />;
  }

  if (!isAccessible) {
    return <p>You do not have access to create a new location.</p>;
  }

  return (
    <WithLoadingAndError isLoading={isCreating} error={createError}>
      <form
        onSubmit={formik.handleSubmit}
        className="bg-[#f6f6fa] dark:bg-backgroundColor"
      >
        <div className="flex flex-col gap-4">
          <LocationHeader
            title="New Farm"
            subtitle="Fill in the details below to add a new farm location"
            onBack={() => router.back()}
            actionLabel="Cancel"
          />
          
          <FarmLocationForm 
            formik={formik}
            inputClass={inputClass}
            groupFieldClass={groupFieldClass}
          />
          
          <ContactInfoForm 
            formik={formik}
            inputClass={inputClass}
            groupFieldClass={groupFieldClass}
          />
          
          <AnimalCountForm 
            formik={formik}
            groupFieldClass={groupFieldClass}
            totalAnimals={totalAnimals}
            totalActive={totalActive}
            totalInactive={totalInactive}
          />
          
          <UsersSection
            users={teamUsers}
            groupFieldClass={groupFieldClass}
            onAddUser={() => setShowAddUserModal(true)}
            onAssignUser={() => setIsModalOpen(true)}
            toggleUserStatus={toggleUserStatus}
            slug={slug as string}
            locationId=""  // Empty as we don't have a locationId yet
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
            saveLabel="Save Farm"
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
