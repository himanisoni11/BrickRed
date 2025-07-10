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

  return (
    <div className="space-y-4 h-full flex flex-col py-5 px-4 lg:px-8">
      {/* Header section */}
      <PageHeader title="Weight Records" backUrl={`/teams/${slug}/manage`}>
        <ButtonFromTheme 
          size="md"
          onClick={handleAddWeightRecord}
        >
          + Add Weight Record
        </ButtonFromTheme>
      </PageHeader>

      {/* Filters */}
      <div className="bg-white dark:bg-surfaceColor border border-borderColor rounded-[20px] p-4">
        <div className="flex flex-wrap gap-3">
          <div className="flex justify-center items-center h-10 bg-white dark:bg-surfaceColor rounded-md border border-borderColor flex-grow min-w-[200px]">
            <MagnifyingGlassIcon className="h-5 text-center text-gray-400 dark:text-textColor ml-3" />
            <input
              type="search"
              placeholder="Search by animal or notes"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="input border-0 input-xs h-full px-3 text-sm placeholder:font-poppins placeholder:text-sm placeholder:dark:text-textColor focus:border-0 active:border-0 focus:outline-none w-full dark:bg-surfaceColor dark:text-textColor"
            />
          </div>
          
          <div className="relative min-w-[200px]">
            <select
              value={animalFilter}
              onChange={e => setAnimalFilter(e.target.value)}
              className="px-3 pr-8 py-0 text-sm min-h-[2.5rem] max-h-[2.5rem] w-full bg-backgroundColor dark:bg-surfaceColor border border-borderColor text-textColor dark:text-textColor rounded-md appearance-none leading-tight focus:outline-none"
            >
              <option value="">All Animals</option>
              {animals.map(animal => (
                <option key={animal.id} value={animal.id}>
                  {animal.tagNumber} {animal.name ? `(${animal.name})` : ''}
                </option>
              ))}
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
              <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
            </div>
          </div>
          
          <ButtonFromTheme
            size="md"
            outline
            onClick={handleClearFilters}
            className="h-10"
            disabled={!hasActiveFilters}
          >
            Clear Filters
          </ButtonFromTheme>
        </div>
      </div>

      {/* Table */}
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