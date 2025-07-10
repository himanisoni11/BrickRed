import React, { useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { GetServerSidePropsContext } from 'next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { useMedications } from 'hooks/herdManagement/useMedications';
import ButtonFromTheme from 'components/shared/ButtonFromTheme';
import MedicationsTable from 'components/medications/MedicationsTable';
import MedicationFormModal, { MedicationFormValues } from 'components/medications/MedicationFormModal';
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
    <div className="space-y-4 h-full flex flex-col py-5 px-4 lg:px-8">
      {/* Header section */}
      <PageHeader title="Medications" backUrl={`/teams/${slug}/manage`}>
        <ButtonFromTheme 
          size="md"
          onClick={handleAddMedication}
        >
          + Add New Medication
        </ButtonFromTheme>
      </PageHeader>

      {/* Filters */}
      <div className="bg-white dark:bg-surfaceColor border border-borderColor rounded-[20px] p-4">
        <div className="flex flex-wrap gap-3">
          <div className="flex justify-center items-center h-10 bg-white dark:bg-surfaceColor rounded-md border border-borderColor flex-grow min-w-[200px]">
            <MagnifyingGlassIcon className="h-5 text-center text-gray-400 dark:text-textColor ml-3" />
            <input
              type="search"
              placeholder="Search medications"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="input border-0 input-xs h-full px-3 text-sm placeholder:font-poppins placeholder:text-sm placeholder:dark:text-textColor focus:border-0 active:border-0 focus:outline-none w-full dark:bg-surfaceColor dark:text-textColor"
            />
          </div>
          
          <div className="relative min-w-[200px]">
            <select
              value={typeFilter}
              onChange={e => setTypeFilter(e.target.value)}
              className="px-3 pr-8 py-0 text-sm min-h-[2.5rem] max-h-[2.5rem] w-full bg-backgroundColor dark:bg-surfaceColor border border-borderColor text-textColor dark:text-textColor rounded-md appearance-none leading-tight focus:outline-none"
            >
              <option value="">All Types</option>
              <option value="Vaccine">Vaccine</option>
              <option value="Antibiotic">Antibiotic</option>
              <option value="Parasite Control">Parasite Control</option>
              <option value="Anti-inflammatory">Anti-inflammatory</option>
              <option value="Pain Relief">Pain Relief</option>
              <option value="Vitamin/Mineral">Vitamin/Mineral</option>
              <option value="Other">Other</option>
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
              <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
            </div>
          </div>
          
          <ButtonFromTheme
            size="md"
            outline
            onClick={handleClearFilters}
            disabled={areFiltersAtDefaults()}
            className="h-10"
          >
            Clear Filters
          </ButtonFromTheme>
        </div>
      </div>

      {/* Table */}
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
      