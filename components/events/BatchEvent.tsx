<<<<<<< HEAD
import React, { useState, useEffect } from 'react';
=======
import React, { useState } from 'react';
>>>>>>> deployment-farm
import BatchList from './BatchList';
import BatchCarousel from './BatchCarousel';
import ButtonFromTheme from 'components/shared/ButtonFromTheme';
import { AnimalEventType } from '@prisma/client';

interface BatchEventProps {
  herds?: { value: string; label: string }[];
  herdFilter?: string;
  onHerdFilterChange?: (herdId: string) => void;
  isBatchMode: boolean;
  setIsBatchMode: (v: boolean) => void;
  batchForm: {
    eventDate: string;
    eventType: AnimalEventType;
    animals: { animalId: string }[];
    batchDetails: { description: string };
  };
  setBatchForm: (v: any) => void;
  eventForm: any;
  setEventForm: (v: any) => void;
  animals: any[];
  eventTypeOptions: { value: string; label: string }[];
  addAnimalToBatch: () => void;
  removeAnimalFromBatch: (id: string) => void;
  createBatchEvent: (form: any) => Promise<void>;
  herdView?: 'list' | 'carousel';
  setHerdView?: (v: 'list' | 'carousel') => void;
}

const BatchEvent: React.FC<BatchEventProps> = ({
  isBatchMode,
  setIsBatchMode,
  batchForm,
  setBatchForm,
  eventForm,
  setEventForm,
  animals,
  eventTypeOptions,
  addAnimalToBatch,
  removeAnimalFromBatch,
  createBatchEvent,
  herds = [],
  herdFilter = '',
  onHerdFilterChange = () => {},
  herdView: herdViewProp,
  setHerdView: setHerdViewProp
}) => {
  const [useHerd, setUseHerd] = useState(false);
  // Use controlled herdView if provided, else local state
  const [herdViewState, setHerdViewState] = useState<'list' | 'carousel'>('list');
  const herdView = herdViewProp !== undefined ? herdViewProp : herdViewState;
  const setHerdView = setHerdViewProp !== undefined ? setHerdViewProp : setHerdViewState;
<<<<<<< HEAD
  
  // Add state to track selected herds from carousel
  const [selectedHerds, setSelectedHerds] = useState<string[]>([]);

  // Sync selected herd in list view to carousel view and vice versa
  useEffect(() => {
    if (
      isBatchMode &&
      useHerd &&
      herdView === 'list' &&
      herdFilter &&
      !selectedHerds.includes(herdFilter)
    ) {
      setSelectedHerds(prev =>
        herdFilter && !prev.includes(herdFilter) ? [...prev, herdFilter] : prev
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [herdFilter, herdView, isBatchMode, useHerd]);

  // Add selected herds from carousel to batchForm.animals
  useEffect(() => {
    if (
      selectedHerds.length > 0 &&
      herdView === 'carousel' &&
      isBatchMode &&
      useHerd
    ) {
      // Add all animals from selected herds to batchForm
      const animalsToAdd = animals
        .filter(a => selectedHerds.includes(a.herdId))
        .map(a => ({ animalId: a.id }));
      const existingIds = new Set(batchForm.animals.map(a => a.animalId));
      const newAnimals = animalsToAdd.filter(a => !existingIds.has(a.animalId));
      if (newAnimals.length > 0) {
        setBatchForm({
          ...batchForm,
          animals: [...batchForm.animals, ...newAnimals],
        });
      }
      setSelectedHerds([]); // Clear after adding
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedHerds, herdView, isBatchMode, useHerd, animals, batchForm, setBatchForm]);

=======
>>>>>>> deployment-farm
  // Helper: get animals in selected herd
  const animalsInSelectedHerd = useHerd && herdFilter
    ? animals.filter(a => a.herdId === herdFilter)
    : [];

  // Map herds to include totalAnimals for carousel
  const herdsWithCounts = herds.map(h => ({
    ...h,
    totalAnimals: animals.filter(a => a.herdId === h.value).length
  }));

  return (
    <div className="mb-4">
<<<<<<< HEAD
      {/* Batch Mode button */}
      <div className="mb-2 flex justify-start items-center">
        <button
          type="button"
          className={`px-4 py-2 rounded-md border border-borderColor text-sm font-medium transition-colors duration-150
            ${isBatchMode
              ? 'bg-backgroundColor dark:bg-backgroundColor text-primaryColor'
              : 'bg-surfaceColor dark:bg-surfaceColor text-textColor'}
          `}
          style={{
            minWidth: '110px',
            boxShadow: isBatchMode ? '0 1px 2px rgba(0,0,0,0.03)' : undefined,
          }}
          onClick={() => setIsBatchMode(!isBatchMode)}
        >
          Batch Mode
        </button>
      </div>
      {isBatchMode && (
        <div className="relative">
          {/* List/Carousel toggle inside tile, top right, small */}
          {useHerd && (
            <div
              className="absolute right-4"
              style={{ top: '0.5rem', display: 'flex', alignItems: 'center', zIndex: 10 }}
            >
              {/* Now selectedHerds is defined in this component */}
              {herdView === 'carousel' && 
                selectedHerds && selectedHerds.length > 0 && (
                  <span className="text-xs font-medium text-primaryColor mr-2">
                    {selectedHerds.length} selected
                  </span>
              )}
              <span
                className={`text-xs font-medium px-2 py-1 rounded-l-md border border-borderColor ${herdView === 'list' ? 'bg-backgroundColor dark:bg-backgroundColor text-primaryColor' : 'bg-surfaceColor dark:bg-surfaceColor text-textColor'} ` }
                style={{ cursor: 'pointer', textAlign: 'center', transition: 'background 0.2s', minWidth: '48px' }}
                onClick={() => setHerdView('list')}
              >
                List
              </span>
              <span
                className={`text-xs font-medium px-2 py-1 rounded-r-md border-t border-b border-r border-borderColor ${herdView === 'carousel' ? 'bg-backgroundColor dark:bg-backgroundColor text-primaryColor' : 'bg-surfaceColor dark:bg-surfaceColor text-textColor'} ` }
                style={{ cursor: 'pointer', textAlign: 'center', transition: 'background 0.2s', borderLeft: 'none', minWidth: '48px' }}
                onClick={() => setHerdView('carousel')}
              >
                Carousel
              </span>
            </div>
          )}
          <div className="flex flex-col md:flex-row gap-6 bg-white dark:bg-surfaceColor border border-borderColor rounded-[20px] p-4 relative">
=======
      {isBatchMode && (
        <div className="relative">
          {/* Toggle controls - batch mode on left, herd view on right */}
          <div className="mb-2 flex justify-between items-center">
            {/* Batch Mode toggle on the left */}
            <div
              className="relative flex items-center"
              style={{ minHeight: '2.5rem', maxHeight: '2.5rem' }}
            >
              <span
                className={`text-sm font-medium px-3 py-2 rounded-l-md border border-borderColor ${isBatchMode ? 'text-primaryColor dark:bg-surfaceColor bg-surfaceColor' : 'text-textColor bg-backgroundColor'} `}
                style={{ cursor: 'pointer', textAlign: 'center', transition: 'background 0.2s', minWidth: '80px' }}
                onClick={() => setIsBatchMode(false)}
              >
                Normal
              </span>
              <span
                className={`text-sm font-medium px-3 py-2 rounded-r-md border-t border-b border-r border-borderColor ${isBatchMode ? 'text-primaryColor dark:bg-surfaceColor bg-surfaceColor' : 'text-textColor bg-backgroundColor'} `}
                style={{ cursor: 'pointer', textAlign: 'center', transition: 'background 0.2s', borderLeft: 'none', minWidth: '80px' }}
                onClick={() => setIsBatchMode(true)}
              >
                Batch Mode
              </span>
            </div>

            {/* Herd view toggle on the right - only show if using herd */}
            {useHerd && (
              <div
                className="relative flex items-center"
                style={{ minHeight: '2.5rem', maxHeight: '2.5rem' }}
              >
                <span
                  className={`text-sm font-medium px-3 py-2 rounded-l-md border border-borderColor ${herdView === 'list' ? 'text-primaryColor dark:bg-surfaceColor bg-surfaceColor' : 'text-textColor bg-backgroundColor'} `}
                  style={{ cursor: 'pointer', textAlign: 'center', transition: 'background 0.2s', minWidth: '80px' }}
                  onClick={() => setHerdView('list')}
                >
                  List
                </span>
                <span
                  className={`text-sm font-medium px-3 py-2 rounded-r-md border-t border-b border-r border-borderColor ${herdView === 'carousel' ? 'text-primaryColor dark:bg-surfaceColor bg-surfaceColor' : 'text-textColor bg-backgroundColor'} `}
                  style={{ cursor: 'pointer', textAlign: 'center', transition: 'background 0.2s', borderLeft: 'none', minWidth: '80px' }}
                  onClick={() => setHerdView('carousel')}
                >
                  Carousel
                </span>
              </div>
            )}
          </div>
          
          <div className="flex flex-col md:flex-row gap-6 bg-white dark:bg-surfaceColor border border-borderColor rounded-[20px] p-4">
>>>>>>> deployment-farm
            {/* Left: Batch details, toggle, and create */}
            <div className="flex-1 min-w-[220px] flex flex-col gap-4 justify-between">
              {/* Toggle for add animals or use herd as a switch - now at the top */}
              <div className="w-full">
                <label className="block text-sm font-medium mb-1 text-headerColor">Batch Mode Type</label>
                <div
                  className="relative w-full flex items-center"
                  style={{ minHeight: '2.5rem', maxHeight: '2.5rem' }}
                >
                  <span
<<<<<<< HEAD
                    className={`text-sm font-medium px-3 py-2 rounded-l-md border border-borderColor ${!useHerd ? 'text-primaryColor dark:bg-surfaceColor bg-surfaceColor' : 'text-textColor bg-backgroundColor'} ` }
=======
                    className={`text-sm font-medium px-3 py-2 rounded-l-md border border-borderColor ${!useHerd ? 'text-primaryColor dark:bg-surfaceColor bg-surfaceColor' : 'text-textColor bg-backgroundColor'} `}
>>>>>>> deployment-farm
                    style={{ cursor: 'pointer', flex: 1, textAlign: 'center', transition: 'background 0.2s' }}
                    onClick={() => setUseHerd(false)}
                  >
                    Add Animals Individually
                  </span>
                  <span
<<<<<<< HEAD
                    className={`text-sm font-medium px-3 py-2 rounded-r-md border-t border-b border-r border-borderColor ${useHerd ? 'text-primaryColor dark:bg-surfaceColor bg-surfaceColor' : 'text-textColor bg-backgroundColor'} ` }
=======
                    className={`text-sm font-medium px-3 py-2 rounded-r-md border-t border-b border-r border-borderColor ${useHerd ? 'text-primaryColor dark:bg-surfaceColor bg-surfaceColor' : 'text-textColor bg-backgroundColor'} `}
>>>>>>> deployment-farm
                    style={{ cursor: 'pointer', flex: 1, textAlign: 'center', transition: 'background 0.2s', borderLeft: 'none' }}
                    onClick={() => setUseHerd(true)}
                  >
                    Use Entire Herd
                  </span>
                </div>
              </div>
              {/* Event Type */}
              <div>
                <label className="block text-sm font-medium mb-1 text-headerColor">Event Type</label>
                <div className="relative w-full">
                  <select
                    className="px-3 pr-8 py-2 text-sm min-h-[2.5rem] max-h-[2.5rem] w-full bg-backgroundColor dark:bg-surfaceColor border border-borderColor text-textColor dark:text-textColor rounded-md appearance-none leading-tight focus:outline-none"
                    value={batchForm.eventType}
                    onChange={e => setBatchForm({ ...batchForm, eventType: e.target.value as AnimalEventType })}
                  >
                    {eventTypeOptions.map(type => (
                      <option key={type.value} value={type.value}>{type.label}</option>
                    ))}
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
                    <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
                  </div>
                </div>
              </div>
              {/* Event Date */}
              <div>
                <label className="block text-sm font-medium mb-1 text-headerColor">Event Date</label>
                <input
                  type="date"
                  className="px-3 py-2 text-sm w-full bg-backgroundColor dark:bg-surfaceColor border border-borderColor text-textColor dark:text-textColor rounded-md focus:outline-none"
                  value={batchForm.eventDate}
                  onChange={e => setBatchForm({ ...batchForm, eventDate: e.target.value })}
                />
              </div>
              {/* Batch Description */}
              <div>
                <label className="block text-sm font-medium mb-1 text-headerColor">Batch Description</label>
                <input
                  type="text"
                  className="px-3 py-2 text-sm w-full bg-backgroundColor dark:bg-surfaceColor border border-borderColor text-textColor dark:text-textColor rounded-md focus:outline-none"
                  placeholder="Enter description (optional)"
                  value={batchForm.batchDetails.description}
                  onChange={e => setBatchForm({
                    ...batchForm,
                    batchDetails: { ...batchForm.batchDetails, description: e.target.value }
                  })}
                />
              </div>
              <div className="flex justify-end mt-4">
                <ButtonFromTheme
                  type="button"
                  size="md"
                  onClick={async () => {
                    if (!useHerd && batchForm.animals.length === 0) return;
                    if (useHerd && !herdFilter) return;
                    let animalsToUse = batchForm.animals;
                    if (useHerd && herdFilter) {
                      // Add all animals in the selected herd
                      animalsToUse = animalsInSelectedHerd.map(a => ({ animalId: a.id }));
                    }
                    if (animalsToUse.length === 0) return;
                    try {
                      await createBatchEvent({
                        ...batchForm,
                        animals: animalsToUse
                      });
                      setBatchForm({
                        eventDate: new Date().toISOString().split('T')[0],
                        eventType: AnimalEventType.OTHER as AnimalEventType,
                        animals: [],
                        batchDetails: { description: '' }
                      });
                    } catch (error) {
                      console.error('Error saving batch:', error);
                    }
                  }}
                  disabled={(!useHerd && batchForm.animals.length === 0) || (useHerd && !herdFilter)}
                  className="w-full md:w-auto"
                >
                  Create Batch Event
                </ButtonFromTheme>
              </div>
            </div>
            {/* Right: Animal/herd list or carousel */}
            <div className="flex-1 min-w-[220px] flex flex-col">
              {useHerd && herdView === 'carousel' ? (
                <BatchCarousel
                  herds={herdsWithCounts}
                  selectedHerd={herdFilter}
                  onSelectHerd={onHerdFilterChange}
<<<<<<< HEAD
                  setBatchForm={setBatchForm}
                  batchForm={batchForm}
                  animals={animals}
                  onSelectedHerdsChange={setSelectedHerds}
                  selectedHerds={selectedHerds}
=======
>>>>>>> deployment-farm
                />
              ) : (
                <BatchList
                  useHerd={useHerd}
                  herdFilter={herdFilter}
                  onHerdFilterChange={onHerdFilterChange}
                  herds={herds}
                  animals={animals}
                  animalsInSelectedHerd={animalsInSelectedHerd}
                  eventForm={eventForm}
                  setEventForm={setEventForm}
                  addAnimalToBatch={addAnimalToBatch}
                  batchForm={batchForm}
                  removeAnimalFromBatch={removeAnimalFromBatch}
<<<<<<< HEAD
                  setBatchForm={setBatchForm}
                  selectedHerds={selectedHerds}
                  setSelectedHerds={setSelectedHerds}
=======
>>>>>>> deployment-farm
                />
              )}
            </div>
          </div>
        </div>
      )}
<<<<<<< HEAD
=======
      
      {/* Show batch mode toggle when not in batch mode */}
      {!isBatchMode && (
        <div className="mb-2 flex justify-start">
          <div
            className="relative flex items-center"
            style={{ minHeight: '2.5rem', maxHeight: '2.5rem' }}
          >
            <span
              className={`text-sm font-medium px-3 py-2 rounded-l-md border border-borderColor ${!isBatchMode ? 'text-primaryColor dark:bg-surfaceColor bg-surfaceColor' : 'text-textColor bg-backgroundColor'} `}
              style={{ cursor: 'pointer', textAlign: 'center', transition: 'background 0.2s', minWidth: '80px' }}
              onClick={() => setIsBatchMode(false)}
            >
              Normal
            </span>
            <span
              className={`text-sm font-medium px-3 py-2 rounded-r-md border-t border-b border-r border-borderColor ${isBatchMode ? 'text-primaryColor dark:bg-surfaceColor bg-surfaceColor' : 'text-textColor bg-backgroundColor'} `}
              style={{ cursor: 'pointer', textAlign: 'center', transition: 'background 0.2s', borderLeft: 'none', minWidth: '80px' }}
              onClick={() => setIsBatchMode(true)}
            >
              Batch Mode
            </span>
          </div>
        </div>
      )}
>>>>>>> deployment-farm
    </div>
  );
};

export default BatchEvent;
