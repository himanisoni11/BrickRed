import React from 'react';
import { Table } from '@/components/shared/table/Table';
import ButtonFromTheme from '@/components/shared/ButtonFromTheme';
import { ImPencil } from 'react-icons/im';
import { MdDeleteOutline } from 'react-icons/md';
import { BsDeviceSsd, BsCameraVideo } from 'react-icons/bs';
import Link from 'next/link';
import { Zone } from '@/services/zoneService';
import { TableBodyCell } from '../shared/table/TableBody';

interface Location {
  id: string;
  name: string;
}

interface ZoneViewSectionProps {
  zones: Zone[];
  locations: Location[];
  allPastures: any[];
  isAccessible: boolean;
  searchTerm: string;
  locationFilter: string;
  groupedZones: Record<string, Zone[]>;
  getLocationTypeName: () => string;
  customLocationDropdown: React.ReactNode;
  teamSlug: string;
  tenantType?: string | null; // Fix: allow null type
  onAddZone: () => void;
  onEditZone: (zone: Zone) => void;
  onDeleteZone: (zone: Zone, event?: React.MouseEvent) => void;
  onNavigateToDevices: (zone: Zone) => void;
  onNavigateToLiveMonitoring: (zone: Zone) => void;
  setSearchTerm: (term: string) => void;
  setLocationFilter: (id: string) => void;
  showDeleteAction?: boolean;
}

const ZoneViewSection: React.FC<ZoneViewSectionProps> = ({
  zones,
  locations,
  allPastures,
  isAccessible,
  searchTerm,
  locationFilter,
  groupedZones,
  getLocationTypeName,
  customLocationDropdown,
  teamSlug, // Add teamSlug parameter
  tenantType, // Add tenant type parameter
  onAddZone,
  onEditZone,
  onDeleteZone,
  onNavigateToDevices,
  onNavigateToLiveMonitoring,
  setSearchTerm,
  setLocationFilter,
  showDeleteAction = true, // Default to true for backward compatibility
}) => {
  // Check if current tenant is Farm to show pasture column
  const isFarmTenant = tenantType === 'Farm';
  
  // Build table columns conditionally
  const tableColumns = [
    'Zone Name',
    'Description',
    `${getLocationTypeName()} Name`,
    'Device Count',
    ...(isFarmTenant ? ['Pasture Count'] : []), // Only show for Farm tenants
    'Actions',
  ];

  return (
    <div className="space-y-3 h-full flex flex-col py-5 lg:px-8 px-4 gap-4">
      <div className="flex flex-col md:flex-row justify-between md:items-center space-y-3 md:space-y-0">
        <div className="space-y-3">
          <h2 className="text-2xl font-semibold leading-none tracking-tight font-montserrat">
            Zones
          </h2>
          <p className="text-sm text-textColor">
            Manage zones across all {getLocationTypeName().toLocaleLowerCase()}
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
          <div className="flex justify-center items-center h-10 bg-white dark:bg-surfaceColor rounded-md w-full sm:w-auto">
            <input
              type="search"
              placeholder="Search zones"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input border-0 input-xs h-full px-3 text-sm placeholder:font-poppins placeholder:text-sm placeholder:dark:text-textColor focus:border-0 active:border-0 focus:outline-none w-full sm:w-60 dark:bg-surfaceColor dark:text-textColor"
            />
          </div>
          {isAccessible && (
            <ButtonFromTheme
              className={`rounded-md text-white font-normal px-4 sm:px-8 h-10 flex items-center justify-center`}
              onClick={onAddZone}
            >
              + Add New Zone
            </ButtonFromTheme>
          )}
        </div>
      </div>
      <div className="overflow-x-auto overflow-y-auto flex-grow max-h-[calc(100vh-220px)]">
        <div className="min-w-full md:w-auto">
          {zones.length === 0 ? (
            <div className="bg-white dark:bg-surfaceColor rounded-[20px] border border-borderColor overflow-hidden">
              {/* Keep the table header with dropdown even when no zones */}
              <div className="relative flex flex-col sm:flex-row justify-between items-center p-4 bg-white dark:bg-backgroundColor overflow-visible z-[9999]">
                <div className="mb-2 sm:mb-0 text-center sm:text-left">
                  <h2 className="text-md text-headerColor font-normal">
                    {locationFilter
                      ? `Zones in ${locations?.find((l) => l.id === locationFilter)?.name || 'Selected Location'}`
                      : 'All Zones'
                    }
                  </h2>
                </div>
                <div className="relative z-10">{customLocationDropdown}</div>
              </div>
              
              {/* Beautiful empty state */}
              <div className="flex flex-col items-center justify-center py-16 px-8">
                <div className="text-center max-w-md mx-auto">
                  {/* Icon */}
                  <div className="w-24 h-24 mx-auto mb-6 bg-gray-50 dark:bg-gray-800 rounded-full flex items-center justify-center">
                    <svg
                      className="w-12 h-12 text-gray-400 dark:text-gray-500"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={1.5}
                        d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                      />
                    </svg>
                  </div>
                  
                  {/* Title and description */}
                  <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-3">
                    {locationFilter 
                      ? `No zones in selected ${getLocationTypeName().toLowerCase()}`
                      : `No zones found`
                    }
                  </h3>
                  
                  <p className="text-gray-500 dark:text-gray-400 mb-6 leading-relaxed">
                    {locationFilter 
                      ? `There are no zones in the selected ${getLocationTypeName().toLowerCase()}. Try selecting a different ${getLocationTypeName().toLowerCase()} or add a new zone.`
                      : `Start by adding your first zone to organize your ${getLocationTypeName().toLowerCase()}.`
                    }
                  </p>
                  
                  {/* Action buttons */}
                  <div className="flex flex-col sm:flex-row gap-3 justify-center">
                    {isAccessible && (
                      <ButtonFromTheme
                        onClick={onAddZone}
                        className="inline-flex items-center px-4 py-2 text-sm font-medium"
                      >
                        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                        </svg>
                        Add Zone
                      </ButtonFromTheme>
                    )}
                    
                    {locationFilter && (
                      <ButtonFromTheme
                        outline={true}
                        onClick={() => setLocationFilter('')}
                        className="inline-flex items-center px-4 py-2 text-sm font-medium"
                      >
                        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                        </svg>
                        View All Zones
                      </ButtonFromTheme>
                    )}
                  </div>
                  
                  {/* Helpful suggestion */}
                  {locationFilter && (
                    <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                      <p className="text-sm text-blue-700 dark:text-blue-300">
                        💡 <strong>Tip:</strong> Use the filter dropdown above to browse zones in other {getLocationTypeName().toLowerCase()}s.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <Table
              heading={
                locationFilter
                  ? `Zones in ${locations?.find((l) => l.id === locationFilter)?.name || 'Selected Location'}`
                  : 'All Zones'
              }
              cols={tableColumns}
              actionConditions={{
                'Delete Zone': showDeleteAction && isAccessible
              }}
              body={zones.map((zone) => {
                const pastureCount = isFarmTenant 
                  ? (Array.isArray(zone.pastures)
                      ? zone.pastures.length
                      : allPastures.filter((p: any) => p.zoneId === zone.id).length)
                  : 0;

                // Build table cells with proper typing
                const cells: TableBodyCell[] = [
                  {
                    wrap: false,
                    element: (
                      <div className="flex items-center justify-start space-x-2">
                        <Link
                          href={`/teams/${teamSlug}/zones/${zone.id}/view`}
                          className="underline max-w-[150px] truncate hover:text-blue-600"
                          title={zone.name}
                        >
                          {zone.name}
                        </Link>
                      </div>
                    ),
                  },
                  {
                    wrap: false,
                    element: (
                      <div
                        className="max-w-[250px] truncate"
                        title={zone.description ?? ''}
                      >
                        {zone.description || '-'}
                      </div>
                    ),
                  },
                  {
                    wrap: false,
                    text: zone.locationName || '-',
                  },
                  {
                    wrap: false,
                    text: String(zone.deviceCount || 0),
                  },
                ];

                // Add pasture count cell only for Farm tenants
                if (isFarmTenant) {
                  cells.push({
                    wrap: false,
                    text: String(pastureCount),
                  });
                }

                // Add actions cell
                cells.push({
                  wrap: false,
                  actions: [
                    {
                      text: 'View Cameras',
                      icon: (
                        <BsCameraVideo className="text-[#606060] dark:text-textColor text-l" />
                      ),
                      onClick: () => onNavigateToLiveMonitoring(zone),
                    },
                    {
                      text: 'View Devices',
                      icon: (
                        <BsDeviceSsd className="text-[#606060] dark:text-textColor text-l" />
                      ),
                      onClick: () => onNavigateToDevices(zone),
                    },
                    {
                      text: 'Edit Zone',
                      icon: (
                        <ImPencil className="text-[#606060] dark:text-textColor text-l ml-1" />
                      ),
                      onClick: () => onEditZone(zone),
                    },
                    {
                      text: 'Delete Zone',
                      icon: (
                        <MdDeleteOutline className="text-lg" />
                      ),
                      destructive: true,
                      onClick: (event?: React.MouseEvent) => onDeleteZone(zone, event),
                    },
                  ],
                });

                return {
                  id: zone.id,
                  cells,
                };
              })}
              showDropdown={false}
              customDropdown={customLocationDropdown}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default ZoneViewSection;
