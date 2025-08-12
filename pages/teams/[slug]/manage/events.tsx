import { useRouter } from 'next/router';
import { useState, useEffect, useMemo } from 'react';
import { GetServerSidePropsContext } from 'next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { useAnimalEvents } from 'hooks/herdManagement/useAnimalEvents';
import { AnimalEventType } from '@prisma/client';
import useAnimals from 'hooks/herdManagement/useAnimals';
import { usePastures } from 'hooks/herdManagement/usePastures';
import { useHerds } from 'hooks/herdManagement/useHerds';
import { format } from 'date-fns';
import EventPageHeader from 'components/events/EventPageHeader';
import EventFormModal from 'components/events/EventFormModal';
import EventTable from 'components/events/EventTable';
import BatchEvent from 'components/events/BatchEvent';
import EventFilters from 'components/events/EventFilters';
import Loading from '@/components/shared/Loading';


export default function EventsPage() {
  const { query } = useRouter();
  const slug = query.slug as string;

  // State for UI
  const [selectedEvent, setSelectedEvent] = useState<any>(null);
  const [isBatchMode, setIsBatchMode] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [filters, setFilters] = useState({
    eventType: '',
    animalId: '',
    name: '',
    herd: '',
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
    updateFilters,
    pagination, // Make sure this is exposed from useAnimalEvents
    resetPagination,
    nextPage,
    previousPage,
    goToPage
  } = useAnimalEvents(slug, {
    includeAnimal: true,
    includePasture: true,
    includeBatchEvent: true, // <-- Add this line
  });
  const { animals = [] } = useAnimals(slug);
  const { pastures = [] } = usePastures(slug);
  const { herds = [] } = useHerds(slug);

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
  // Herd view state for batch event (list or carousel)
  const [herdView, setHerdView] = useState<'list' | 'carousel'>('list');

  // Apply filters when they change
  useEffect(() => {
    updateFilters({
      eventType: filters.eventType ? filters.eventType as AnimalEventType : undefined,
      animalId: filters.animalId || undefined,
    });
  }, [filters, updateFilters]);

  // Event type options
  const eventTypeOptions = useMemo(() =>
    Object.values(AnimalEventType).map(type => ({ value: type, label: type })),
    []
  );
  // Herd options from herds hook
  const herdOptions = useMemo(() => {
    return (herds || []).map(h => ({ value: h.id, label: h.name }));
  }, [herds]);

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
    setShowModal(false);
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
    setShowModal(true);
  };

  // Handle form submission for single event
  const handleSubmit = async (values: Partial<typeof eventForm>) => {
    try {
      const safeValues = {
        ...values,
        eventDate: values.eventDate ?? new Date().toISOString().split('T')[0],
        eventType: values.eventType ?? AnimalEventType.OTHER,
        animalId: values.animalId ?? '',
      };
      if (selectedEvent) {
        await updateEvent({
          id: selectedEvent.id,
          ...safeValues
        });
      } else {
        await createEvent(safeValues);
      }
      resetForm();
    } catch (error) {
      console.error('Error saving event:', error);
    }
  };

  // Add animal to batch
  const addAnimalToBatch = () => {
    if (!eventForm.animalId) return;
    if (batchForm.animals.find(a => a.animalId === eventForm.animalId)) {
      return;
    }
    setBatchForm(prev => ({
      ...prev,
      animals: [...prev.animals, { animalId: eventForm.animalId }]
    }));
    setEventForm({ ...eventForm, animalId: '' });
  };

  // Remove animal from batch
  const removeAnimalFromBatch = (animalId: string) => {
    setBatchForm(prev => ({
      ...prev,
      animals: prev.animals.filter(a => a.animalId !== animalId)
    }));
  };

  // Handle safe deletion with confirmation
  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this event?')) {
      try {
        await deleteEvent(id);
      } catch (error) {
        console.error('Error deleting event:', error);
      }
    }
  };

  // Loading states
  if (isLoading) return (
    <Loading />
  );
  if (isError) return (
    <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 p-4 rounded-md mx-8 my-4">
      Error loading events
    </div>
  );

  // Format date for display - convert UTC to local timezone
  const formatDate = (dateString: string) => {
    if (!dateString) return '';
    
    // Parse the date from UTC
    const date = new Date(dateString);
    
    // Format with local timezone consideration
    return format(date, 'MMM dd, yyyy');
  };

  // Check if all filters are at their default values
  const areFiltersAtDefaults = () => {
    return (
      filters.eventType === '' &&
      filters.animalId === '' &&
      filters.name === '' &&
      filters.herd === ''
    );
  };
  const hasActiveFilters = !areFiltersAtDefaults();

  // Add handlers for pagination with proper typing
  const handlePageChange = (page: number) => {
    if (pagination) {
      const offset = (page - 1) * (pagination.limit || 20); // default to 20
      updateFilters({ offset });
    }
  };

  const handleLimitChange = (limit: number) => {
    updateFilters({ limit, offset: 0 });
  };

  return (
    <div className="space-y-3 h-full flex flex-col py-5 px-4 lg:px-8">
      {/* Header section */}
      <EventPageHeader
        teamSlug={slug}
        onAddEvent={() => {
          setSelectedEvent(null);
          setEventForm({
            eventDate: new Date().toISOString().split('T')[0],
            eventType: AnimalEventType.OTHER as AnimalEventType,
            animalId: '',
            notes: '',
            cost: undefined,
            pastureId: undefined
          });
          setShowModal(true);
        }}
        isBatchMode={isBatchMode}
      />

      {/* Search and Filters Section */}
      <EventFilters
        nameFilter={filters.name}
        onNameFilterChange={val => setFilters(f => ({ ...f, name: val }))}
        typeFilter={filters.eventType}
        onTypeFilterChange={val => setFilters(f => ({ ...f, eventType: val }))}
        herdFilter={filters.herd}
        onHerdFilterChange={val => setFilters(f => ({ ...f, herd: val }))}
        onClearFilters={() => setFilters({ eventType: '', animalId: '', name: '', herd: '' })}
        clearFiltersDisabled={areFiltersAtDefaults()}
        filtersDisabled={events.length === 0}
        eventTypes={eventTypeOptions}
        herds={herdOptions as { value: string; label: string }[]}
      />

      {/* Batch mode toggle and batch form */}
      <BatchEvent
        isBatchMode={isBatchMode}
        setIsBatchMode={setIsBatchMode}
        batchForm={batchForm}
        setBatchForm={setBatchForm}
        eventForm={eventForm}
        setEventForm={setEventForm}
        animals={animals}
        eventTypeOptions={eventTypeOptions}
        addAnimalToBatch={addAnimalToBatch}
        removeAnimalFromBatch={removeAnimalFromBatch}
        createBatchEvent={async (form) => {
          await createBatchEvent(form);
          setBatchForm({
            eventDate: new Date().toISOString().split('T')[0],
            eventType: AnimalEventType.OTHER as AnimalEventType,
            animals: [],
            batchDetails: { description: '' }
          });
        }}
        herds={herdOptions}
        herdFilter={filters.herd}
        onHerdFilterChange={val => setFilters(f => ({ ...f, herd: val }))}
        herdView={herdView}
        setHerdView={setHerdView}
      />

      {/* Event Table and Modal */}
      <EventFormModal
        isOpen={showModal}
        onClose={resetForm}
        initialValues={eventForm}
        onSubmit={handleSubmit as any}
        animals={animals.map(a => ({ id: a.id, name: a.name || a.tagNumber || 'Unnamed' }))}
        pastures={pastures}
        eventTypes={eventTypeOptions}
        isLoading={isLoading}
      />

      <div className="overflow-x-auto">
        <EventTable
          events={events}
          onEditEvent={editEvent}
          onDeleteEvent={handleDelete}
          onAddEvent={() => {
            setSelectedEvent(null);
            setEventForm({
              eventDate: new Date().toISOString().split('T')[0],
              eventType: AnimalEventType.OTHER as AnimalEventType,
              animalId: '',
              notes: '',
              cost: undefined,
              pastureId: undefined
            });
            setShowModal(true);
          }}
          hasActiveFilters={hasActiveFilters}
          filtersDisabled={events.length === 0}
          formatDate={formatDate}
          // Add pagination props with proper typing
          meta={pagination || undefined}
          onPageChange={handlePageChange}
          onLimitChange={handleLimitChange}
        />
      </div>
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
