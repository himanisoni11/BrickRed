import { useRouter } from 'next/router';
import { useState, useEffect } from 'react';
import useAnimals, { AnimalsFilters } from 'hooks/herdManagement/useAnimals';
import { useBreeds } from 'hooks/herdManagement/useBreeds';
import { useHerds } from 'hooks/herdManagement/useHerds';
import { usePastures } from 'hooks/herdManagement/usePastures';
import { FormikHelpers } from 'formik';
import { AnimalFormValues, ExtendedAnimal } from '../../../../types/animalTypes';
import AnimalFormModal from '../../../../components/animals/AnimalFormModal';
import AnimalFilters from '../../../../components/animals/AnimalFilters';
import AnimalTable from '../../../../components/animals/AnimalTable';
import AnimalsPageHeader from '../../../../components/animals/AnimalsPageHeader';
import BreedFormModal, { BreedFormValues } from '../../../../components/animals/BreedFormModal';
import { GetServerSidePropsContext } from 'next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { useAnimalTimeline, TimelineEvent } from '../../../../hooks/herdManagement/useAnimalTimeline';
import useColors from 'hooks/useColors';
import { Loading } from 'components/shared';

// Timeline Modal Component with DaisyUI
interface AnimalTimelineModalProps {
  isOpen: boolean;
  onClose: () => void;
  animal: ExtendedAnimal | null;
  timeline: TimelineEvent[];
  isLoading: boolean;
}

const AnimalTimelineModal: React.FC<AnimalTimelineModalProps> = ({ 
  isOpen, 
  onClose, 
  animal, 
  timeline,
  isLoading 
}) => {
  // DaisyUI uses HTML checkbox to control the modal state
  const modalId = "animal-timeline-modal";
  
  // Effect to update modal state when isOpen prop changes
  useEffect(() => {
    const modalCheckbox = document.getElementById(modalId) as HTMLInputElement | null;
    if (modalCheckbox) {
      modalCheckbox.checked = isOpen;
    }
  }, [isOpen, modalId]);

  // Helper function to determine event badge color and icon based on event type
  const getEventBadgeClass = (eventType: string) => {
    switch(eventType) {
      case 'HealthRecord': 
        return 'badge-info';
      case 'MedicationAdministered': 
        return 'badge-info';
      case 'WeightRecord': 
        return 'badge-success';
      case 'BreedingRecord': 
        return 'badge-secondary';
      case 'Created': 
        return 'badge-warning';
      case 'Updated': 
        return 'badge-warning';
      case 'StatusChange': 
        return 'badge-error';
      case 'PastureChange': 
        return 'badge-accent';
      case 'HerdChange': 
        return 'badge-primary';
      case 'Offspring': 
        return 'badge-success';
      case 'ParentageUpdate': 
        return 'badge-neutral';
      case 'HerdAssignment': 
        return 'badge-accent';
      default: 
        return 'badge-ghost';
    }
  };

  // Group timeline events by date for better visualization
  const groupedTimeline = timeline.reduce((groups: Record<string, TimelineEvent[]>, event) => {
    const date = new Date(event.date).toLocaleDateString();
    if (!groups[date]) {
      groups[date] = [];
    }
    groups[date].push(event);
    return groups;
  }, {});
  
  // Sort dates newest first
  const sortedDates = Object.keys(groupedTimeline).sort(
    (a, b) => new Date(b).getTime() - new Date(a).getTime()
  );

  // For each date, ensure events are also sorted newest first
  Object.keys(groupedTimeline).forEach(date => {
    groupedTimeline[date].sort((a, b) => 
      new Date(b.date).getTime() - new Date(a.date).getTime()
    );
  });

  return (
    <>
      {/* Modal checkbox control (hidden) */}
      <input type="checkbox" id={modalId} className="modal-toggle" />
      
      {/* DaisyUI Modal */}
      <div className="modal">
        <div className="modal-box w-11/12 max-w-4xl">
          <h3 className="font-bold text-lg mb-4">
            {animal ? `${animal.tagNumber}${animal.name ? ` (${animal.name})` : ''} Timeline` : 'Animal Timeline'}
          </h3>
          
          <div className="max-h-[70vh] overflow-y-auto">
            {isLoading ? (
              <div className="flex justify-center items-center p-8">
                <div className="animate-pulse">Loading timeline...</div>
              </div>
            ) : timeline.length === 0 ? (
              <div className="text-center text-gray-500 dark:text-gray-400 py-8">
                No timeline events found for this animal
              </div>
            ) : (
              <div className="space-y-8">
                {sortedDates.map(date => (
                  <div key={date} className="mb-6">
                    <div className="sticky top-0 z-10 bg-white dark:bg-gray-800 py-2 border-b border-gray-200 dark:border-gray-700">
                      <h3 className="text-lg font-semibold">{date}</h3>
                    </div>
                    
                    <div className="relative pl-8 border-l-2 border-gray-200 dark:border-gray-700 space-y-8 py-2 mt-2">
                      {groupedTimeline[date].map((event) => (
                        <div key={event.id} className="relative">
                          {/* Timeline dot */}
                          <div className="absolute -left-10 mt-1.5 h-4 w-4 rounded-full border border-white ring-2 ring-primary bg-primary/20"></div>
                          
                          {/* Event content */}
                          <div className="mb-2 flex flex-col sm:flex-row sm:justify-between">
                            <h3 className="text-lg font-semibold">{event.title}</h3>
                            <time className="text-sm text-gray-500 dark:text-gray-400">
                              {new Date(event.date).toLocaleTimeString()}
                            </time>
                          </div>
                          
                          <p className="text-gray-700 dark:text-gray-300">{event.description}</p>
                          
                          {/* Event type badge */}
                          <span className={`badge mt-2 ${getEventBadgeClass(event.eventType)}`}>
                            {event.eventType}
                          </span>
                          
                          {/* Additional metadata for specific event types */}
                          {event.eventType === 'MedicationAdministered' && 
                            event.metadata?.withdrawalDate && (
                              <div className="mt-2 text-sm text-amber-600 dark:text-amber-400">
                                Withdrawal until: {new Date(event.metadata.withdrawalDate).toLocaleDateString()}
                              </div>
                          )}
                          
                          {event.eventType === 'BreedingRecord' && 
                            event.metadata?.calvingNotes && (
                              <div className="mt-2 text-sm">
                                Notes: {event.metadata.calvingNotes}
                              </div>
                          )}
                          
                          {/* Special display for herd assignment */}
                          {event.eventType === 'HerdAssignment' && event.metadata?.herdName && (
                            <div className="mt-2 text-sm text-emerald-600 dark:text-emerald-400 font-medium">
                              Herd: {event.metadata.herdName}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
          
          <div className="modal-action">
            <button 
              className="btn btn-primary" 
              onClick={onClose}
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default function AnimalsPage() {
  const { query, replace } = useRouter();
  const slug = query.slug as string;
  const { primaryColor } = useColors();
  
  // Use our improved hooks
  const { 
    animals, 
    meta, 
    isLoading, 
    isError, 
    filters, 
    updateFilters, 
    goToPage,
    createAnimal, 
    updateAnimal, 
    deleteAnimal 
  } = useAnimals(slug);
  
  const { breeds, isLoading: breedsLoading, createBreed, mutate: mutateBreeds } = useBreeds(slug);
  const { herds, isLoading: herdsLoading } = useHerds(slug);
  const { pastures, isLoading: pasturesLoading } = usePastures(slug);
  
  // State for form and filters
  const [editId, setEditId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('');
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [isBreedFormModalOpen, setIsBreedFormModalOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [sexFilter, setSexFilter] = useState<string>('');
  const [breedFilter, setBreedFilter] = useState<string>('');
  const [herdFilter, setHerdFilter] = useState<string>('');
  
  // Check for add=true query parameter to open modal automatically
  useEffect(() => {
    if (query.add === 'true' && !isLoading) {
      setEditId(null);
      setIsFormModalOpen(true);
      
      // Remove the query parameter to prevent modal reopening on page refresh
      // Use shallow: true to avoid full page reload
      replace(`/teams/${slug}/manage/animals`, undefined, { shallow: true });
    }
  }, [query, isLoading, slug, replace]);
  
  // Timeline state
  const [selectedAnimalId, setSelectedAnimalId] = useState<string | null>(null);
  const { 
    timeline,
    isLoading: timelineLoading,
    isModalOpen: isTimelineModalOpen,
    openTimelineModal,
    closeTimelineModal
  } = useAnimalTimeline(slug, selectedAnimalId || '');

  // Get selected animal for timeline
  const selectedAnimal = selectedAnimalId 
    ? animals?.find(animal => animal.id === selectedAnimalId) || null 
    : null;

  // Debounce search term to prevent excessive API calls
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
    }, 300); // 300ms delay

    return () => clearTimeout(timer);
  }, [searchTerm]);

  // Apply filters when they change (using debounced search term)
  useEffect(() => {
    const newFilters: Partial<AnimalsFilters> = {};
    
    // Set filter values or undefined to clear them
    newFilters.status = statusFilter || undefined;
    newFilters.sex = sexFilter || undefined;
    newFilters.breedId = breedFilter || undefined;
    newFilters.herdId = herdFilter || undefined;
    
    if (debouncedSearchTerm) {
      // Use the general search parameter for partial matching across both fields
      newFilters.search = debouncedSearchTerm;
    } else {
      // Clear search filters if search term is empty
      newFilters.search = undefined;
      newFilters.tagNumber = undefined;
      newFilters.name = undefined;
    }
    
    updateFilters(newFilters);
  }, [statusFilter, sexFilter, breedFilter, herdFilter, debouncedSearchTerm, updateFilters]);

  // Handle table header click for sorting
  const handleTableHeaderClick = (columnName: string) => {
    const columnFields = {
      'Tag Number': 'tagNumber',
      'Name': 'name',
      'Sex': 'sex',
      'Date of Birth': 'dateOfBirth',
      'Status': 'status',
      'Breed': '',
      'Herd': '',
      'Actions': ''
    };

    const field = columnFields[columnName as keyof typeof columnFields];
    if (!field) return; // Don't sort columns without sort fields
    
    if (filters.sort === field) {
      // Toggle order if clicking the same field
      updateFilters({ order: filters.order === 'asc' ? 'desc' : 'asc' });
    } else {
      // New sort field with default asc order
      updateFilters({ sort: field, order: 'asc' });
    }
  };

  // Loading states
  if (isLoading) return <Loading />;
  
  if (isError) return (
    <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 p-4 rounded-md mx-8 my-4">
      Error loading animals
    </div>
  );

  // Format date for display
  const formatDate = (dateString: string) => {
    if (!dateString) return '';
    return new Date(dateString).toLocaleDateString();
  };

  // Get initial values for form based on edit ID
  const getInitialValues = (): AnimalFormValues => {
    if (editId) {
      const animal = animals.find(a => a.id === editId) as ExtendedAnimal | undefined;
      return {
        tagNumber: animal?.tagNumber || '',
        name: animal?.name || '',
        sex: (animal?.sex as 'Male' | 'Female') || '',
        dateOfBirth: animal?.dateOfBirth ? animal.dateOfBirth.slice(0, 10) : '',
        status: animal?.status || 'Active',
        notes: animal?.notes || '',
        imageUrl: animal?.imageUrl || '',
        breedId: animal?.breedId || undefined,
        herdId: animal?.herdId || undefined,
        damId: animal?.damId || undefined,
        sireId: animal?.sireId || undefined,
        currentPastureId: animal?.currentPastureId || undefined,
        acquisitionDate: animal?.acquisitionDate ? animal.acquisitionDate.slice(0, 10) : undefined,
        acquisitionCost: animal?.acquisitionCost || '',
        saleDate: animal?.saleDate ? animal.saleDate.slice(0, 10) : undefined,
        salePrice: animal?.salePrice || '',
        causeOfDeath: animal?.causeOfDeath || undefined,
        birthWeight: animal?.birthWeight || '',
        weaningWeight: animal?.weaningWeight || '',
        yearlingWeight: animal?.yearlingWeight || '',
        currentWeight: animal?.currentWeight || '',
      };
    }
    
    return {
      tagNumber: '',
      name: '',
      sex: '',
      dateOfBirth: '',
      status: 'Active',
      notes: '',
      imageUrl: '',
      breedId: undefined,
      herdId: undefined,
      damId: undefined,
      sireId: undefined,
      currentPastureId: undefined,
      acquisitionDate: undefined,
      acquisitionCost: '',
      saleDate: undefined,
      salePrice: '',
      causeOfDeath: undefined,
      birthWeight: '',
      weaningWeight: '',
      yearlingWeight: '',
      currentWeight: '',
    };
  };

  // Handle form submission with proper types
  const handleFormSubmit = async (values: AnimalFormValues, { resetForm, setSubmitting, setErrors }: FormikHelpers<AnimalFormValues>) => {
    try {
      // Format dates
      const formatDateValue = (dateString?: string) => {
        return dateString ? new Date(dateString).toISOString() : undefined;
      };
      
      // Validate required fields before submitting to API
      if (!values.tagNumber || !values.sex || !values.dateOfBirth) {
        const missingFields: String[] = [];
        if (!values.tagNumber) missingFields.push('Tag Number');
        if (!values.sex) missingFields.push('Sex');
        if (!values.dateOfBirth) missingFields.push('Date of Birth');
        
        throw new Error(`Missing required fields: ${missingFields.join(', ')}`);
      }
      
      // Prepare properly typed payload
      const payload = {
        tagNumber: values.tagNumber,
        name: values.name || undefined,
        sex: values.sex as 'Male' | 'Female',
        dateOfBirth: formatDateValue(values.dateOfBirth) || '',
        status: values.status,
        breedId: values.breedId || undefined, // Now truly optional
        notes: values.notes || undefined,
        imageUrl: values.imageUrl || undefined,
        herdId: values.herdId || undefined,
        damId: values.damId || undefined,
        sireId: values.sireId || undefined,
        currentPastureId: values.currentPastureId || undefined,
        acquisitionDate: formatDateValue(values.acquisitionDate),
        acquisitionCost: values.acquisitionCost !== '' ? Number(values.acquisitionCost) : undefined,
        saleDate: formatDateValue(values.saleDate),
        salePrice: values.salePrice !== '' ? Number(values.salePrice) : undefined,
        causeOfDeath: values.causeOfDeath || undefined,
        birthWeight: values.birthWeight !== '' ? Number(values.birthWeight) : undefined,
        weaningWeight: values.weaningWeight !== '' ? Number(values.weaningWeight) : undefined,
        yearlingWeight: values.yearlingWeight !== '' ? Number(values.yearlingWeight) : undefined,
        currentWeight: values.currentWeight !== '' ? Number(values.currentWeight) : undefined,
      };
      
      if (editId) {
        await updateAnimal({ ...payload, id: editId } as any);
        setEditId(null);
      } else {
        await createAnimal(payload as any);
      }
      resetForm();
      setIsFormModalOpen(false);
    } catch (error) {
      console.error('Error saving animal:', error);
      
      if (typeof error === 'object' && error !== null && 'fields' in error) {
        const fieldErrors = error.fields as Record<string, string>;
        setErrors(fieldErrors);
      } else {
        alert(`Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
    } finally {
      setSubmitting(false);
    }
  };

  // Handler functions
  const handleAddAnimal = () => {
    setEditId(null);
    setIsFormModalOpen(true);
  };

  const handleEditAnimal = (id: string) => {
    setEditId(id);
    setIsFormModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsFormModalOpen(false);
    setEditId(null);
  };

  const handleClearFilters = () => {
    setSearchTerm('');
    setDebouncedSearchTerm('');
    setStatusFilter('');
    setSexFilter('');
    setBreedFilter('');
    setHerdFilter('');
    
    // Clear all filters immediately
    updateFilters({
      status: undefined,
      sex: undefined,
      breedId: undefined,
      herdId: undefined,
      tagNumber: undefined,
      name: undefined,
      search: undefined,
    });
  };

  // Handler for Add New Breed
  const handleAddBreed = () => {
    setIsBreedFormModalOpen(true);
  };

  // Handler for breed form submission
  const handleBreedFormSubmit = async (
    values: BreedFormValues, 
    { setSubmitting, resetForm }: FormikHelpers<BreedFormValues>
  ) => {
    try {
      await createBreed(values);
      resetForm();
      setIsBreedFormModalOpen(false);
      // Refresh breeds list
      mutateBreeds();
    } catch (error) {
      console.error('Error creating breed:', error);
      alert(`Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setSubmitting(false);
    }
  };

  // Handle viewing animal timeline
  const handleViewTimeline = (id: string) => {
    setSelectedAnimalId(id);
    openTimelineModal();
  };

  // Handle closing timeline modal
  const handleCloseTimelineModal = () => {
    closeTimelineModal();
    setSelectedAnimalId(null);
  };

  // Check if all filters are at their default values
  const areFiltersAtDefaults = () => {
    return (
      searchTerm === '' &&
      statusFilter === '' &&
      sexFilter === '' &&
      breedFilter === '' &&
      herdFilter === ''
    );
  };

  // Check if any filters are active (opposite of areFiltersAtDefaults)
  const hasActiveFilters = !areFiltersAtDefaults();

  return (
    <div className="space-y-3 h-full flex flex-col py-5 px-4 lg:px-8">
      {/* Header section */}
      <AnimalsPageHeader 
        teamSlug={slug}
        onAddAnimal={handleAddAnimal}
        onAddBreed={handleAddBreed}
      />
      
      {/* Search and Filters Section */}
      <AnimalFilters
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
        sexFilter={sexFilter}
        onSexFilterChange={setSexFilter}
        breedFilter={breedFilter}
        onBreedFilterChange={setBreedFilter}
        herdFilter={herdFilter}
        onHerdFilterChange={setHerdFilter}
        onClearFilters={handleClearFilters}
        clearFiltersDisabled={areFiltersAtDefaults()}
        breeds={breeds || []}
        herds={herds || []}
        breedsLoading={breedsLoading}
        herdsLoading={herdsLoading}
      />

      {/* Table Section - Simplified implementation */}
      <AnimalTable
        animals={animals}
        meta={meta}
        onEditAnimal={handleEditAnimal}
        onDeleteAnimal={deleteAnimal}
        onViewTimeline={handleViewTimeline}
        onPageChange={(page) => goToPage(page - 1)}
        formatDate={formatDate}
        onLimitChange={(limit) => updateFilters({ limit })}
        onAddAnimal={handleAddAnimal}
        primaryColor={primaryColor || undefined}
        hasActiveFilters={hasActiveFilters}
      />
      
      {/* Animal Form Modal */}
      <AnimalFormModal
        isOpen={isFormModalOpen}
        onClose={handleCloseModal}
        editId={editId}
        initialValues={getInitialValues()}
        onSubmit={handleFormSubmit}
        breeds={breeds || []}
        herds={herds || []}
        pastures={pastures || []}
        breedsLoading={breedsLoading}
        herdsLoading={herdsLoading}
        pasturesLoading={pasturesLoading}
        animals={animals || []}
      />

      {/* Breed Form Modal */}
      <BreedFormModal
        isOpen={isBreedFormModalOpen}
        onClose={() => setIsBreedFormModalOpen(false)}
        onSubmit={handleBreedFormSubmit}
        breeds={breeds || []} // Pass breeds to modal
      />
      
      {/* Timeline Modal - DaisyUI Version */}
      <AnimalTimelineModal
        isOpen={isTimelineModalOpen}
        onClose={handleCloseTimelineModal}
        animal={selectedAnimal}
        timeline={timeline}
        isLoading={timelineLoading}
      />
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