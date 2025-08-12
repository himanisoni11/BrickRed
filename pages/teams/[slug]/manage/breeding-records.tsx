import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { useBreedingRecords } from 'hooks/herdManagement/useBreedingRecords';
import useAnimals from 'hooks/herdManagement/useAnimals';
import ButtonFromTheme from 'components/shared/ButtonFromTheme';
import BreedingRecordsTable from 'components/breeding/BreedingRecordsTable';
import BreedingRecordFormModal, { BreedingRecordFormValues } from 'components/breeding/BreedingRecordFormModal';
import BreedingRecordFilters from 'components/breeding/BreedingRecordFilters';
import EmptyBreedingRecordState from 'components/breeding/EmptyBreedingRecordState';
import { FormikHelpers } from 'formik';
import { MagnifyingGlassIcon } from '@heroicons/react/24/outline';
import PageHeader from 'components/shared/PageHeader';
import { GetServerSidePropsContext } from 'next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';

import { Loading } from 'components/shared';

export default function BreedingRecordsPage() {
  const { query } = useRouter();
  const slug = query.slug as string;

  // Use hooks
  const { breedingRecords = [], isLoading, isError, createBreedingRecord, updateBreedingRecord, deleteBreedingRecord, mutate } = useBreedingRecords(slug);
  const { animals = [], isLoading: animalsLoading } = useAnimals(slug);

  // State management
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [damFilter, setDamFilter] = useState('');
  const [sireFilter, setSireFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [recordsPerPage] = useState(10);
  
  // Format date for display
  const formatDate = (dateString: string) => {
    if (!dateString) return '';
    return new Date(dateString).toLocaleDateString();
  };

  // Filter breeding records
  const filteredRecords = breedingRecords ? breedingRecords.filter(record => {
    // Helper function to get animal info
    const getAnimalName = (id: string) => {
      const animal = animals.find(a => a.id === id);
      return animal ? `${animal.tagNumber} ${animal.name || ''}`.toLowerCase() : '';
    };
    
    const damName = getAnimalName(record.cowId);
    const sireName = getAnimalName(record.sireId);
    
    const matchesSearch = !searchTerm || 
      damName.includes(searchTerm.toLowerCase()) ||
      sireName.includes(searchTerm.toLowerCase()) ||
      (record.notes && record.notes.toLowerCase().includes(searchTerm.toLowerCase()));
      
    const matchesDam = !damFilter || record.cowId === damFilter;
    const matchesSire = !sireFilter || record.sireId === sireFilter;
    const matchesStatus = !statusFilter || record.pregnancyStatus === statusFilter;
    
    return matchesSearch && matchesDam && matchesSire && matchesStatus;
  }) : [];

  // Pagination
  const indexOfLastRecord = currentPage * recordsPerPage;
  const indexOfFirstRecord = indexOfLastRecord - recordsPerPage;
  const currentRecords = filteredRecords.slice(indexOfFirstRecord, indexOfLastRecord);

  // Get initial values for form based on edit ID
  const getInitialValues = (): BreedingRecordFormValues => {
    if (editId && breedingRecords) {
      const record = breedingRecords.find(r => r.id === editId);
      if (record) {
        return {
          cowId: record.cowId,
          sireId: record.sireId,
          breedingDate: record.breedingDate ? new Date(record.breedingDate).toISOString().slice(0, 10) : '',
          breedingType: record.breedingType,
          pregnancyCheckDate: record.pregnancyCheckDate ? new Date(record.pregnancyCheckDate).toISOString().slice(0, 10) : '',
          pregnancyStatus: record.pregnancyStatus || '',
          expectedCalvingDate: record.expectedCalvingDate ? new Date(record.expectedCalvingDate).toISOString().slice(0, 10) : '',
          calvingDate: record.calvingDate ? new Date(record.calvingDate).toISOString().slice(0, 10) : '',
          calfId: record.calfId || '',
          notes: record.notes || '',
        };
      }
    }
    
    return {
      cowId: '',
      sireId: '',
      breedingDate: new Date().toISOString().slice(0, 10),
      breedingType: '',
      pregnancyCheckDate: '',
      pregnancyStatus: '',
      expectedCalvingDate: '',
      calvingDate: '',
      calfId: '',
      notes: '',
    };
  };

  // Handle form submission
  const handleFormSubmit = async (values: BreedingRecordFormValues, { resetForm, setSubmitting }: FormikHelpers<BreedingRecordFormValues>) => {
    try {
      const payload = {
        cowId: values.cowId,
        sireId: values.sireId,
        breedingDate: new Date(values.breedingDate).toISOString(),
        breedingType: values.breedingType,
        pregnancyCheckDate: values.pregnancyCheckDate ? new Date(values.pregnancyCheckDate).toISOString() : undefined,
        pregnancyStatus: values.pregnancyStatus || undefined,
        expectedCalvingDate: values.expectedCalvingDate ? new Date(values.expectedCalvingDate).toISOString() : undefined,
        calvingDate: values.calvingDate ? new Date(values.calvingDate).toISOString() : undefined,
        calfId: values.calfId || undefined,
        notes: values.notes || undefined,
      };
      
      if (editId) {
        await updateBreedingRecord({ ...payload, id: editId });
        setEditId(null);
      } else {
        await createBreedingRecord(payload);
      }
      
      resetForm();
      setIsFormModalOpen(false);
      mutate(); // Refresh data
    } catch (error) {
      console.error('Error saving breeding record:', error);
      alert(`Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setSubmitting(false);
    }
  };

  // Handler functions
  const handleAddBreedingRecord = () => {
    setEditId(null);
    setIsFormModalOpen(true);
  };

  const handleEditBreedingRecord = (id: string) => {
    setEditId(id);
    setIsFormModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsFormModalOpen(false);
    setEditId(null);
  };

  const handleClearFilters = () => {
    setSearchTerm('');
    setDamFilter('');
    setSireFilter('');
    setStatusFilter('');
    setCurrentPage(1);
  };

  // Loading states
  if (isLoading || animalsLoading) return <Loading />;
  
  if (isError) return (
    <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 p-4 rounded-md mx-8 my-4">
      Error loading breeding records
    </div>
  );

  // Filter for female and male animals
  const femaleAnimals = animals.filter(animal => animal.sex === 'Female');
  const maleAnimals = animals.filter(animal => animal.sex === 'Male');

  // Check if any filters are active (non-default values)
  const hasActiveFilters = !!searchTerm || !!damFilter || !!sireFilter || !!statusFilter;

  return (
    <div className="space-y-4 h-full flex flex-col py-5 px-4 lg:px-8">
      {/* Header section */}
      <PageHeader title="Breeding Records" backUrl={`/teams/${slug}/manage`}>
        <ButtonFromTheme 
          size="md"
          onClick={handleAddBreedingRecord}
        >
          + Add Breeding Record
        </ButtonFromTheme>
      </PageHeader>

      {/* Filters */}
      <BreedingRecordFilters
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        damFilter={damFilter}
        onDamFilterChange={setDamFilter}
        sireFilter={sireFilter}
        onSireFilterChange={setSireFilter}
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
        femaleAnimals={femaleAnimals}
        maleAnimals={maleAnimals}
        onClearFilters={handleClearFilters}
        clearFiltersDisabled={!hasActiveFilters}
        filtersDisabled={filteredRecords.length === 0}
      />

      {/* Table */}
      <div className="overflow-x-auto -mx-4 sm:mx-0">
        <BreedingRecordsTable
          breedingRecords={currentRecords}
          onEditBreedingRecord={handleEditBreedingRecord}
          onDeleteBreedingRecord={deleteBreedingRecord}
          formatDate={formatDate}
          totalRecords={filteredRecords.length}
          currentPage={currentPage}
          recordsPerPage={recordsPerPage}
          onPageChange={setCurrentPage}
          onAddBreedingRecord={handleAddBreedingRecord}
          hasFilters={hasActiveFilters}
        />
      </div>
      
      {/* Form Modal */}
      <BreedingRecordFormModal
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