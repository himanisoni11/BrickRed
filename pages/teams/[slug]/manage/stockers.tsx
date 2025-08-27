import { useRouter } from 'next/router';
import { useState, useEffect } from 'react';
import useAnimals, { AnimalsFilters, useAllAnimals } from 'hooks/herdManagement/useAnimals';
import { useBreeds } from 'hooks/herdManagement/useBreeds';
import { useHerds } from 'hooks/herdManagement/useHerds';
import { usePastures } from 'hooks/herdManagement/usePastures';
import { FormikHelpers } from 'formik';
import { AnimalFormValues, ExtendedAnimal } from '../../../../types/animalTypes';
import AnimalFormModal from '../../../../components/animals/AnimalFormModal';
import AnimalFilters from '../../../../components/animals/AnimalFilters';
import AnimalTable from '../../../../components/animals/AnimalTable';
import { GetServerSidePropsContext } from 'next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { useAnimalTimeline } from '../../../../hooks/herdManagement/useAnimalTimeline';
import useColors from 'hooks/useColors';
import { Loading } from 'components/shared';
import AnimalTimelineModal from '../../../../components/animals/AnimalTimeline';
import PageHeader from 'components/shared/PageHeader';
import ButtonFromTheme from 'components/shared/ButtonFromTheme';
import AnimalAssignModal from '../../../../components/animals/AnimalAssignModal';

export default function StockersPage() {
  const { query, replace } = useRouter();
  const slug = query.slug as string;
  const { primaryColor } = useColors();
  
  // Always call hooks unconditionally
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
  
  // Always call this hook unconditionally
  const { 
    animals: allAnimals, 
    isLoading: allAnimalsLoading 
  } = useAllAnimals(slug);
  
  const { breeds, isLoading: breedsLoading, createBreed, mutate: mutateBreeds } = useBreeds(slug);
  const { herds, isLoading: herdsLoading } = useHerds(slug);
  const { pastures, isLoading: pasturesLoading } = usePastures(slug);
  
  // State for form and filters
  const [editId, setEditId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('');
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [sexFilter, setSexFilter] = useState<string>('');
  const [breedFilter, setBreedFilter] = useState<string>('');
  const [herdFilter, setHerdFilter] = useState<string>('');
  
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

  // Set classification filter to STOCKER on mount and whenever updateFilters changes
  useEffect(() => {
    updateFilters({ classification: 'STOCKER' });
  }, []);

  // Check for add=true query parameter to open modal automatically
  useEffect(() => {
    if (query.add === 'true' && !isLoading) {
      setEditId(null);
      setIsFormModalOpen(true);
      
      // Remove the query parameter to prevent modal reopening on page refresh
      replace(`/teams/${slug}/manage/stockers`, undefined, { shallow: true });
    }
  }, [query, isLoading, slug, replace]);

  // Debounce search term to prevent excessive API calls
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchTerm]);

  // Apply filters when they change (using debounced search term)
  useEffect(() => {
    const newFilters: Partial<AnimalsFilters> = {};
    
    // Always filter by STOCKER classification
    newFilters.classification = 'STOCKER';
    
    // Set filter values or undefined to clear them
    newFilters.status = statusFilter || undefined;
    newFilters.sex = sexFilter || undefined;
    newFilters.breedId = breedFilter || undefined;
    newFilters.herdId = herdFilter || undefined;
    
    if (debouncedSearchTerm) {
      newFilters.search = debouncedSearchTerm;
    } else {
      newFilters.search = undefined;
      newFilters.tagNumber = undefined;
      newFilters.name = undefined;
    }
    
    updateFilters(newFilters);
  }, [statusFilter, sexFilter, breedFilter, herdFilter, debouncedSearchTerm, updateFilters]);

  // Loading states
  if (isLoading) return <Loading />;
  
  if (isError) return (
    <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 p-4 rounded-md mx-8 my-4">
      Error loading stockers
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
        classification: 'STOCKER', // Always set to STOCKER for this page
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
      classification: 'STOCKER', // Default to STOCKER for this page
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
        classification: 'STOCKER', // Force STOCKER classification
        breedId: values.breedId || undefined,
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
      console.error('Error saving stocker:', error);
      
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
  const handleAddStocker = () => {
    setIsAssignModalOpen(true);
  };

  const handleAssignAnimals = async (animalIds: string[]) => {
    try {
      // Update each selected animal to have STOCKER classification
      await Promise.all(
        animalIds.map(animalId => 
          updateAnimal({ 
            id: animalId, 
            classification: 'STOCKER' 
          })
        )
      );
    } catch (error) {
      console.error('Error assigning animals to stockers:', error);
      throw error;
    }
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
    
    // Clear all filters except classification (keep STOCKER)
    updateFilters({
      classification: 'STOCKER', // Keep the STOCKER filter
      status: undefined,
      sex: undefined,
      breedId: undefined,
      herdId: undefined,
      tagNumber: undefined,
      name: undefined,
      search: undefined,
    });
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

  // Only disable filters if there are no animals AND filters are at defaults
  const shouldDisableFilters = animals.length === 0 && areFiltersAtDefaults();

  return (
    <div className="space-y-3 sm:space-y-4 h-full flex flex-col py-4 sm:py-5 px-3 sm:px-4 lg:px-8">
      {/* Header section */}
      <PageHeader title="Stockers" backUrl={`/teams/${slug}/manage`}>
        <ButtonFromTheme 
          size="md"
          onClick={handleAddStocker}
          className="text-sm px-3 sm:px-4"
        >
          <span className="hidden md:inline">+ Assign Animals to Stockers</span>
          <span className="md:hidden">+ Assign</span>
        </ButtonFromTheme>
      </PageHeader>
      
      {/* Search and Filters Section */}
      <div className="bg-white dark:bg-surfaceColor border border-borderColor rounded-lg sm:rounded-[20px] p-3 sm:p-4">
        <div className="flex flex-col sm:flex-row sm:flex-wrap gap-3 sm:gap-2">
          <div
            className={
              `flex justify-center items-center h-10 sm:h-10 rounded-md border border-borderColor flex-grow min-w-[150px] sm:min-w-[200px] ` +
              (shouldDisableFilters
                ? 'bg-gray-100 dark:bg-gray-800'
                : 'bg-white dark:bg-surfaceColor')
            }
          >
            <input
              type="search"
              placeholder="Search stockers..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="input border-0 input-xs h-full px-3 sm:px-3 text-sm placeholder:font-poppins placeholder:text-sm placeholder:dark:text-textColor focus:border-0 active:border-0 focus:outline-none w-full dark:bg-surfaceColor dark:text-textColor"
              disabled={shouldDisableFilters}
            />
          </div>
          
          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            className="px-3 sm:px-3 pr-6 sm:pr-8 py-1 text-sm min-h-[2.5rem] sm:min-h-[2.5rem] max-h-[2.5rem] sm:max-h-[2.5rem] w-auto bg-backgroundColor dark:bg-surfaceColor border border-borderColor text-textColor dark:text-textColor rounded-md"
            disabled={shouldDisableFilters}
          >
            <option value="">All Status</option>
            <option value="Active">Active</option>
            <option value="Sold">Sold</option>
            <option value="Deceased">Deceased</option>
            <option value="Cull">Cull</option>
          </select>
          
          <select
            value={sexFilter}
            onChange={e => setSexFilter(e.target.value)}
            className="px-3 sm:px-3 pr-6 sm:pr-8 py-1 text-sm min-h-[2.5rem] sm:min-h-[2.5rem] max-h-[2.5rem] sm:max-h-[2.5rem] w-auto bg-backgroundColor dark:bg-surfaceColor border border-borderColor text-textColor dark:text-textColor rounded-md"
            disabled={shouldDisableFilters}
          >
            <option value="">All Sex</option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
          </select>
          
          <select
            value={breedFilter}
            onChange={e => setBreedFilter(e.target.value)}
            className="px-3 sm:px-3 pr-6 sm:pr-8 py-1 text-sm min-h-[2.5rem] sm:min-h-[2.5rem] max-h-[2.5rem] sm:max-h-[2.5rem] w-auto bg-backgroundColor dark:bg-surfaceColor border border-borderColor text-textColor dark:text-textColor rounded-md"
            disabled={shouldDisableFilters}
          >
            <option value="">All Breeds</option>
            {!breedsLoading && breeds?.map(breed => (
              <option key={breed.id} value={breed.id}>{breed.name}</option>
            ))}
          </select>
          
          <select
            value={herdFilter}
            onChange={e => setHerdFilter(e.target.value)}
            className="px-3 sm:px-3 pr-6 sm:pr-8 py-1 text-sm min-h-[2.5rem] sm:min-h-[2.5rem] max-h-[2.5rem] sm:max-h-[2.5rem] w-auto bg-backgroundColor dark:bg-surfaceColor border border-borderColor text-textColor dark:text-textColor rounded-md"
            disabled={shouldDisableFilters}
          >
            <option value="">All Herds</option>
            {!herdsLoading && herds?.map(herd => (
              <option key={herd.id} value={herd.id}>{herd.name}</option>
            ))}
          </select>
          
          <ButtonFromTheme
            size="md"
            outline
            onClick={handleClearFilters}
            disabled={areFiltersAtDefaults() || shouldDisableFilters}
            className={`h-10 sm:h-10 text-sm px-3 sm:px-4 ${(areFiltersAtDefaults() || shouldDisableFilters) ? 'opacity-50 hover:opacity-50 cursor-not-allowed' : ''}`}
          >
            Clear
          </ButtonFromTheme>
        </div>
      </div>

      {/* Table Section */}
      <div className="overflow-x-auto -mx-1 sm:-mx-4 lg:mx-0">
        <AnimalTable
          animals={animals}
          meta={meta}
          onEditAnimal={handleEditAnimal}
          onDeleteAnimal={deleteAnimal}
          onViewTimeline={handleViewTimeline}
          onPageChange={(page) => goToPage(page - 1)}
          formatDate={formatDate}
          onLimitChange={(limit) => updateFilters({ limit })}
          onAddAnimal={handleAddStocker}
          primaryColor={primaryColor || undefined}
          hasActiveFilters={hasActiveFilters}
          filtersDisabled={shouldDisableFilters}
          animalType="stocker"
        />
      </div>
      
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
      
      {/* Animal Assign Modal */}
      <AnimalAssignModal
        isOpen={isAssignModalOpen}
        onClose={() => setIsAssignModalOpen(false)}
        onAssign={handleAssignAnimals}
        animals={allAnimals || []}
        targetClassification="STOCKER"
        isLoading={allAnimalsLoading}
      />
      
      {/* Timeline Modal */}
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
