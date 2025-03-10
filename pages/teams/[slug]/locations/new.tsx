/* eslint-disable i18next/no-literal-string */
import React, { useState } from 'react';
import { useFormik } from 'formik';
import { useRouter } from 'next/router';
import bulls from 'assets/icons/bulls.svg';
import calves from 'assets/icons/calves.svg';
import cows from 'assets/icons/cows.svg';
import AddUser from 'components/users/AddUser';
import { defaultHeaders } from '@/lib/common';
import toast from 'react-hot-toast';
import * as Yup from 'yup';
import { IoIosArrowBack, IoIosArrowDown, IoIosArrowUp } from 'react-icons/io';
import { ApiResponse } from 'types';
import { User } from '@prisma/client';
import { Error, Loading, WithLoadingAndError } from '@/components/shared';
import { Table } from '@/components/shared/table/Table';
import { ImPencil } from 'react-icons/im';
import { BsThreeDots } from 'react-icons/bs';
import Switch from '@/components/shared/Switch';
import useCanAccess from 'hooks/useCanAccess';
import Image from 'next/image';
import { GetServerSidePropsContext } from 'next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { usePurchasedLicense } from 'hooks/usePurchasedLicenseHooks';
import ManageOrBuyLicenses from '@/components/licenses/ManageOrBuyLicenses';
import ButtonFromTheme from '@/components/shared/ButtonFromTheme';
import useColors from 'hooks/useColors';

const NewLocation = () => {
  const router = useRouter();
  const { slug } = router.query;
  const { secondaryColor } = useColors();

  const [teamUsers, setTeamUsers] = useState<User[]>([]);
  const [showAddUserModal, setShowAddUserModal] = useState(false);
  const { canAccess } = useCanAccess();
  const [isLicenseModalOpen, setIsLicenseModalOpen] = useState(false);

  const handleOpenLicenseModal = () => setIsLicenseModalOpen(true);
  const handleCloseLicenseModal = () => setIsLicenseModalOpen(false);

  const [isLoading, setIsLoading] = useState(false);
  const {
    isPurchasedLicenseLoading,
    isPurchasedLicenseError,
    purchasedLicenses,
  } = usePurchasedLicense(slug as string);
  const [isModalOpen, setIsModalOpen] = useState(false);

  console.log(setTeamUsers, isModalOpen);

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
    //TODO: create hooks for the api calls
    onSubmit: async (values) => {
      try {
        setIsLoading(true);
        const response = await fetch(`/api/teams/${slug}/locations`, {
          method: 'POST',
          headers: defaultHeaders,
          body: JSON.stringify(values),
        });

        if (!response.ok) {
          const error = await response.json();
          toast.error(error.message);
          return;
        }

        const { id } = await response.json();

        await usersToBeAssigned(teamUsers, id);
        setIsLoading(false);
        toast.success('Location created successfully');
        router.push(`/teams/${slug}/locations`);
      } catch (error) {
        toast.error(`Failed to create location, ${error}`);
      }
    },
  });

  async function usersToBeAssigned(teamUsers, locationId) {
    if (!Array.isArray(teamUsers) || teamUsers.length === 0) {
      return;
    }

    for (const userId of teamUsers) {
      const values = {
        userId,
        slug,
        locationId,
        isChecked: true, // Default to true when assigning
      };

      try {
        const response = await fetch(
          `/api/teams/${slug}/locations/${locationId}/users`,
          {
            method: 'POST',
            headers: defaultHeaders,
            body: JSON.stringify(values),
          }
        );

        const json = (await response.json()) as ApiResponse<User>;

        if (!response.ok) {
          toast.error(
            `Failed to assign user ID ${userId}: ${json.error.message}`
          );
          continue;
        }

        toast.success(`User ID ${userId} assigned successfully!`);
      } catch (error) {
        console.error(`Error assigning user ID ${userId}:`, error);
        toast.error(`Unexpected error while assigning user ID ${userId}.`);
      }
    }
  }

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

  const NumberInput = ({ name, formik, title }) => {
    const [value, setValue] = useState(formik.values[name]);

    const handleIncrement = () => {
      const newValue = value + 1;
      setValue(newValue);
      formik.setFieldValue(name, newValue);
    };

    const handleDecrement = () => {
      const newValue = value > 0 ? value - 1 : 0;
      setValue(newValue);
      formik.setFieldValue(name, newValue);
    };

    return (
      <div className="text-left text-[#5E6C84] flex flex-col flex-1">
        {title}
        <div className="flex items-center border border-[#707070] rounded overflow-hidden w-[120px]">
          <input
            type="number"
            value={value}
            onChange={(e) => {
              const newValue = Number(e.target.value);
              setValue(newValue);
              formik.setFieldValue(name, newValue);
            }}
            className="w-full bg-[#218DFA00] font-semibold text-xl placeholder:font-semibold outline-none text-center border-r"
          />
          <div className="flex flex-col">
            <button
              onClick={handleIncrement}
              className="px-2 bg-gray-200 hover:bg-gray-300 text-sm flex justify-center items-center border rounded-tr"
            >
              <IoIosArrowUp />
            </button>
            <button
              onClick={handleDecrement}
              className="px-2 bg-gray-200 hover:bg-gray-300 text-sm flex justify-center items-center"
            >
              <IoIosArrowDown />
            </button>
          </div>
        </div>
      </div>
    );
  };

  const animalInputField = ({ name, icon, formik }) => (
    <div className="flex flex-col bg-[#F6FAFF] dark:bg-backgroundColor dark:border-borderColor dark:border rounded-[20px] p-6 flex-1">
      <div className="flex gap-4 items-center justify-start">
        <Image
          src={icon}
          alt="icon"
          width={15}
          height={15}
          className="w-20 h-20"
        />
        <p className="text-poppins font-semibold text-[#17355D]">{name}</p>
      </div>
      <div className="flex mt-4">
        <NumberInput
          name={`Active`}
          formik={formik}
          title={'Active'}
        />
        <NumberInput
          name={`Inactive`}
          formik={formik}
          title={'Inactive'}
        />
      </div>
      <div className="mt-6 font-medium text-left">
        {`Total ${name}: ${formik.values[`${name.toLowerCase()}Active`] + formik.values[`${name.toLowerCase()}Inactive`]}`}
      </div>
    </div>
  );

  const isAccessible = canAccess('location', ['create']);

  if (isLoading) {
    return <Loading />;
  }

  if (!isAccessible) {
    return <p>You do not have access to create a new location.</p>;
  }

  return (
    <WithLoadingAndError isLoading={isLoading} error={null}>
      <form onSubmit={formik.handleSubmit} className="bg-[#f6f6fa] dark:bg-backgroundColor">
        <div className="flex flex-col gap-4">
          <header className="flex justify-between mb-8">
            <div className="flex items-start">
              <button
                onClick={() => router.back()}
                className="text-3xl mt-1 text-[#5E6C84]"
              >
                <IoIosArrowBack />
              </button>
              <div className=" flex flex-col ml-2">
                <h1 className="text-4xl font-semibold font-montserrat">
                  New Farm
                </h1>
                <p className="text-[#5E6C84]">
                  Fill in the details below to add a new farm location
                </p>
              </div>
            </div>
            <ButtonFromTheme
              outline={true}
              className={`border border-solid rounded-md my-2.5 px-10 hover:text-white`}
              onClick={() => router.back()}
            >
              Cancel
            </ButtonFromTheme>
          </header>
          <div className={groupFieldClass}>
            <h2 className="font-bold">Farm Location Information</h2>
            <label className="flex flex-col w-1/2 gap-2">
              Farm Name
              <input
                type="text"
                name="farmName"
                className={inputClass}
                onChange={formik.handleChange}
                value={formik.values.farmName}
                placeholder="Please enter name of the farm"
              />
            </label>
            <label className="flex flex-col w-1/2">
              Address of the farm
              <div className="flex flex-col mt-2 gap-4">
                <input
                  className={inputClass}
                  type="text"
                  name="address1"
                  onChange={formik.handleChange}
                  value={formik.values.address1}
                  placeholder="Address Line 1"
                />
                <input
                  type="text"
                  className={inputClass}
                  name="address2"
                  onChange={formik.handleChange}
                  value={formik.values.address2}
                  placeholder="Address Line 2"
                />
                <div className="flex gap-2 overflow-hidden">
                  <input
                    type="text"
                    className={`${inputClass} w-1 flex-1`}
                    name="zip"
                    onChange={formik.handleChange}
                    value={formik.values.zip}
                    placeholder="Zip Code"
                  />
                  <input
                    type="text"
                    className={`${inputClass} flex-1`}
                    name="state"
                    onChange={formik.handleChange}
                    value={formik.values.state}
                    placeholder="State"
                  />
                  <input
                    type="text"
                    className={`${inputClass} flex-1`}
                    name="city"
                    onChange={formik.handleChange}
                    value={formik.values.city}
                    placeholder="City"
                  />
                </div>
              </div>
            </label>
          </div>
          <div className={groupFieldClass}>
            <h2 className="text-poppins font-semibold">Contact Information</h2>
            <div className="flex gap-20">
              <label className="flex flex-col flex-1 gap-2">
                Phone Number
                <input
                  type="text"
                  className={inputClass}
                  name="phoneNumber"
                  onChange={formik.handleChange}
                  value={formik.values.phoneNumber}
                  placeholder="Phone Number"
                />
              </label>
              <label className="flex flex-col flex-1 gap-2">
                Email Id of the Farm Manager (Optional, if any)
                <input
                  type="email"
                  className={`${inputClass}`}
                  name="email"
                  onChange={formik.handleChange}
                  value={formik.values.email}
                  placeholder="Email Id"
                />
              </label>
            </div>
          </div>
          <div className={groupFieldClass}>
            <div>
              <h2 className="text-poppins font-semibold">Animal Information</h2>
              <p className="text-[#464A53]">
                Please Enter the number of active animals
              </p>
            </div>
            <div className="flex gap-6">
              {animalInputField({ name: 'Bulls', icon: bulls.src, formik })}
              {animalInputField({ name: 'Cows', icon: cows.src, formik })}
              {animalInputField({ name: 'Calves', icon: calves.src, formik })}
            </div>
            <div className="mt-6 py-4 px-8 font-medium text-left bg-[#F6FAFF] dark:bg-backgroundColor dark:border-borderColor dark:border rounded-[20px] flex flex-col">
              <p className="font-semibold">{`Total Animals: ${totalAnimals}`}</p>
              <div className="flex gap-2">
                <p>{`Total Active Animals: ${totalActive}`}</p>
                <p> | </p>
                <p>{`Total Inactive Animals: ${totalInactive}`}</p>
              </div>
            </div>
          </div>
          <div className={groupFieldClass}>
            <div className="flex justify-between border-b pb-3 items-center">
              <h2 className="font-semibold">Users</h2>
              <div className="flex gap-4">
                <ButtonFromTheme
                  outline={true}
                  className={`py-2 px-10 border rounded-md hover:text-white`}
                  onClick={() => setShowAddUserModal(true)}
                >
                  Add New User
                </ButtonFromTheme>
                <ButtonFromTheme
                  outline={true}
                  onClick={() => {
                    setIsModalOpen(true);
                  }}
                  className={`py-2 px-10 border  rounded-md hover:text-white`}
                >
                  Add Existing User
                </ButtonFromTheme>
              </div>
            </div>
            {teamUsers.length === 0 ? (
              <p className="text-black mt-4 text-center">
                There is no assigned user yet.
              </p>
            ) : (
              <ul className="mt-4">
                <Table
                  cols={['Display Name', 'Email', 'Role', 'Active', 'Action']}
                  body={teamUsers.map((user) => {
                    return {
                      id: user.id,
                      cells: [
                        {
                          wrap: true,
                          text: user.name,
                        },
                        { wrap: true, text: user.email },
                        { wrap: true, text: 'Member' }, // Hardcoded role
                        {
                          wrap: true,
                          element: (
                            <Switch
                              setCheckedUser={() => { }}
                              userId={user.id}
                              isActive={true}
                            />
                          ),
                        },
                        {
                          actions: [
                            {
                              text: 'Edit',
                              icon: <ImPencil className="text-[#606060]" />,
                              onClick: () => {
                                // Edit action
                              },
                            },
                            {
                              text: 'Options',
                              icon: <BsThreeDots className="text-[#606060]" />,
                              onClick: () => {
                                // Options action
                              },
                            },
                          ],
                        },
                      ],
                    };
                  })}
                />
              </ul>
            )}
          </div>
          <div className={groupFieldClass}>
            <div className="flex justify-between border-b pb-3 items-center">
              <h2 className="font-semibold">License</h2>
              <div className="flex gap-4">
                <ButtonFromTheme
                  className={`py-2 px-10 border rounded-md hover:text-white`}
                  onClick={handleOpenLicenseModal}
                >
                  Manage or Buy New License
                </ButtonFromTheme>
              </div>
            </div>
            {isPurchasedLicenseLoading ? (
              <Loading />
            ) : isPurchasedLicenseError ? (
              <Error message={isPurchasedLicenseError.message} />
            ) : purchasedLicenses && purchasedLicenses.length === 0 ? (
              <p className="text-black mt-4 text-center dark:text-white">
                You don&#x2019;t have any active License,{' '}
                <span className="text-[#1A79F8]">Buy Now</span>.
              </p>
            ) : (
              <ul className="mt-6 flex gap-2">
                {purchasedLicenses &&
                  purchasedLicenses.map((purchasedLicense, index) => (
                    <li
                      key={index}
                      className="text-[#17355D] border rounded-xl bg-[#F6F6F6] dark:bg-surfaceColor dark:text-white dark:border dark:border-borderColor flex flex-col items-start p-4 flex-1"
                    >
                      <div className="flex justify-between w-full mb-6 text-poppins font-normal">
                        <div className="flex-1">
                          <input type="checkbox" className="mr-2 accent-white" />
                          <span className="overflow-hidden text-ellipsis">
                            {purchasedLicense.License.name}
                          </span>
                        </div>
                        <span className="overflow-hidden text-ellipsis text-right">
                          ${purchasedLicense.License.price}
                        </span>
                      </div>
                      <span
                        className="overflow-hidden text-ellipsis w-full"
                        style={{
                          display: '-webkit-box',
                          WebkitLineClamp: 5,
                          WebkitBoxOrient: 'vertical',
                        }}
                      >
                        {purchasedLicense.License.description}
                      </span>
                    </li>
                  ))}
              </ul>
            )}
          </div>
          <div className="flex gap-4 px-4">
            <ButtonFromTheme
              onClick={formik.handleSubmit}
              className={`rounded-md hover:cursor-pointer text-white py-2 px-8`}
            >Save Farm</ButtonFromTheme>
            <ButtonFromTheme
              outline={true}
              className={`rounded-md py-2 px-8 border hover:text-white`}
              onClick={() => router.back()}
            >
              Cancel
            </ButtonFromTheme>
          </div>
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

/* eslint-disable i18next/no-literal-string */
