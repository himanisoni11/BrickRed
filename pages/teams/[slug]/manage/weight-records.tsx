import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { GetServerSidePropsContext } from 'next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { useWeightRecords } from 'hooks/herdManagement/useWeightRecords';
import useAnimals from 'hooks/herdManagement/useAnimals';
import ButtonFromTheme from 'components/shared/ButtonFromTheme';
import WeightRecordsTable from 'components/weightRecords/WeightRecordsTable';
import WeightRecordFormModal, { WeightRecordFormValues } from 'components/weightRecords/WeightRecordFormModal';
import WeightRecordFilters from 'components/weightRecords/WeightRecordFilters';
import { FormikHelpers } from 'formik';
import { MagnifyingGlassIcon } from '@heroicons/react/24/outline';
import PageHeader from 'components/shared/PageHeader';
import EmptyWeightRecordState from 'components/weightRecords/EmptyWeightRecordState';
import { Loading } from 'components/shared';

export default function WeightRecordsPage() {
  const { query } = useRouter();
  const slug = query.slug as string;

  // Use hooks
  const { weightRecords = [], isLoading, isError, createWeightRecord, updateWeightRecord, deleteWeightRecord, mutate } = useWeightRecords(slug);
  const { animals = [], isLoading: animalsLoading } = useAnimals(slug);

  // State management
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [animalFilter, setAnimalFilter] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [recordsPerPage] = useState(10);
  
  // Format date for display
  const formatDate = (dateString: string) => {
    if (!dateString) return '';
    return new Date(dateString).toLocaleDateString();
  };

  // Filter weight records based on search term and animal filter
  const filteredRecords = weightRecords ? weightRecords.filter(record => {
    const animal = animals.find(a => a.id === record.animalId) || record.animal;
    const animalName = animal ? `${animal.tagNumber} ${animal.name || ''}`.toLowerCase() : '';
    
    const matchesSearch = !searchTerm || 
      animalName.includes(searchTerm.toLowerCase()) ||
      (record.notes && record.notes.toLowerCase().includes(searchTerm.toLowerCase()));
      
    const matchesAnimal = !animalFilter || record.animalId === animalFilter;
    
    return matchesSearch && matchesAnimal;
  }) : [];

  // Pagination
  const indexOfLastRecord = currentPage * recordsPerPage;
  const indexOfFirstRecord = indexOfLastRecord - recordsPerPage;
  const currentRecords = filteredRecords.slice(indexOfFirstRecord, indexOfLastRecord);

  // Get initial values for form based on edit ID
  const getInitialValues = (): WeightRecordFormValues => {
    if (editId && weightRecords) {
      const record = weightRecords.find(r => r.id === editId);
      if (record) {
        return {
          animalId: record.animalId,
          recordDate: record.recordDate ? new Date(record.recordDate).toISOString().slice(0, 10) : '',
          weightLbs: record.weightLbs.toString(),
          notes: record.notes || '',
        };
      }
    }
    
    return {
      animalId: '',
      recordDate: new Date().toISOString().slice(0, 10),
      weightLbs: '',
      notes: '',
    };
  };

  // Handle form submission
  const handleFormSubmit = async (values: WeightRecordFormValues, { resetForm, setSubmitting }: FormikHelpers<WeightRecordFormValues>) => {
    try {
      const payload = {
        animalId: values.animalId,
        recordDate: new Date(values.recordDate).toISOString(),
        weightLbs: parseFloat(values.weightLbs),
        notes: values.notes || undefined,
      };
      
      if (editId) {
        await updateWeightRecord({ ...payload, id: editId });
        setEditId(null);
      } else {
        await createWeightRecord(payload);
      }
      
      resetForm();
      setIsFormModalOpen(false);
      mutate(); // Refresh data
    } catch (error) {
      console.error('Error saving weight record:', error);
      alert(`Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setSubmitting(false);
    }
  };

  // Handler functions
  const handleAddWeightRecord = () => {
    setEditId(null);
    setIsFormModalOpen(true);
  };

  const handleEditWeightRecord = (id: string) => {
    setEditId(id);
    setIsFormModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsFormModalOpen(false);
    setEditId(null);
  };

  const handleClearFilters = () => {
    setSearchTerm('');
    setAnimalFilter('');
    setCurrentPage(1);
  };

  // Loading states
  if (isLoading || animalsLoading) return <Loading />;
  
  if (isError) return (
    <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 p-4 rounded-md mx-8 my-4">
      Error loading weight records
    </div>
  );

  // Check if any filters are active (non-default values)
  const hasActiveFilters = !!searchTerm || !!animalFilter;

  // Filters disabled if no weight records or no animals
  const filtersDisabled = weightRecords.length === 0 || animals.length === 0;

  return (
    <div className="space-y-3 sm:space-y-4 h-full flex flex-col py-4 sm:py-5 px-3 sm:px-4 lg:px-8">
      {/* Header section */}
      <PageHeader title="Weight Records" backUrl={`/teams/${slug}/manage`}>
        <ButtonFromTheme 
          size="md"
          onClick={handleAddWeightRecord}
          className="text-sm px-3 sm:px-4"
        >
          <span className="hidden sm:inline">+ Add Weight Record</span>
          <span className="sm:hidden">+ Add</span>
        </ButtonFromTheme>
      </PageHeader>

      {/* Filters */}
      <div className="bg-white dark:bg-surfaceColor border border-borderColor rounded-lg sm:rounded-[20px] p-3 sm:p-4">
        <WeightRecordFilters
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          animalFilter={animalFilter}
          onAnimalFilterChange={setAnimalFilter}
          animals={animals}
          onClearFilters={handleClearFilters}
          clearFiltersDisabled={!hasActiveFilters}
          filtersDisabled={filtersDisabled}
        />
      </div>

      {/* Table */}
      <div className="overflow-x-auto -mx-1 sm:-mx-4 lg:mx-0">
        <WeightRecordsTable
          weightRecords={currentRecords}
          onEditWeightRecord={handleEditWeightRecord}
          onDeleteWeightRecord={deleteWeightRecord}
          formatDate={formatDate}
          totalRecords={filteredRecords.length}
          currentPage={currentPage}
          recordsPerPage={recordsPerPage}
          onPageChange={setCurrentPage}
          onAddWeightRecord={handleAddWeightRecord}
          hasFilters={hasActiveFilters}
        />
      </div>
      
      {/* Form Modal */}
      <WeightRecordFormModal
        isOpen={isFormModalOpen}
        onClose={handleCloseModal}
        onSubmit={handleFormSubmit}
        editId={editId}
        initialValues={getInitialValues()}
        animals={animals}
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