import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { useBreedingRecords } from 'hooks/herdManagement/useBreedingRecords';
import useAnimals from 'hooks/herdManagement/useAnimals';
import ButtonFromTheme from 'components/shared/ButtonFromTheme';
import BreedingRecordsTable from 'components/breeding/BreedingRecordsTable';
import BreedingRecordFormModal, { BreedingRecordFormValues } from 'components/breeding/BreedingRecordFormModal';
import { FormikHelpers } from 'formik';
import { MagnifyingGlassIcon } from '@heroicons/react/24/outline';
import PageHeader from 'components/shared/PageHeader';
import { GetServerSidePropsContext } from 'next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import EmptyBreedingRecordState from 'components/breeding/EmptyBreedingRecordState';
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
      <div className="bg-white dark:bg-surfaceColor border border-borderColor rounded-[20px] p-4">
        <div className="flex flex-wrap gap-3">
          <div className="flex justify-center items-center h-10 bg-white dark:bg-surfaceColor rounded-md border border-borderColor flex-grow min-w-[200px]">
            <MagnifyingGlassIcon className="h-5 text-center text-gray-400 dark:text-textColor ml-3" />
            <input
              type="search"
              placeholder="Search breeding records"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="input border-0 input-xs h-full px-3 text-sm placeholder:font-poppins placeholder:text-sm placeholder:dark:text-textColor focus:border-0 active:border-0 focus:outline-none w-full dark:bg-surfaceColor dark:text-textColor"
            />
          </div>
          
          <div className="relative min-w-[200px]">
            <select
              value={damFilter}
              onChange={e => setDamFilter(e.target.value)}
              className="px-3 pr-8 py-0 text-sm min-h-[2.5rem] max-h-[2.5rem] w-full bg-backgroundColor dark:bg-surfaceColor border border-borderColor text-textColor dark:text-textColor rounded-md appearance-none leading-tight focus:outline-none"
            >
              <option value="">All Dams</option>
              {femaleAnimals.map(animal => (
                <option key={animal.id} value={animal.id}>
                  {animal.tagNumber} {animal.name ? `(${animal.name})` : ''}
                </option>
              ))}
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
              <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
            </div>
          </div>
          
          <div className="relative min-w-[200px]">
            <select
              value={sireFilter}
              onChange={e => setSireFilter(e.target.value)}
              className="px-3 pr-8 py-0 text-sm min-h-[2.5rem] max-h-[2.5rem] w-full bg-backgroundColor dark:bg-surfaceColor border border-borderColor text-textColor dark:text-textColor rounded-md appearance-none leading-tight focus:outline-none"
            >
              <option value="">All Sires</option>
              {maleAnimals.map(animal => (
                <option key={animal.id} value={animal.id}>
                  {animal.tagNumber} {animal.name ? `(${animal.name})` : ''}
                </option>
              ))}
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
              <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
            </div>
          </div>
          
          <div className="relative min-w-[150px]">
            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              className="px-3 pr-8 py-0 text-sm min-h-[2.5rem] max-h-[2.5rem] w-full bg-backgroundColor dark:bg-surfaceColor border border-borderColor text-textColor dark:text-textColor rounded-md appearance-none leading-tight focus:outline-none"
            >
              <option value="">All Statuses</option>
              <option value="Confirmed">Confirmed</option>
              <option value="Open">Open (Not Pregnant)</option>
              <option value="Suspected">Suspected</option>
              <option value="Recheck">Needs Recheck</option>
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