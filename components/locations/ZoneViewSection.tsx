import React from 'react';
import { ImPencil } from 'react-icons/im';
import { BsThreeDots } from 'react-icons/bs';
import { Table } from '@/components/shared/table/Table';
import ButtonFromTheme from '@/components/shared/ButtonFromTheme';
import { MdDeleteOutline } from 'react-icons/md';
import { Zone } from '../../services/zoneService';

interface ZoneViewSectionProps {
  zones: Zone[];
  onAddZone: () => void;
  onEditZone?: (zone: Partial<Zone>) => void;
  locationId: string;
  teamSlug: string;
}

const ZoneViewSection: React.FC<ZoneViewSectionProps> = ({
  zones,
  onAddZone,
  onEditZone,
  locationId,
  teamSlug,
}) => {
  const handleDeleteZone = async (zoneId: string) => {
    if (window.confirm('Are you sure you want to delete this zone?')) {
      try {
        await fetch(`/api/teams/${teamSlug}/locations/${locationId}/zones/${zoneId}`, {
          method: 'DELETE',
          headers: {
            'Content-Type': 'application/json',
          },
        });
        
        // Refresh the page to reflect changes
        window.location.reload();
      } catch (error) {
        console.error('Failed to delete zone:', error);
        alert('Failed to delete zone. Please try again.');
      }
    }
  };

  return (
    <div className="bg-white dark:bg-backgroundColor dark:border-borderColor dark:border rounded-[20px] flex flex-col px-8 py-4 gap-4 pb-10">
      <div className="flex justify-between border-b pb-3 items-center">
        <h2 className="font-semibold">Zones</h2>
        <ButtonFromTheme
          outline={true}
          className="py-2 px-10 border rounded-md hover:text-white"
          onClick={onAddZone}
        >
          Add Zone
        </ButtonFromTheme>
      </div>

      {zones.length === 0 ? (
        <div className="text-center py-4 text-gray-500 dark:text-gray-400">
          No zones have been added yet. 
          Click "Add Zone" to create your first zone.
        </div>
      ) : (
        <div className="mt-4">
          <Table
            cols={['Zone Name', 'Description', 'Device Count', 'Actions']}
            body={zones.map((zone) => {
              return {
                id: zone.id,
                cells: [
                  {
                    wrap: true,
                    text: zone.name,
                  },
                  { 
                    wrap: true, 
                    text: zone.description || '-' 
                  },
                  { 
                    wrap: true, 
                    text: String(zone.devices?.length || 0)
                  },
                  {
                    actions: [
                      {
                        text: 'Edit',
                        icon: (
                          <ImPencil className="text-[#606060] dark:text-textColor" />
                        ),
                        onClick: () => {
                          if (onEditZone) onEditZone(zone);
                        },
                      },
                      {
                        text: 'Delete',
                        icon: (
                          <MdDeleteOutline className="text-[#606060] dark:text-textColor" />
                        ),
                        onClick: () => handleDeleteZone(zone.id),
                      },
                      {
                        text: 'Options',
                        icon: (
                          <BsThreeDots className="text-[#606060] dark:text-textColor" />
                        ),
                        onClick: () => {
                          // Options action
                          console.log('Options clicked for zone:', zone.name);
                        },
                      },
                    ],
                  },
                ],
              };
            })}
          />
        </div>
      )}
    </div>
  );
};

export default ZoneViewSection;
