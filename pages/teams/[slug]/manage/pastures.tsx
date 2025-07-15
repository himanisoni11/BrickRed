import React, { useState } from 'react';
import { useRouter } from 'next/router';
import { GetServerSidePropsContext } from 'next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { usePastures } from 'hooks/herdManagement/usePastures';
import ButtonFromTheme from 'components/shared/ButtonFromTheme';
import PasturesTable from 'components/pasture/PasturesTable';
import PastureFormModal, { PastureFormValues } from 'components/pasture/PastureFormModal';
import { FormikHelpers } from 'formik';
import { MagnifyingGlassIcon } from '@heroicons/react/24/outline';
import PageHeader from 'components/shared/PageHeader';
import EmptyPastureState from 'components/pasture/EmptyPastureState';
import WithLoadingAndError from 'components/shared/WithLoadingAndError';

export default function PasturesPage() {
  const { query } = useRouter();
  const slug = query.slug as string;

  // Use hooks
  const { pastures = [], isLoading, isError, error, createPasture, updatePasture, deletePasture, mutate } = usePastures(slug);

  // State management
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [recordsPerPage] = useState(10);
  
  // Filter pastures based on search term
  const filteredPastures = pastures ? pastures.filter(pasture => {
    const matchesSearch = !searchTerm || 
      pasture.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (pasture.description && pasture.description.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (pasture.location && pasture.location.toLowerCase().includes(searchTerm.toLowerCase()));
    
    return matchesSearch;
  }) : [];

  // Pagination
  const indexOfLastRecord = currentPage * recordsPerPage;
  const indexOfFirstRecord = indexOfLastRecord - recordsPerPage;
  const currentRecords = filteredPastures.slice(indexOfFirstRecord, indexOfLastRecord);

  // Get initial values for form based on edit ID
  const getInitialValues = (): PastureFormValues => {
    if (editId && pastures) {
      const pasture = pastures.find(p => p.id === editId);
      if (pasture) {
        return {
          name: pasture.name,
          description: pasture.description || '',
          acreage: pasture.sizeAcres?.toString() || '', 
          location: pasture.location || '',
          currentCapacity: pasture.currentCapacity?.toString() || '',
          maxCapacity: pasture.maxCapacity?.toString() || '',
          notes: pasture.notes || '',
        };
      }
    }
    
    return {
      name: '',
      description: '',
      acreage: '',
      location: '',
      currentCapacity: '',
      maxCapacity: '',
      notes: '',
    };
  };

  // Handle form submission
  const handleFormSubmit = async (values: PastureFormValues, { resetForm, setSubmitting }: FormikHelpers<PastureFormValues>) => {
    try {
      const payload = {
        name: values.name,
        description: values.description || undefined,
        sizeAcres: values.acreage ? parseFloat(values.acreage) : undefined, // <-- use sizeAcres instead of acreage
        location: values.location || undefined,
        currentCapacity: values.currentCapacity ? parseInt(values.currentCapacity) : undefined,
        maxCapacity: values.maxCapacity ? parseInt(values.maxCapacity) : undefined,
        notes: values.notes || undefined,
      };
      
      if (editId) {
        await updatePasture({ ...payload, id: editId });
        setEditId(null);
      } else {
        await createPasture(payload);
      }
      
      resetForm();
      setIsFormModalOpen(false);
      mutate(); // Refresh data
    } catch (error) {
      console.error('Error saving pasture:', error);
      alert(`Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setSubmitting(false);
    }
  };

  // Handler functions
  const handleAddPasture = () => {
    setEditId(null);
    setIsFormModalOpen(true);
  };

  const handleEditPasture = (id: string) => {
    setEditId(id);
    setIsFormModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsFormModalOpen(false);
    setEditId(null);
  };

  const handleClearFilters = () => {
    setSearchTerm('');
    setCurrentPage(1);
  };

  // Check if any filters are active (non-default values)
  const hasActiveFilters = !!searchTerm;

  return (
    <div className="space-y-4 h-full flex flex-col py-5 px-4 lg:px-8">
      {/* Header section */}
      <PageHeader title="Pastures" backUrl={`/teams/${slug}/manage`}>
        <ButtonFromTheme 
          size="md"
          onClick={handleAddPasture}
        >
          + Add New Pasture
        </ButtonFromTheme>
      </PageHeader>

      <WithLoadingAndError isLoading={isLoading} error={error}>
        <>
          {/* Search bar - only show if we have pastures */}
          {pastures && pastures.length > 0 && (
            <div className="bg-white dark:bg-surfaceColor border border-borderColor rounded-[20px] p-4">
              <div className="flex flex-wrap gap-3">
                <div className="flex justify-center items-center h-10 bg-white dark:bg-surfaceColor rounded-md border border-borderColor flex-grow min-w-[200px]">
                  <MagnifyingGlassIcon className="h-5 text-center text-gray-400 dark:text-textColor ml-3" />
                  <input
                    type="search"
                    placeholder="Search pastures"
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                    className="input border-0 input-xs h-full px-3 text-sm placeholder:font-poppins placeholder:text-sm placeholder:dark:text-textColor focus:border-0 active:border-0 focus:outline-none w-full dark:bg-surfaceColor dark:text-textColor"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Empty state */}
          {(!pastures || pastures.length === 0) ? (
            <EmptyPastureState onAddPasture={handleAddPasture} />
          ) : (
            /* Table */
            <PasturesTable
              pastures={currentRecords}
              onEditPasture={handleEditPasture}
              onDeletePasture={deletePasture}
              totalRecords={filteredPastures.length}
              currentPage={currentPage}
              recordsPerPage={recordsPerPage}
              onPageChange={setCurrentPage}
              onAddPasture={handleAddPasture}
              hasFilters={hasActiveFilters}
            />
          )}
        </>
      </WithLoadingAndError>
      
      {/* Form Modal */}
      <PastureFormModal
        isOpen={isFormModalOpen}
        onClose={handleCloseModal}
        onSubmit={handleFormSubmit}
        editId={editId}
        initialValues={getInitialValues()}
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


