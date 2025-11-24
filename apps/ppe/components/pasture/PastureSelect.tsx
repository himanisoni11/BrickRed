import React, { useState, useEffect } from 'react';
import ModalRightScreen from 'components/shared/ModalRightScreen';
import ButtonFromTheme from 'components/shared/ButtonFromTheme';

interface Pasture {
  id: string;
  name: string;
  description?: string;
  sizeAcres?: number;
  location?: string;
  zoneId?: string; // <-- Add zoneId for association
}

interface PastureSelectProps {
  isOpen: boolean;
  onClose: () => void;
  availablePastures: Pasture[];
  selectedPastureIds: string[];
  onSave: (selectedIds: string[]) => void;
  title?: string;
  subtitle?: string;
  currentZoneId?: string; // <-- Add current zone id for edit, undefined for new
}

const PastureSelect: React.FC<PastureSelectProps> = ({
  isOpen,
  onClose,
  availablePastures,
  selectedPastureIds,
  onSave,
  title = 'Select Pastures',
  subtitle = 'Choose pastures to associate with this zone',
  currentZoneId,
}) => {
  const [selectedIds, setSelectedIds] = useState<string[]>(selectedPastureIds);

  useEffect(() => {
    setSelectedIds(selectedPastureIds);
  }, [selectedPastureIds, isOpen]);

  // Pastures associated with another zone (not this zone)
  const isPastureDisabled = (pasture: Pasture) =>
    pasture.zoneId && pasture.zoneId !== currentZoneId;

  const handleToggle = (id: string) => {
    const pasture = availablePastures.find((p) => p.id === id);
    if (isPastureDisabled(pasture!)) return;
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((pid) => pid !== id) : [...prev, id]
    );
  };

  const handleSave = () => {
    onSave(selectedIds);
    onClose();
  };

  return (
    <ModalRightScreen isOpen={isOpen} onClose={onClose} width="md:w-1/3 w-full">
      <ModalRightScreen.Header>
        <ModalRightScreen.Title>{title}</ModalRightScreen.Title>
        <ModalRightScreen.Subtitle>{subtitle}</ModalRightScreen.Subtitle>
      </ModalRightScreen.Header>
      <ModalRightScreen.Content>
        <div className="flex flex-col gap-4 pb-20">
          {availablePastures.length === 0 ? (
            <div className="text-center text-gray-500 py-8">
              No available pastures to select.
            </div>
          ) : (
            <ul className="divide-y divide-borderColor">
              {availablePastures.map((pasture) => {
                const disabled = isPastureDisabled(pasture);
                const checked = selectedIds.includes(pasture.id);
                return (
                  <li
                    key={pasture.id}
                    className={`flex items-center py-3 ${disabled ? 'opacity-50 cursor-not-allowed bg-gray-100' : ''}`}
                    title={
                      disabled
                        ? 'This pasture is already associated with another zone'
                        : undefined
                    }
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => handleToggle(pasture.id)}
                      className="mr-3 h-5 w-5 accent-primaryColor"
                      disabled={Boolean(disabled && !checked)}
                    />
                    <div className="flex flex-col">
                      <span className="font-medium">{pasture.name}</span>
                      <span className="text-xs text-gray-500">
                        {pasture.description || ''}
                        {pasture.sizeAcres ? ` • ${pasture.sizeAcres} acres` : ''}
                        {pasture.location ? ` • ${pasture.location}` : ''}
                        {disabled && (
                          <span className="ml-2 text-red-500">
                            (Already in another zone)
                          </span>
                        )}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </ModalRightScreen.Content>
      <ModalRightScreen.Footer>
        <ButtonFromTheme
          type="button"
          onClick={onClose}
          outline={true}
          className="px-4 py-2 text-sm font-medium rounded-md"
        >
          Cancel
        </ButtonFromTheme>
        <ButtonFromTheme
          type="button"
          onClick={handleSave}
          className="px-4 py-2 text-sm font-medium text-white rounded-md"
          disabled={availablePastures.length === 0}
        >
          Save Selection
        </ButtonFromTheme>
      </ModalRightScreen.Footer>
    </ModalRightScreen>
  );
};

export default PastureSelect;
