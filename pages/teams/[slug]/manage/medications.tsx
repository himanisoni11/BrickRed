import React, { useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { GetServerSidePropsContext } from 'next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { useMedications } from 'hooks/herdManagement/useMedications';
import ButtonFromTheme from 'components/shared/ButtonFromTheme';
import MedicationsTable from 'components/medications/MedicationsTable';
import MedicationFormModal, { MedicationFormValues } from 'components/medications/MedicationFormModal';
import MedicationFilters from 'components/medications/MedicationFilters';
import { FormikHelpers } from 'formik';
import { MagnifyingGlassIcon } from '@heroicons/react/24/outline';
import PageHeader from 'components/shared/PageHeader';

export default function MedicationsPage() {
  const { query } = useRouter();
  const slug = query.slug as string;

  // Use hooks
  const { medications = [], isLoading, isError, createMedication, updateMedication, deleteMedication, mutate } = useMedications(slug);

  // State management
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [recordsPerPage] = useState(10);
  
  // Format date for display
  const formatDate = (dateString: string) => {
    if (!dateString) return '';
    return new Date(dateString).toLocaleDateString();
  };

  // Filters disabled if no medications
  const filtersDisabled = medications.length === 0;

  // Filter medications based on search term and type filter
  const filteredMedications = medications ? medications.filter(med => {
    const matchesSearch = !searchTerm || 
      med.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (med.supplier && med.supplier.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (med.notes && med.notes.toLowerCase().includes(searchTerm.toLowerCase()));
      
    const matchesType = !typeFilter || med.type === typeFilter;
    
    return matchesSearch && matchesType;
  }) : [];

  // Pagination
  const indexOfLastRecord = currentPage * recordsPerPage;
  const indexOfFirstRecord = indexOfLastRecord - recordsPerPage;
  const currentRecords = filteredMedications.slice(indexOfFirstRecord, indexOfLastRecord);

  // Get initial values for form based on edit ID
  const getInitialValues = (): MedicationFormValues => {
    if (editId && medications) {
      const med = medications.find(m => m.id === editId);
      if (med) {
        return {
          name: med.name,
          type: med.type,
          dosageForm: med.dosageForm,
          dosageInstructions: med.dosageInstructions,
          withdrawalPeriod: med.withdrawalPeriod || '',
          supplier: med.supplier || '',
          inventory: med.inventory?.toString() || '',
          purchaseDate: med.purchaseDate ? new Date(med.purchaseDate).toISOString().slice(0, 10) : '',
          expirationDate: med.expirationDate ? new Date(med.expirationDate).toISOString().slice(0, 10) : '',
          notes: med.notes || '',
        };
      }
    }
    
    return {
      name: '',
      type: '',
      dosageForm: '',
      dosageInstructions: '',
      withdrawalPeriod: '',
      supplier: '',
      inventory: '',
      purchaseDate: '',
      expirationDate: '',
      notes: '',
    };
  };

  // Handle form submission
  const handleFormSubmit = async (values: MedicationFormValues, { resetForm, setSubmitting }: FormikHelpers<MedicationFormValues>) => {
    try {
      const payload = {
        name: values.name,
        type: values.type,
        dosageForm: values.dosageForm,
        dosageInstructions: values.dosageInstructions,
        withdrawalPeriod: values.withdrawalPeriod || undefined,
        supplier: values.supplier || undefined,
        inventory: values.inventory ? parseInt(values.inventory) : undefined,
        purchaseDate: values.purchaseDate ? new Date(values.purchaseDate).toISOString() : undefined,
        expirationDate: values.expirationDate ? new Date(values.expirationDate).toISOString() : undefined,
        notes: values.notes || undefined,
      };
      
      if (editId) {
        await updateMedication({ ...payload, id: editId });
        setEditId(null);
      } else {
        await createMedication(payload);
      }
      
      resetForm();
      setIsFormModalOpen(false);
      mutate(); // Refresh data
    } catch (error) {
      console.error('Error saving medication:', error);
      alert(`Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setSubmitting(false);
    }
  };

  // Handler functions
  const handleAddMedication = () => {
    setEditId(null);
    setIsFormModalOpen(true);
  };

  const handleEditMedication = (id: string) => {
    setEditId(id);
    setIsFormModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsFormModalOpen(false);
    setEditId(null);
  };

  const handleClearFilters = () => {
    setSearchTerm('');
    setTypeFilter('');
    setCurrentPage(1);
  };

  // Check if all filters are at their default values
  const areFiltersAtDefaults = () => {
    return (
      searchTerm === '' &&
      typeFilter === ''
    );
  };

  // Loading states
  if (isLoading) return (
    <div className="flex justify-center items-center p-8 text-textColor h-screen">
      <div className="animate-pulse">Loading medications...</div>
    </div>
  );
  
  if (isError) return (
    <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 p-4 rounded-md mx-8 my-4">
      Error loading medications
    </div>
  );

  return (
    <div className="space-y-3 sm:space-y-4 h-full flex flex-col py-4 sm:py-5 px-3 sm:px-4 lg:px-8">
      {/* Header section */}
      <PageHeader title="Medications" backUrl={`/teams/${slug}/manage`}>
        <ButtonFromTheme 
          size="md"
          onClick={handleAddMedication}
          className="text-sm px-3 sm:px-4"
        >
          <span className="hidden sm:inline">+ Add New Medication</span>
          <span className="sm:hidden">+ Add</span>
        </ButtonFromTheme>
      </PageHeader>

      {/* Filters */}
      <div className="bg-white dark:bg-surfaceColor border border-borderColor rounded-lg sm:rounded-[20px] p-3 sm:p-4">
        <MedicationFilters
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          typeFilter={typeFilter}
          onTypeFilterChange={setTypeFilter}
          onClearFilters={handleClearFilters}
          clearFiltersDisabled={areFiltersAtDefaults()}
          filtersDisabled={filtersDisabled}
        />
      </div>

      {/* Table */}
      <div className="overflow-x-auto -mx-1 sm:-mx-4 lg:mx-0">
        <MedicationsTable
          medications={currentRecords}
          onEditMedication={handleEditMedication}
          onDeleteMedication={deleteMedication}
          formatDate={formatDate}
          totalRecords={filteredMedications.length}
          currentPage={currentPage}
          recordsPerPage={recordsPerPage}
          onPageChange={setCurrentPage}
          onAddMedication={handleAddMedication}
        />
      </div>
      
      {/* Form Modal */}
      <MedicationFormModal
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
