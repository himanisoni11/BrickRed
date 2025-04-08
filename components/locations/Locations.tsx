import { useState } from 'react';
import { useTranslation } from 'next-i18next';
import { useRouter } from 'next/router';
import { Loading, WithLoadingAndError } from '@/components/shared';
import { Table } from '@/components/shared/table/Table';
import Link from 'next/link';
import useLocations from 'hooks/useLocationHooks';
import { BsCameraVideo } from 'react-icons/bs';
import { MagnifyingGlassIcon } from '@heroicons/react/24/outline';
import useCanAccess from 'hooks/useCanAccess';
import useTeam from 'hooks/useTeam';
import ButtonFromTheme from '../shared/ButtonFromTheme';
import { useTenantAccess } from 'utils/tenantAccess';

const Locations = () => {
  const router = useRouter();
  const { t } = useTranslation('common');
  const { slug } = router.query;
  const { team } = useTeam(slug as string);
  const { isLoading, isError, locations } = useLocations(team?.slug as string);

  const [searchTerm, setSearchTerm] = useState('');

  const { canAccess } = useCanAccess();

  const isAccessible = canAccess('location', ['create']);

  const currentTeamSlug = slug as string;

  // Get tenant information
  const { tenantType, isLoading: isTenantLoading } = useTenantAccess();
  const isPPE = tenantType === 'PPE';
  const isFarm = tenantType === 'FARM';

  // Determine appropriate title based on tenant type
  const getLocationTitle = () => {
    if (isPPE) return "Facilities";
    if (isFarm) return "Farms";
    return "Locations";
  };

  const navigateToStream = (locationId: string) => {
    router.push(`/teams/${currentTeamSlug}/locations/${locationId}/stream`);
  };

  const filteredLocations = locations
    ? locations.filter((location) =>
        location.name.toLowerCase().includes(searchTerm.toLowerCase())
      )
    : [];

  // Define table columns based on tenant type
  const tableColumns = isPPE
    ? ['Facility Name', t('City'), t('Address'), t('actions')]
    : [
        isFarm ? 'Farm Name' : 'Location Name',
        t('City'),
        t('Address'),
        ...(isFarm ? [t('bulls'), t('cows'), t('calves'), t('total')] : []),
        t('actions'),
      ];

  return (
    /* eslint-disable i18next/no-literal-string */

    <WithLoadingAndError isLoading={isLoading || isTenantLoading} error={isError}>
      <div className="space-y-3 h-full flex flex-col py-5 lg:px-8">
        <div className="flex flex-col md:flex-row justify-between md:items-center space-y-3 md:space-y-0">
          <div className="space-y-3">
            <h2 className="text-xl font-semibold leading-none tracking-tight font-montserrat">
              {getLocationTitle()}
            </h2>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-10">
            <div className="flex justify-center items-center h-10 bg-white dark:bg-surfaceColor rounded-md w-full sm:w-auto">
              {' '}
              <MagnifyingGlassIcon className="h-5 text-center text-gray-400 dark:text-textColor ml-3" />
              <input
                type="search"
                placeholder="Search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input border-0 input-xs h-full px-3 text-sm placeholder:font-poppins placeholder:text-sm placeholder:dark:text-textColor focus:border-0 active:border-0 focus:outline-none w-full sm:w-60 dark:bg-surfaceColor dark:text-textColor"
              />
            </div>
            {isAccessible && (
              <ButtonFromTheme
                className={`rounded-md text-white font-normal px-4 sm:px-11 h-10 flex items-center justify-center`}
                onClick={() => router.push(`/teams/${currentTeamSlug}/locations/new`)}
              >
                + Add New {isPPE ? "Facility" : isFarm ? "Farm" : "Location"}
              </ButtonFromTheme>
            )}
          </div>
        </div>

        <div className="overflow-x-auto overflow-y-auto flex-grow max-h-[calc(100vh-220px)]">
          <div className="min-w-full md:w-auto">
            <Table
              heading={`Active ${getLocationTitle()}`}
              cols={tableColumns}
              body={filteredLocations.map((location) => {
                const totalAnimals = location.Animal.reduce(
                  (sum, animal) =>
                    sum + animal.activeAnimal + animal.inactiveAnimal,
                  0
                );

                // Base cells that are always displayed
                const baseCells = [
                  {
                    wrap: false,
                    element: (
                      <Link
                        href={`/teams/${currentTeamSlug}/locations/${location.id}/view`}
                      >
                        <div className="flex items-center justify-start space-x-2">
                          <span
                            className="underline max-w-[150px] truncate"
                            title={location.name}
                          >
                            {location.name}
                          </span>
                        </div>
                      </Link>
                    ),
                  },
                  {
                    wrap: false,
                    element: (
                      <div
                        className="max-w-[120px] truncate"
                        title={location.city}
                      >
                        {location.city}
                      </div>
                    ),
                  },
                  {
                    wrap: false,
                    element: (
                      <div
                        className="max-w-[150px] truncate"
                        title={location.addressL1}
                      >
                        {location.addressL1}
                      </div>
                    ),
                  },
                ];

                // Animal cells that are conditionally displayed
                const animalCells = isFarm
                  ? [
                      {
                        wrap: false,
                        text: String(
                          location.Animal.filter((a) => a.name === 'Bulls')[0]
                            ?.activeAnimal || '0'
                        ),
                      },
                      {
                        wrap: false,
                        text: String(
                          location.Animal.filter((a) => a.name === 'Cows')[0]
                            ?.activeAnimal || '0'
                        ),
                      },
                      {
                        wrap: false,
                        text: String(
                          location.Animal.filter((a) => a.name === 'Calves')[0]
                            ?.activeAnimal || '0'
                        ),
                      },
                      { wrap: false, text: String(totalAnimals) },
                    ]
                  : [];

                // Action cell - now only contains the Watch Stream action
                const actionCells = [
                  {
                    wrap: false,
                    actions: [
                      {
                        text: t('Live Monitoring'),
                        icon: (
                          <BsCameraVideo className="text-[#606060] dark:text-textColor text-l" />
                        ),
                        onClick: () => {
                          navigateToStream(location.id);
                        },
                      },
                    ],
                  },
                ];

                return {
                  id: location.id,
                  cells: [...baseCells, ...animalCells, ...actionCells],
                };
              })}
            />
          </div>
        </div>
      </div>
    </WithLoadingAndError>
  );
  /* eslint-disable i18next/no-literal-string */
};

export default Locations;
