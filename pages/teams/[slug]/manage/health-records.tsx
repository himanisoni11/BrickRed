import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { GetServerSidePropsContext } from 'next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { useHealthRecords } from 'hooks/herdManagement/useHealthRecords';
import useAnimals from 'hooks/herdManagement/useAnimals';
import { useMedications } from 'hooks/herdManagement/useMedications';
import ButtonFromTheme from 'components/shared/ButtonFromTheme';
import HealthRecordsTable from 'components/health/HealthRecordsTable';
import HealthRecordFormModal, { HealthRecordFormValues } from 'components/health/HealthRecordFormModal';
import HealthRecordFilters from 'components/health/HealthRecordFilters';
import { FormikHelpers } from 'formik';
import { MagnifyingGlassIcon } from '@heroicons/react/24/outline';
import PageHeader from 'components/shared/PageHeader';
import EmptyHealthRecordState from 'components/health/EmptyHealthRecordState';
import { Loading } from 'components/shared';

export default function HealthRecordsPage() {
  const { query } = useRouter();
  const slug = query.slug as string;

  // Use hooks
  const { healthRecords = [], isLoading, isError, createHealthRecord, updateHealthRecord, deleteHealthRecord, mutate } = useHealthRecords(slug);
  const { animals = [], isLoading: animalsLoading } = useAnimals(slug);
  const { medications = [], isLoading: medsLoading } = useMedications(slug);

  // State management
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [animalFilter, setAnimalFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [recordsPerPage] = useState(10);
  
  // Format date for display
  const formatDate = (dateString: string) => {
    if (!dateString) return '';
    return new Date(dateString).toLocaleDateString();
  };

  // Filter health records
  const filteredRecords = healthRecords ? healthRecords.filter(record => {
    const animal = animals.find(a => a.id === record.animalId);
    const animalName = animal ? `${animal.tagNumber} ${animal.name || ''}`.toLowerCase() : '';

    const matchesSearch = !searchTerm ||
      animalName.includes(searchTerm.toLowerCase()) ||
      (record.description || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (record.treatmentGiven && record.treatmentGiven.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesAnimal = !animalFilter || record.animalId === animalFilter;
    const matchesType = !typeFilter || record.recordType === typeFilter;

    return matchesSearch && matchesAnimal && matchesType;
  }) : [];

  // Sort records by date (newest first)
  const sortedRecords = [...filteredRecords].sort((a, b) => {
    return new Date(b.date).getTime() - new Date(a.date).getTime();
  });

  // Pagination
  const indexOfLastRecord = currentPage * recordsPerPage;
  const indexOfFirstRecord = indexOfLastRecord - recordsPerPage;
  const currentRecords = sortedRecords.slice(indexOfFirstRecord, indexOfLastRecord);

  // Get initial values for form based on edit ID
  const getInitialValues = (): HealthRecordFormValues => {
    if (editId && healthRecords) {
      const record = healthRecords.find(r => r.id === editId);
      if (record) {
        return {
          animalId: record.animalId,
          date: record.date ? new Date(record.date).toISOString().slice(0, 10) : '',
          recordType: record.recordType,
          description: record.description || '',
          treatmentGiven: record.treatmentGiven || '',
          medication: record.medication || '',
          dosage: record.dosage || '',
          performedBy: record.performedBy || '',
          outcome: record.outcome || '',
          followUpDate: record.followUpDate ? new Date(record.followUpDate).toISOString().slice(0, 10) : '',
          notes: record.notes || '',
        };
      }
    }
    
    return {
      animalId: '',
      date: new Date().toISOString().slice(0, 10),
      recordType: '',
      description: '',
      treatmentGiven: '',
      medication: '',
      dosage: '',
      performedBy: '',
      outcome: '',
      followUpDate: '',
      notes: '',
    };
  };

  // Handle form submission
  const handleFormSubmit = async (values: HealthRecordFormValues, { resetForm, setSubmitting }: FormikHelpers<HealthRecordFormValues>) => {
    try {
      const payload = {
        animalId: values.animalId,
        date: new Date(values.date).toISOString(),
        recordType: values.recordType,
        description: values.description,
        treatmentGiven: values.treatmentGiven || undefined,
        medication: values.medication || undefined,
        dosage: values.dosage || undefined,
        performedBy: values.performedBy || undefined,
        outcome: values.outcome || undefined,
        followUpDate: values.followUpDate ? new Date(values.followUpDate).toISOString() : undefined,
        notes: values.notes || undefined,
      };
      
      if (editId) {
        await updateHealthRecord({ ...payload, id: editId });
        setEditId(null);
      } else {
        await createHealthRecord(payload);
      }
      
      resetForm();
      setIsFormModalOpen(false);
      mutate(); // Refresh data
    } catch (error) {
      console.error('Error saving health record:', error);
      alert(`Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setSubmitting(false);
    }
  };

  // Handler functions
  const handleAddHealthRecord = () => {
    setEditId(null);
    setIsFormModalOpen(true);
  };

  const handleEditHealthRecord = (id: string) => {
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
    setTypeFilter('');
    setCurrentPage(1);
  };

  // Filters disabled if no health records, no animals, or no medications
  const filtersDisabled = healthRecords.length === 0 || animals.length === 0 || medications.length === 0;

  // Loading states
  if (isLoading || animalsLoading || medsLoading) return <Loading />;
  
  if (isError) return (
    <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 p-4 rounded-md mx-8 my-4">
      Error loading health records
    </div>
  );

  // Check if any filters are active (non-default values)
  const hasActiveFilters = !!searchTerm || !!animalFilter || !!typeFilter;

  return (
    <div className="space-y-4 h-full flex flex-col py-5 px-4 lg:px-8">
      {/* Header section */}
      <PageHeader title="Health Records" backUrl={`/teams/${slug}/manage`}>
        <ButtonFromTheme 
          size="md"
          onClick={handleAddHealthRecord}
        >
          + Add Health Record
        </ButtonFromTheme>
      </PageHeader>

      {/* Filters */}
      <HealthRecordFilters
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        animalFilter={animalFilter}
        onAnimalFilterChange={setAnimalFilter}
        typeFilter={typeFilter}
        onTypeFilterChange={setTypeFilter}
        animals={animals}
        onClearFilters={handleClearFilters}
        clearFiltersDisabled={!hasActiveFilters}
        filtersDisabled={filtersDisabled}
      />

      {/* Table */}
      <div className="overflow-x-auto -mx-4 sm:mx-0">
        <HealthRecordsTable
          healthRecords={currentRecords}
          onEditHealthRecord={handleEditHealthRecord}
          onDeleteHealthRecord={deleteHealthRecord}
          formatDate={formatDate}
          totalRecords={sortedRecords.length}
          currentPage={currentPage}
          recordsPerPage={recordsPerPage}
          onPageChange={setCurrentPage}
          onAddHealthRecord={handleAddHealthRecord}
          hasFilters={hasActiveFilters}
        />
      </div>
      
      {/* Form Modal */}
      <HealthRecordFormModal
        isOpen={isFormModalOpen}
        onClose={handleCloseModal}
        onSubmit={handleFormSubmit}
        editId={editId}
        initialValues={getInitialValues()}
        animals={animals}
        medications={medications}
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