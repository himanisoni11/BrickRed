import React, { useState } from 'react';
import { useRouter } from 'next/router';
import { GetServerSidePropsContext } from 'next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { usePastures } from 'hooks/herdManagement/usePastures';
import ButtonFromTheme from 'components/shared/ButtonFromTheme';
import PasturesTable from 'components/pasture/PasturesTable';
import PastureFormModal, {
  PastureFormValues,
} from 'components/pasture/PastureFormModal';
import PastureFilters from 'components/pasture/PastureFilters';
import { FormikHelpers } from 'formik';
import { MagnifyingGlassIcon } from '@heroicons/react/24/outline';
import PageHeader from 'components/shared/PageHeader';
import EmptyPastureState from 'components/pasture/EmptyPastureState';
import WithLoadingAndError from 'components/shared/WithLoadingAndError';
import { useAllLocationZones } from '@/components/teamDashboard/liveMonitoring/hooks';

export default function PasturesPage() {
  const { query } = useRouter();
  const slug = query.slug as string;

  // Use hooks
  const {
    pastures = [],
    isLoading,
    isError,
    error,
    createPasture,
    updatePasture,
    deletePasture,
    mutate,
    downloadPasturePdf,
  } = usePastures(slug);
  const { allZones = [] } = useAllLocationZones(slug);

  // State management
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [recordsPerPage] = useState(10);
  const [selectedZoneId, setSelectedZoneId] = useState('');

  // Filter pastures based on search term and selected zone
  const filteredPastures = pastures
    ? pastures.filter((pasture) => {
        const matchesSearch =
          !searchTerm ||
          pasture.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          (pasture.description &&
            pasture.description
              .toLowerCase()
              .includes(searchTerm.toLowerCase())) ||
          (pasture.location &&
            pasture.location.toLowerCase().includes(searchTerm.toLowerCase()));

        const matchesZone =
          !selectedZoneId || pasture.zoneId === selectedZoneId;

        return matchesSearch && matchesZone;
      })
    : [];

  // Add zone name to each pasture for table display
  const pasturesWithZoneName = filteredPastures.map((pasture) => {
    const zone = allZones.find((z) => z.id === pasture.zoneId);
    return { ...pasture, zoneName: zone ? zone.name : '-' };
  });

  // Pagination
  const indexOfLastRecord = currentPage * recordsPerPage;
  const indexOfFirstRecord = indexOfLastRecord - recordsPerPage;
  const currentRecords = filteredPastures.slice(
    indexOfFirstRecord,
    indexOfLastRecord
  );

  // Get initial values for form based on edit ID
  const getInitialValues = (): PastureFormValues => {
    if (editId && pastures) {
      const pasture = pastures.find((p) => p.id === editId);
      if (pasture) {
        return {
          name: pasture.name,
          description: pasture.description || '',
          acreage: pasture.sizeAcres?.toString() || '',
          location: pasture.location || '',
          currentCapacity: pasture.currentCapacity?.toString() || '',
          maxCapacity: pasture.maxCapacity?.toString() || '',
          notes: pasture.notes || '',
          zoneId: pasture.zoneId || '',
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
      zoneId: '',
    };
  };

  // Handle form submission
  const handleFormSubmit = async (
    values: PastureFormValues,
    { resetForm, setSubmitting }: FormikHelpers<PastureFormValues>
  ) => {
    try {
      const payload = {
        name: values.name,
        description: values.description || undefined,
        sizeAcres: values.acreage ? parseFloat(values.acreage) : undefined, // <-- use sizeAcres instead of acreage
        location: values.location || undefined,
        currentCapacity: values.currentCapacity
          ? parseInt(values.currentCapacity)
          : undefined,
        maxCapacity: values.maxCapacity
          ? parseInt(values.maxCapacity)
          : undefined,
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
      alert(
        `Error: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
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

  const handleDeletePasture = async (id: string) => {
    try {
      await deletePasture(id);
      mutate();
    } catch (error) {
      console.error('Error deleting pasture:', error);
      alert(
        `Error: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  };

  const handleCloseModal = () => {
    setIsFormModalOpen(false);
    setEditId(null);
  };

  const handleClearFilters = () => {
    setSearchTerm('');
    setSelectedZoneId(''); // <-- Clear zone filter as well
    setCurrentPage(1);
  };

  // Check if any filters are active (non-default values)
  const hasActiveFilters = !!searchTerm || !!selectedZoneId;

  // Filters disabled if no pastures
  const filtersDisabled = pastures.length === 0;

  return (
    <div className="space-y-3 sm:space-y-4 h-full flex flex-col py-4 sm:py-5 px-3 sm:px-4 lg:px-8">
      {/* Header section */}
      <PageHeader title="Pastures" backUrl={`/teams/${slug}/manage`}>
        <ButtonFromTheme
          size="md"
          onClick={handleAddPasture}
          className="text-sm px-3 sm:px-4"
        >
          <span className="hidden sm:inline">+ Add New Pasture</span>
          <span className="sm:hidden">+ Add</span>
        </ButtonFromTheme>
      </PageHeader>

      {/* Filters */}
      <div className="bg-white dark:bg-surfaceColor border border-borderColor rounded-lg sm:rounded-[20px] p-3 sm:p-4">
        <PastureFilters
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          onClearFilters={handleClearFilters}
          clearFiltersDisabled={!hasActiveFilters}
          filtersDisabled={filtersDisabled}
          zoneOptions={allZones.map((z) => ({ id: z.id, name: z.name }))}
          selectedZoneId={selectedZoneId}
          onZoneChange={setSelectedZoneId}
        />
      </div>

      {/* Table Section*/}
      <div className="overflow-x-auto -mx-1 sm:-mx-4 lg:mx-0">
        <PasturesTable
          pastures={pasturesWithZoneName}
          onEditPasture={handleEditPasture}
          onDeletePasture={handleDeletePasture}
          totalRecords={filteredPastures.length}
          currentPage={currentPage}
          recordsPerPage={recordsPerPage}
          onPageChange={setCurrentPage}
          onAddPasture={handleAddPasture}
          hasFilters={hasActiveFilters}
          downloadPasturePdf={downloadPasturePdf}
        />
      </div>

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
