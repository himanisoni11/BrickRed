import { useState } from 'react';
import { useTranslation } from 'next-i18next';
import { useRouter } from 'next/router';
import { WithLoadingAndError } from '@/components/shared';
import { Table } from '@/components/shared/table/Table';
import Link from 'next/link';
import useLocations from 'hooks/useLocationHooks';
import { ImPencil } from 'react-icons/im';
import { BsThreeDots } from 'react-icons/bs';

// interface Location {
//   name: string;
//   id: string;
//   createdAt: Date;
//   updatedAt: Date;
//   teamId: string;
// }
import useTeams from 'hooks/useTeams';
import { MagnifyingGlassIcon } from '@heroicons/react/24/outline';
import useCanAccess from 'hooks/useCanAccess';

const Locations = () => {
  const router = useRouter();
  const { t } = useTranslation('common');
  // const [location, setLocation] = useState<Location | null>(null);
  const { teams } = useTeams();
  const { isLoading, isError, locations } = useLocations(
    teams ? teams[0].slug : ''
  );
  // const [askConfirmation, setAskConfirmation] = useState(false);
  // const [createLocationVisible, setCreateLocationVisible] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const { canAccess } = useCanAccess();

  const isAccessible = canAccess('location', ['create']);

  const { slug } = router.query;

  const currentTeamSlug = slug as string;

  function handleNewLocation() {
    router.push(`/teams/${currentTeamSlug}/locations/new`);
  }

  const filteredLocations = locations
    ? locations.filter((location) =>
        location.name.toLowerCase().includes(searchTerm.toLowerCase())
      )
    : [];

  //   const deleteLocation = async (location: Location) => {
  //     const response = await fetch(`/api/locations/${location.id}`, {
  //       method: 'DELETE',
  //       headers: defaultHeaders,
  //     });

  //     const json = (await response.json()) as ApiResponse;

  //     if (!response.ok) {
  //       toast.error(json.error.message);
  //       return;
  //     }

  //     toast.success(t('delete-location-success'));
  //     mutateLocations();
  //   };

  return (
    /* eslint-disable i18next/no-literal-string */

    <WithLoadingAndError isLoading={isLoading} error={isError}>
      <div className="space-y-3">
        <div className="flex justify-between items-center">
          <div className="space-y-3">
            <h2 className="text-xl font-semibold leading-none tracking-tight font-montserrat">
              Farms
            </h2>
            {/* <p className="text-sm text-gray-500 dark:text-gray-400">
              {t('location-listed')}
            </p> */}
          </div>
          <div className="flex gap-10">
            <div className="flex justify-center items-center h-10 bg-white rounded-md">
              {' '}
              {/* Changed items-start to items-center */}
              <MagnifyingGlassIcon className="h-5 text-center text-gray-400 ml-3" />
              <input
                type="search"
                placeholder="Search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input border-0 input-xs h-full px-3 text-sm placeholder:font-poppins placeholder:text-sm focus:border-0 active:border-0 focus:outline-none w-60"
              />
            </div>
            {isAccessible && (
              <button
                className="bg-[#16355D] rounded-md text-white font-normal px-11 h-10 flex items-center"
                onClick={() => handleNewLocation()}
              >
                + Add New Farm
              </button>
            )}
          </div>
        </div>

        <Table
          heading="Active Farms"
          cols={[
            'Farm Name',
            t('Location (City)'),
            t('Address'),
            t('bulls'),
            t('cows'),
            t('calves'),
            t('total'),
            t('actions'),
          ]}
          body={filteredLocations.map((location) => {
            const totalAnimals = location.Animal.reduce(
              (sum, animal) =>
                sum + animal.activeAnimal + animal.inactiveAnimal,
              0
            );
            return {
              id: location.id,
              cells: [
                {
                  wrap: true,
                  element: (
                    <Link
                      href={`/teams/${currentTeamSlug}/locations/${location.id}/view`}
                    >
                      <div className="flex items-center justify-start space-x-2">
                        <span className="underline">{location.name}</span>
                      </div>
                    </Link>
                  ),
                },
                { wrap: true, text: location.city },
                { wrap: true, text: location.addressL1 }, // Address
                {
                  wrap: true,
                  text: String(
                    location.Animal.filter((a) => a.name === 'Bulls')[0]
                      ?.activeAnimal || '0'
                  ),
                }, // Bulls
                {
                  wrap: true,
                  text: String(
                    location.Animal.filter((a) => a.name === 'Cows')[0]
                      ?.activeAnimal || '0'
                  ),
                }, // Cows
                {
                  wrap: true,
                  text: String(
                    location.Animal.filter((a) => a.name === 'Calves')[0]
                      ?.activeAnimal || '0'
                  ),
                }, // Calves
                { wrap: true, text: String(totalAnimals) }, // Total Animals
                {
                  actions: [
                    {
                      text: t('Edit'),
                      icon: <ImPencil className="text-[#606060]" />,
                      onClick: () => {
                        // Edit action
                      },
                    },
                    {
                      text: t('Options'),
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

        {/* <ConfirmationDialog
          visible={askConfirmation}
          title={`${t('delete-location')} ${location?.name}`}
          onCancel={() => setAskConfirmation(false)}
          onConfirm={() => {
            if (location) {
              deleteLocation(location);
            }
          }}
          confirmText={t('delete-location')}
        >
          {t('delete-location-confirmation')}
        </ConfirmationDialog> */}
        {/* <CreateLocation
          visible={createLocationVisible}
          setVisible={setCreateLocationVisible}
        /> */}
      </div>
    </WithLoadingAndError>
  );
  /* eslint-disable i18next/no-literal-string */
};

export default Locations;
