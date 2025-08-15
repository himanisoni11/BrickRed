import React from 'react';
import { Table } from '@/components/shared/table/Table';
import ButtonFromTheme from '@/components/shared/ButtonFromTheme';
import { ImPencil } from 'react-icons/im';
import { MdDeleteOutline } from 'react-icons/md';
import { BsDeviceSsd, BsCameraVideo } from 'react-icons/bs';
import Link from 'next/link';
import { Zone } from 'services/zoneService';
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
        </div>
      </div>
    </div>
  );
};

export default ZoneViewSection;
