import { useRouter } from 'next/router';
import { useState, useEffect } from 'react';
import { GetServerSidePropsContext } from 'next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { useAnimalEvents } from 'hooks/herdManagement/useAnimalEvents';
import { AnimalEventType } from '@prisma/client';
import useAnimals from 'hooks/herdManagement/useAnimals';
import { usePastures } from 'hooks/herdManagement/usePastures';
import { format } from 'date-fns';

export default function EventsPage() {
  const router = useRouter();
  const { slug } = router.query;
  const teamSlug = Array.isArray(slug) ? slug[0] : slug;
  
  // State for UI
  const [selectedEvent, setSelectedEvent] = useState<any>(null);
  const [isBatchMode, setIsBatchMode] = useState(false);
  const [filters, setFilters] = useState({
    eventType: undefined as AnimalEventType | undefined,
    animalId: undefined as string | undefined,
  });
  
  // Initialize hooks
  const { 
    events, 
    isLoading, 
    isError, 
    createEvent, 
    createBatchEvent, 
    updateEvent, 
    deleteEvent,
    updateFilters 
  } = useAnimalEvents(teamSlug as string, {
    includeAnimal: true,
    includePasture: true,
  });
  
  const { animals = [] } = useAnimals(teamSlug as string);
  const { pastures = [] } = usePastures(teamSlug as string);
  
  // Form state for single event
  const [eventForm, setEventForm] = useState({
    eventDate: new Date().toISOString().split('T')[0],
    eventType: AnimalEventType.OTHER as AnimalEventType,
    animalId: '',
    notes: '',
    cost: undefined as number | undefined,
    pastureId: undefined as string | undefined
  });
  
  // Form state for batch events
  const [batchForm, setBatchForm] = useState({
    eventDate: new Date().toISOString().split('T')[0],
    eventType: AnimalEventType.OTHER as AnimalEventType,
    animals: [] as { animalId: string }[],
    batchDetails: {
      description: '',
    }
  });
  
  // Apply filters when they change
  useEffect(() => {
    updateFilters(filters);
  }, [filters, updateFilters]);
  
  // Handle event type filter
  const handleEventTypeFilter = (value: string) => {
    if (value === '') {
      setFilters({...filters, eventType: undefined});
    } else if (Object.values(AnimalEventType).includes(value as AnimalEventType)) {
      setFilters({...filters, eventType: value as AnimalEventType});
    }
  };
  
  // Reset form when closing edit mode
  const resetForm = () => {
    setEventForm({
      eventDate: new Date().toISOString().split('T')[0],
      eventType: AnimalEventType.OTHER as AnimalEventType,
      animalId: '',
      notes: '',
      cost: undefined,
      pastureId: undefined
    });
    setSelectedEvent(null);
    setIsBatchMode(false);
  };
  
  // Load event details into form for editing
  const editEvent = (event: any) => {
    setEventForm({
      eventDate: event.eventDate.split('T')[0],
      eventType: event.eventType,
      animalId: event.animalId,
      notes: event.notes || '',
      cost: event.cost,
      pastureId: event.pastureId
    });
    setSelectedEvent(event);
    setIsBatchMode(false);
  };
  
  // Handle form submission for single event
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      if (isBatchMode) {
        if (batchForm.animals.length === 0) {
          alert('Please add at least one animal to the batch');
          return;
        }
        
        await createBatchEvent(batchForm);
        setBatchForm({
          eventDate: new Date().toISOString().split('T')[0],
          eventType: AnimalEventType.OTHER as AnimalEventType,
          animals: [],
          batchDetails: { description: '' }
        });
      } else {
        if (selectedEvent) {
          await updateEvent({ 
            id: selectedEvent.id, 
            ...eventForm 
          });
        } else {
          await createEvent(eventForm);
        }
        resetForm();
      }
    } catch (error) {
      console.error('Error saving event:', error);
    }
  };
  
  // Add animal to batch
  const addAnimalToBatch = () => {
    if (!eventForm.animalId) return;
    
    if (batchForm.animals.find(a => a.animalId === eventForm.animalId)) {
      // Animal already in batch
      return;
    }
    
    setBatchForm(prev => ({
      ...prev,
      animals: [...prev.animals, { animalId: eventForm.animalId }]
    }));
    
    // Clear the animal selection
    setEventForm({...eventForm, animalId: ''});
  };
  
  // Remove animal from batch
  const removeAnimalFromBatch = (animalId: string) => {
    setBatchForm(prev => ({
      ...prev,
      animals: prev.animals.filter(a => a.animalId !== animalId)
    }));
  };
  
  // Handle safe deletion with confirmation
  const handleDelete = async (event: any) => {
    if (window.confirm('Are you sure you want to delete this event?')) {
      try {
        await deleteEvent(event.id);
      } catch (error) {
        console.error('Error deleting event:', error);
      }
    }
  };

  if (!teamSlug) return null;
  if (isLoading) return <div>Loading...</div>;
  if (isError) return <div>Error loading events</div>;

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">Animal Events</h1>
      
      {/* Simple Filter Row */}
      <div className="mb-4 flex gap-2">
        <select
          className="border rounded p-1"
          value={filters.eventType || ''}
          onChange={e => handleEventTypeFilter(e.target.value)}
        >
          <option value="">All Types</option>
          {Object.values(AnimalEventType).map(type => (
            <option key={type} value={type}>{type}</option>
          ))}
        </select>
        
        <select
          className="border rounded p-1"
          value={filters.animalId || ''}
          onChange={e => setFilters({...filters, animalId: e.target.value || undefined})}
        >
          <option value="">All Animals</option>
          {animals.map((animal: any) => (
            <option key={animal.id} value={animal.id}>
              {animal.tagNumber} {animal.name ? `- ${animal.name}` : ''}
            </option>
          ))}
        </select>
        
        <button
          className="bg-gray-200 rounded p-1"
          onClick={() => setFilters({
            eventType: undefined,
            animalId: undefined,
          })}
        >
          Clear Filters
        </button>
      </div>
      
      {/* Event Form */}
      <form
        onSubmit={handleSubmit}
        className="mb-6 border p-4 rounded bg-gray-50"
      >
        <div className="mb-4">
          <div className="flex gap-2 mb-2">
            <label className="flex items-center">
              <input 
                type="checkbox"
                checked={isBatchMode}
                onChange={() => setIsBatchMode(!isBatchMode)}
                className="mr-1"
              />
              Batch Mode
            </label>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mb-2">
            <input
              type="date"
              className="border rounded p-1"
              value={isBatchMode ? batchForm.eventDate : eventForm.eventDate}
              onChange={e => isBatchMode 
                ? setBatchForm({...batchForm, eventDate: e.target.value}) 
                : setEventForm({...eventForm, eventDate: e.target.value})
              }
              required
            />
            
            <select
              className="border rounded p-1"
              value={isBatchMode ? batchForm.eventType : eventForm.eventType}
              onChange={e => isBatchMode 
                ? setBatchForm({...batchForm, eventType: e.target.value as AnimalEventType})
                : setEventForm({...eventForm, eventType: e.target.value as AnimalEventType})
              }
              required
            >
              {Object.values(AnimalEventType).map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
            
            <select
              className="border rounded p-1"
              value={eventForm.animalId}
              onChange={e => setEventForm({...eventForm, animalId: e.target.value})}
              required={!isBatchMode}
              disabled={!!selectedEvent}
            >
              <option value="">Select Animal</option>
              {animals.map((animal: any) => (
                <option key={animal.id} value={animal.id}>
                  {animal.tagNumber} {animal.name ? `- ${animal.name}` : ''}
                </option>
              ))}
            </select>
            
            <select
              className="border rounded p-1"
              value={eventForm.pastureId || ''}
              onChange={e => setEventForm({...eventForm, pastureId: e.target.value || undefined})}
            >
              <option value="">Select Pasture</option>
              {pastures.map((pasture: any) => (
                <option key={pasture.id} value={pasture.id}>
                  {pasture.name}
                </option>
              ))}
            </select>
          </div>
          
          {!isBatchMode && (
            <div className="grid grid-cols-1 gap-2 mb-2">
              <input
                type="number"
                step="0.01"
                className="border rounded p-1"
                placeholder="Cost"
                value={eventForm.cost || ''}
                onChange={e => setEventForm({...eventForm, cost: e.target.value ? parseFloat(e.target.value) : undefined})}
              />
              
              <textarea
                className="border rounded p-1"
                placeholder="Notes"
                value={eventForm.notes}
                onChange={e => setEventForm({...eventForm, notes: e.target.value})}
                rows={2}
              />
            </div>
          )}
          
          {/* Batch mode animals */}
          {isBatchMode && (
            <div>
              <div className="flex gap-2 mb-2">
                <button
                  type="button"
                  className="bg-green-500 text-white px-2 py-1 rounded"
                  onClick={addAnimalToBatch}
                >
                  Add Animal to Batch
                </button>
              </div>
              
              <div className="mb-2">
                <input
                  type="text"
                  className="border rounded p-1 w-full"
                  placeholder="Batch Description"
                  value={batchForm.batchDetails.description}
                  onChange={e => setBatchForm({
                    ...batchForm,
                    batchDetails: {...batchForm.batchDetails, description: e.target.value}
                  })}
                />
              </div>
              
              {batchForm.animals.length > 0 ? (
                <ul className="border rounded p-2 mb-2 max-h-40 overflow-y-auto">
                  {batchForm.animals.map(animal => {
                    const animalDetails = animals.find((a: any) => a.id === animal.animalId);
                    return (
                      <li key={animal.animalId} className="flex justify-between items-center mb-1">
                        <span>
                          {animalDetails 
                            ? `${animalDetails.tagNumber}${animalDetails.name ? ` - ${animalDetails.name}` : ''}` 
                            : animal.animalId
                          }
                        </span>
                        <button
                          type="button"
                          className="text-red-500"
                          onClick={() => removeAnimalFromBatch(animal.animalId)}
                        >
                          Remove
                        </button>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <div className="border rounded p-2 mb-2 text-center text-gray-500">
                  No animals added to batch
                </div>
              )}
            </div>
          )}
        </div>
        
        <div className="flex gap-2">
          <button 
            type="submit" 
            className="bg-blue-500 text-white px-4 py-1 rounded"
            disabled={isBatchMode && batchForm.animals.length === 0}
          >
            {selectedEvent ? 'Update' : isBatchMode ? 'Create Batch' : 'Create'} Event
          </button>
          
          {(selectedEvent || isBatchMode) && (
            <button
              type="button"
              className="bg-gray-300 px-4 py-1 rounded"
              onClick={resetForm}
            >
              Cancel
            </button>
          )}
        </div>
      </form>
      
      {/* Events List */}
      <ul className="space-y-2">
        {events.length === 0 ? (
          <li className="text-gray-500 p-2">No events found</li>
        ) : (
          events.map((event: any) => (
            <li key={event.id} className="flex justify-between items-center border-b pb-2">
              <div>
                <strong>{format(new Date(event.eventDate), 'MMM d, yyyy')}</strong> - 
                {' '}{event.eventType}{' '}
                {event.animal ? `- ${event.animal.tagNumber}${event.animal.name ? ` (${event.animal.name})` : ''}` : ''}
                {event.cost ? ` - $${event.cost}` : ''}
                {event.notes ? ` - ${event.notes.substring(0, 30)}${event.notes.length > 30 ? '...' : ''}` : ''}
              </div>
              <div>
                <button 
                  onClick={() => editEvent(event)} 
                  className="text-blue-500 mr-2"
                >
                  Edit
                </button>
                <button 
                  onClick={() => handleDelete(event)}
                  className="text-red-500"
                >
                  Delete
                </button>
              </div>
            </li>
          ))
        )}
      </ul>
    </div>
  );
}

export async function getServerSideProps({
  locale,
}: GetServerSidePropsContext) {
  return {
    props: {
      ...(locale ? await serverSideTranslations(locale, ['common']) : {}),
    },
  };
}
                  