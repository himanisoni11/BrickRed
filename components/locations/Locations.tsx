import { useState, useEffect } from 'react';
import { useTranslation } from 'next-i18next';
import { Button } from 'react-daisyui';
import { useRouter } from 'next/router';
import { WithLoadingAndError } from '@/components/shared';
import { Table } from '@/components/shared/table/Table';
import ConfirmationDialog from '../shared/ConfirmationDialog';
import toast from 'react-hot-toast';
import type { ApiResponse } from 'types';
import Link from 'next/link';
import useLocations from 'hooks/useLocationHooks';

interface Location {
  name: string;
  id: string;
  createdAt: Date;
  updatedAt: Date;
  teamId: string;
}
import useTeams from 'hooks/useTeams';
import CreateLocation from './CreateLocation';
import { MagnifyingGlassIcon, PencilIcon, PlayCircleIcon } from '@heroicons/react/24/outline';

const Locations = () => {
  const router = useRouter();
  const { t } = useTranslation('common');
  const [location, setLocation] = useState<Location | null>(null);
  const { teams, mutateTeams } = useTeams();
  const { isLoading, isError, locations, mutateLocations } = useLocations(teams ? teams[0].slug : '');
  const [askConfirmation, setAskConfirmation] = useState(false);
  const [createLocationVisible, setCreateLocationVisible] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const { newLocation } = router.query as { newLocation: string };
    
  function handleNewLocation(){
    router.push('/teams/testteam/locations/new');
  }

  useEffect(() => {
    if (newLocation) {
      setCreateLocationVisible(true);
    }
  }, [newLocation]);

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
          <div className='flex gap-10'>
            <div className="flex justify-center items-center h-10 bg-white rounded-md"> {/* Changed items-start to items-center */}
              <MagnifyingGlassIcon className="h-5 text-center text-gray-400 ml-3" />
              <input
                type="search"
                placeholder="Search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input border-0 input-xs h-full px-3 text-sm placeholder:font-poppins placeholder:text-sm focus:border-0 active:border-0 focus:outline-none w-60"
              />
            </div>

            <button
              className='bg-[#16355D] rounded-md text-white font-normal px-11 h-10 flex items-center'
              onClick={() => handleNewLocation()}
            >
              + Add New Farm
            </button>
          </div>
        </div>

        <Table
        heading='Active Farms'
          cols={[
            "Farm Name",
            t('Location (City)'),
            t('Address'),
            t('bulls'),
            t('cattles'),
            t('cows'),
            t('calves'),
            t('total'),
            t('actions'),
            
          ]}
          body={filteredLocations.map((location) => {
            return {
              id: location.id,
              cells: [
                {
                  wrap: true,
                  element: (
                    <Link href={`/locations/${location.id}`}>
                      <div className="flex items-center justify-start space-x-2">
                        <span className="underline">{location.name}</span>
                      </div>
                    </Link>
                  ),
                },
                { wrap: true, text: location.teamId },
                { wrap: true, text: 'Address' }, // Placeholder for Address
                { wrap: true, text: 'Bulls' }, // Placeholder for Bulls
                { wrap: true, text: 'Cattles' }, // Placeholder for Cattles
                { wrap: true, text: 'Cows' }, // Placeholder for Cows
                { wrap: true, text: 'Calves' }, // Placeholder for Calves
                { wrap: true, text: 'Total' }, // Placeholder for Total
                {
                  actions: [
                    {
                      text: t('Edit'),
                      icon: <PencilIcon className='text-black bg-black'/>, // Placeholder for Edit icon
                      onClick: () => {
                        // Edit action
                      },
                    },
                    {
                      text: t('Add'),
                      icon: <PlayCircleIcon />, // Placeholder for Plus icon
                      onClick: () => {
                        // Add action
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
        <CreateLocation
          visible={createLocationVisible}
          setVisible={setCreateLocationVisible}
        />
      </div>
    </WithLoadingAndError>
  );
};

export default Locations;