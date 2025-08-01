import ButtonFromTheme from 'components/shared/ButtonFromTheme';
<<<<<<< HEAD
import React, { useEffect, useState } from 'react';
=======
import React from 'react';
>>>>>>> deployment-farm

interface BatchListProps {
  useHerd: boolean;
  herdFilter: string;
  onHerdFilterChange: (herdId: string) => void;
  herds: { value: string; label: string }[];
  animals: any[];
  animalsInSelectedHerd: any[];
  eventForm: any;
  setEventForm: (v: any) => void;
  addAnimalToBatch: () => void;
  batchForm: { animals: { animalId: string }[] };
  removeAnimalFromBatch: (id: string) => void;
<<<<<<< HEAD
  setBatchForm?: (v: any) => void;
  selectedHerds?: string[];
  setSelectedHerds?: (herds: string[]) => void;
=======
>>>>>>> deployment-farm
}

const BatchList: React.FC<BatchListProps> = ({
  useHerd,
  herdFilter,
  onHerdFilterChange,
  herds,
  animals,
  animalsInSelectedHerd,
  eventForm,
  setEventForm,
  addAnimalToBatch,
  batchForm,
<<<<<<< HEAD
  removeAnimalFromBatch,
  setBatchForm,
  selectedHerds = [],
  setSelectedHerds,
}) => {
  // Sync selectedHerds with herdFilter when in list mode
  useEffect(() => {
    if (setSelectedHerds && herdFilter && !selectedHerds.includes(herdFilter)) {
      setSelectedHerds([...selectedHerds, herdFilter]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [herdFilter]);

  // Helper for adding all animals in herd to batch
  const handleAddHerdToBatch = () => {
    if (!herdFilter || !setBatchForm) return;
    const animalsToAdd = animals
      .filter(a => a.herdId === herdFilter)
      .map(a => ({ animalId: a.id }));
    const existingIds = new Set(batchForm.animals.map(a => a.animalId));
    const newAnimals = animalsToAdd.filter(a => !existingIds.has(a.animalId));
    setBatchForm({
      ...batchForm,
      animals: [...batchForm.animals, ...newAnimals]
    });
    // Add herdFilter to selectedHerds if not present
    if (setSelectedHerds && herdFilter && !selectedHerds.includes(herdFilter)) {
      setSelectedHerds([...selectedHerds, herdFilter]);
    }
  };

  // Remove all animals from batch
  const handleRemoveAll = () => {
    if (setBatchForm) {
      setBatchForm({
        ...batchForm,
        animals: [],
        herdGroups: []
      });
    }
    if (setSelectedHerds) setSelectedHerds([]);
  };

=======
  removeAnimalFromBatch
}) => {
>>>>>>> deployment-farm
  return (
    <div className="flex-1 min-w-[220px] flex flex-col">
      {useHerd ? (
        <>
          <div className="mb-3">
<<<<<<< HEAD
            <label className="block text-sm font-medium mb-1 text-headerColor">Add Herd</label>
            <div className="flex gap-2">
              <div className="relative w-full">
                <select
                  className="px-3 pr-8 py-2 text-sm min-h-[2.5rem] max-h-[2.5rem] w-full bg-backgroundColor dark:bg-surfaceColor border border-borderColor text-textColor dark:text-textColor rounded-md appearance-none leading-tight focus:outline-none"
                  value={herdFilter}
                  onChange={e => onHerdFilterChange(e.target.value)}
                >
                  <option value="">Select Herd</option>
                  {herds.map(herd => (
                    <option key={herd.value} value={herd.value}>{herd.label}</option>
                  ))}
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
                  <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
                </div>
              </div>
              <ButtonFromTheme
                type="button"
                size="sm"
                onClick={handleAddHerdToBatch}
                disabled={!herdFilter}
                className="h-10"
              >
                Add
              </ButtonFromTheme>
            </div>
          </div>
          <div className="flex-1 flex flex-col">
            <div className="flex items-center justify-between mb-1">
              <label className="block text-sm font-medium text-headerColor">Animals in Batch</label>
              {batchForm.animals.length > 0 && setBatchForm && (
                <span
                  className="text-red-500 text-xs font-medium cursor-pointer ml-2"
                  style={{ textDecoration: 'none' }}
                  onClick={handleRemoveAll}
                >
                  Remove All
                </span>
              )}
            </div>
            <div className="border border-borderColor rounded-md bg-backgroundColor dark:bg-surfaceColor flex-1 flex flex-col min-h-[120px]" style={{ maxHeight: '100%' }}>
              {batchForm.animals.length > 0 ? (
                <ul className="flex-1 overflow-y-auto" style={{ maxHeight: 220 }}>
                  {batchForm.animals.map(animal => {
                    const animalDetails = animals.find((a: any) => a.id === animal.animalId);
                    return (
                      <li key={animal.animalId} className="flex justify-between items-center px-3 py-2 border-b last:border-b-0 border-borderColor">
                        <span className="text-sm text-textColor">
                          {animalDetails
                            ? `${animalDetails.tagNumber}${animalDetails.name ? ` - ${animalDetails.name}` : ''}`
                            : animal.animalId}
                        </span>
                        <button
                          type="button"
                          className="text-red-500 text-xs font-medium hover:underline"
                          onClick={() => removeAnimalFromBatch(animal.animalId)}
                        >
                          Remove
                        </button>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <div className="text-center text-disabledTextColor py-4 flex-1">No animals added</div>
=======
            <label className="block text-sm font-medium mb-1 text-headerColor">Select Herd</label>
            <div className="relative w-full">
              <select
                className="px-3 pr-8 py-2 text-sm min-h-[2.5rem] max-h-[2.5rem] w-full bg-backgroundColor dark:bg-surfaceColor border border-borderColor text-textColor dark:text-textColor rounded-md appearance-none leading-tight focus:outline-none"
                value={herdFilter}
                onChange={e => onHerdFilterChange(e.target.value)}
              >
                <option value="">Select Herd</option>
                {herds.map(herd => (
                  <option key={herd.value} value={herd.value}>{herd.label}</option>
                ))}
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
                <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
              </div>
            </div>
          </div>
          <div className="flex-1 flex flex-col">
            <label className="block text-sm font-medium mb-1 text-headerColor">Animals in Herd</label>
            <div className="border border-borderColor rounded-md bg-backgroundColor dark:bg-surfaceColor flex-1 flex flex-col min-h-[120px]" style={{ maxHeight: '100%' }}>
              {animalsInSelectedHerd.length > 0 ? (
                <ul className="flex-1 overflow-y-auto" style={{ maxHeight: 220 }}>
                  {animalsInSelectedHerd.map(animal => (
                    <li key={animal.id} className="flex justify-between items-center px-3 py-2 border-b last:border-b-0 border-borderColor">
                      <span className="text-sm text-textColor">
                        {animal.tagNumber}{animal.name ? ` - ${animal.name}` : ''}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="text-center text-disabledTextColor py-4 flex-1">No animals in this herd</div>
>>>>>>> deployment-farm
              )}
            </div>
          </div>
        </>
      ) : (
        <>
          <div className="mb-3">
            <label className="block text-sm font-medium mb-1 text-headerColor">Add Animal</label>
            <div className="flex gap-2">
              <div className="relative w-full">
                <select
                  className="px-3 pr-8 py-2 text-sm min-h-[2.5rem] max-h-[2.5rem] w-full bg-backgroundColor dark:bg-surfaceColor border border-borderColor text-textColor dark:text-textColor rounded-md appearance-none leading-tight focus:outline-none"
                  value={eventForm.animalId}
                  onChange={e => setEventForm({ ...eventForm, animalId: e.target.value })}
                >
                  <option value="">Select Animal</option>
                  {animals.map((animal: any) => (
                    <option key={animal.id} value={animal.id}>
                      {animal.tagNumber} {animal.name ? `- ${animal.name}` : ''}
                    </option>
                  ))}
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
                  <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
                </div>
              </div>
              <ButtonFromTheme
                type="button"
                size="sm"
                onClick={addAnimalToBatch}
                disabled={!eventForm.animalId}
                className="h-10"
              >
                Add
              </ButtonFromTheme>
            </div>
          </div>
          <div className="flex-1 flex flex-col">
<<<<<<< HEAD
            <div className="flex items-center justify-between mb-1">
              <label className="block text-sm font-medium text-headerColor">Animals in Batch</label>
              {batchForm.animals.length > 0 && setBatchForm && (
                <span
                  className="text-red-500 text-xs font-medium cursor-pointer ml-2"
                  style={{ textDecoration: 'none' }}
                  onClick={handleRemoveAll}
                >
                  Remove All
                </span>
              )}
            </div>
=======
            <label className="block text-sm font-medium mb-1 text-headerColor">Animals in Batch</label>
>>>>>>> deployment-farm
            <div className="border border-borderColor rounded-md bg-backgroundColor dark:bg-surfaceColor flex-1 flex flex-col min-h-[120px]" style={{ maxHeight: '100%' }}>
              {batchForm.animals.length > 0 ? (
                <ul className="flex-1 overflow-y-auto" style={{ maxHeight: 220 }}>
                  {batchForm.animals.map(animal => {
                    const animalDetails = animals.find((a: any) => a.id === animal.animalId);
                    return (
                      <li key={animal.animalId} className="flex justify-between items-center px-3 py-2 border-b last:border-b-0 border-borderColor">
                        <span className="text-sm text-textColor">
                          {animalDetails
                            ? `${animalDetails.tagNumber}${animalDetails.name ? ` - ${animalDetails.name}` : ''}`
                            : animal.animalId}
                        </span>
                        <button
                          type="button"
                          className="text-red-500 text-xs font-medium hover:underline"
                          onClick={() => removeAnimalFromBatch(animal.animalId)}
                        >
                          Remove
                        </button>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <div className="text-center text-disabledTextColor py-4 flex-1">No animals added</div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default BatchList;
