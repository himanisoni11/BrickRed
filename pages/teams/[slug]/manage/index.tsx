import React, { useState } from 'react';
import { useRouter } from 'next/router';
import { GetServerSidePropsContext } from 'next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { useDashboardStats } from 'hooks/herdManagement/useDashboardStats'; // New import
import useColors from 'hooks/useColors';
import StatCard from 'components/dashboard/StatCard';
import SummaryCard from 'components/dashboard/SummaryCard';
import DropdownFilter from 'components/dashboard/DropdownFilter';
import ListCard from 'components/dashboard/ListCard';
import ExtendedListCard from 'components/dashboard/ExtendedListCard';
import { HeartIcon, ArrowDownTrayIcon } from '@heroicons/react/24/outline';
import { Loading } from '@/components/shared';
import PageHeader from 'components/shared/PageHeader';

export default function ManageIndex() {
  const router = useRouter();
  const { slug } = router.query;
  const { primaryColor } = useColors();

  // Replace multiple hooks with a single dashboard stats hook
  const { stats, isLoading } = useDashboardStats(slug as string);

  // Format date for display
  const formatDate = (dateString: string) => {
    if (!dateString) return '';
    return new Date(dateString).toLocaleDateString();
  };

  // Format date for display (top right)
  const formatHeaderDate = () => {
    const now = new Date();
    const day = now.getDate().toString().padStart(2, '0');
    const month = now.toLocaleString('default', { month: 'long' });
    const year = now.getFullYear();
    let hours = now.getHours();
    const minutes = now.getMinutes().toString().padStart(2, '0');
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12 || 12;
    return `Today ${day} ${month} ${year}, ${hours}:${minutes} ${ampm}`;
  };

  // Dropdown state for filtering
  const [filter, setFilter] = useState<string>('ALL'); // <-- Change type to string

  // Loading state
  if (isLoading || !stats) {
    return <Loading />;
  }

  // Dropdown options
  const filterOptions = [
    { value: 'ALL', label: 'All' },
    { value: 'CALVES', label: 'Calves', sub: '(Steer, Heifer)' },
    { value: 'STOCKERS', label: 'Stockers', sub: '(Steer, Heifer)' },
  ];

  // Filtered stats for StatCards
  let filteredStats = stats;
  if (filter === 'CALVES') {
    filteredStats = {
      ...stats,
      animals: {
        ...stats.animals,
        total: stats.animals.byClassification?.CALF || 0,
        activeCount: stats.animals.calvesBreakdown?.active || 0,
        maleCount: stats.animals.calvesBreakdown?.male || 0,
        femaleCount: stats.animals.calvesBreakdown?.female || 0,
      },
    };
  } else if (filter === 'STOCKERS') {
    filteredStats = {
      ...stats,
      animals: {
        ...stats.animals,
        total: stats.animals.byClassification?.STOCKER || 0,
        activeCount: stats.animals.stockersBreakdown?.active || 0,
        maleCount: stats.animals.stockersBreakdown?.male || 0,
        femaleCount: stats.animals.stockersBreakdown?.female || 0,
      },
    };
  }

  // Get recent health activities for ExtendedListCard
  const healthActivities = stats.health.recentHealthEvents
    .slice(0, 6) // Show only the 6 most recent events
    .map((record) => ({
      icon: <HeartIcon className="w-5 h-5 text-headerColor" />,
      title: record.recordType || 'Health Record',
      subtitle: record.description,
      date: formatDate(record.date),
    }));

  // Handler for adding new animal
  const handleAddAnimal = () => {
    router.push(`/teams/${slug}/manage/animals?add=true`);
  };

  // Handlers for stat card clicks
  const handleAnimalsClick = () => {
    router.push(`/teams/${slug}/manage/animals`);
  };

  const handleBreedingClick = () => {
    router.push(`/teams/${slug}/manage/breeding-records`);
  };

  const handleMedicationsClick = () => {
    router.push(`/teams/${slug}/manage/medications`);
  };

  // Handler for export report button
  const handleExportReport = () => {
    // Implement export logic here
    alert('Export Report clicked!');
  };

  return (
    <div className="space-y-3 sm:space-y-4 h-full flex flex-col py-5 sm:py-8 px-3 sm:px-4 lg:pl-8 lg:pr-12">
      {/* Header row with title, filter, date, and export button */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4 mb-3 sm:mb-4">
        <div className="flex items-center gap-3 sm:gap-4 w-full sm:w-auto">
          <div className="flex items-center space-x-2">
            <h2
              style={{
                fontFamily: 'Poppins, sans-serif',
                fontWeight: 600,
                fontSize: '24px',
                lineHeight: '32px',
                textAlign: 'left',
                letterSpacing: '0px',
                color: '#17355D',
                opacity: 1,
                marginBottom: '0px',
                marginTop: '0px',
              }}
              className="font-semibold text-xl sm:text-3xl sm:!text-[32px] sm:!leading-[40px]"
            >
              Herd Management
            </h2>
          </div>
          <div className="hidden sm:block">
            <DropdownFilter
              filter={filter}
              setFilter={setFilter}
              options={filterOptions}
              primaryColor={primaryColor || undefined}
            />
          </div>
        </div>
        <div className="flex-1 hidden lg:block" />
        <div className="flex flex-row items-center justify-between w-full sm:w-auto gap-3 sm:gap-8">
          <span
            className="font-normal text-xs sm:text-sm leading-tight text-left sm:text-right text-[#17355D] opacity-100"
            style={{
              fontFamily: 'Poppins, sans-serif',
            }}
          >
            {formatHeaderDate()}
          </span>
          <button
            className="flex items-center justify-center gap-2 text-headerColor text-xs sm:text-sm font-medium transition w-auto sm:w-44 h-10 sm:h-12 border border-gray-300 rounded-lg bg-white px-3 sm:px-4"
            style={{
              opacity: 1,
              transition: 'border 0.3s ease-out, border-radius 0.3s ease-out',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.border = '1px solid #D5D5D5';
              e.currentTarget.style.borderRadius = '10px';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.border = '1px solid #D5D5D5';
              e.currentTarget.style.borderRadius = '10px';
            }}
            onClick={handleExportReport}
          >
            <ArrowDownTrayIcon className="w-3 h-3 sm:w-4 sm:h-4 text-gray-500 opacity-100 transition" />
            <span
              className="font-normal text-xs sm:text-sm leading-snug text-right text-black opacity-70 inline-block whitespace-nowrap"
              style={{
                fontFamily: 'Poppins, sans-serif',
              }}
            >
              Export Report
            </span>
          </button>
        </div>
      </div>

      {/* Stats Overview - More breathing room on mobile */}
      <div className="flex flex-col gap-3 sm:gap-4 mb-6 sm:mb-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <StatCard
            title="Total Animals"
            value={filteredStats.animals.total}
            description={`${filteredStats.animals.activeCount} active`}
            linkHref={`/teams/${slug}/manage/animals`}
            primaryColor={primaryColor || undefined}
            clickable
            onClick={handleAnimalsClick}
            backgroundColor="#FBE3D6"
            className="w-full h-36 sm:h-48"
          />
          <StatCard
            title="Male/Female"
            value={`${filteredStats.animals.maleCount}/${filteredStats.animals.femaleCount}`}
            description="M/F ratio"
            linkHref={`/teams/${slug}/manage/animals`}
            primaryColor={primaryColor || undefined}
            backgroundColor="#DFE6F8"
            className="w-full h-36 sm:h-48"
          />
          <StatCard
            title="Upcoming Births"
            value={filteredStats.breeding.upcomingBirths.length}
            description="Next 30 days"
            linkHref={`/teams/${slug}/manage/breeding-records`}
            primaryColor={primaryColor || undefined}
            clickable
            onClick={handleBreedingClick}
            backgroundColor="#DFF2F0"
            className="w-full h-36 sm:h-48"
          />
          <StatCard
            title="Medications"
            value={filteredStats.medications.total}
            description="Need restocking"
            linkHref={`/teams/${slug}/manage/medications`}
            primaryColor={primaryColor || undefined}
            clickable
            onClick={handleMedicationsClick}
            backgroundColor="#FADADF"
            className="w-full h-36 sm:h-48"
          />
        </div>
      </div>

      <div className="mb-12 sm:mb-16" />

      {/* Main content: more spacing on mobile */}
      <div className="flex flex-col gap-6 sm:gap-8 lg:flex-row">
        {/* Left Column */}
        <div className="w-full lg:w-3/4">
          <div className="space-y-6 sm:space-y-8">
            {/* Herds Overview */}
            <SummaryCard
              title="Herd Overview"
              subtitle="Defect count over time by product type"
              primaryActionLabel="View All"
              primaryActionHref={`/teams/${slug}/manage/herds`}
              primaryColor={primaryColor || undefined}
              gridData={[
                { title: 'Total Animals', value: stats.animals.total },
                { title: 'Active Animals', value: stats.animals.activeCount },
                { title: 'Female Animals', value: stats.animals.femaleCount },
                { title: 'Male Animals', value: stats.animals.maleCount },
                { title: 'Male Breeds', value: stats.breeds.total },
                { title: 'Total Herds', value: stats.herds.total },
              ]}
            />

            {/* Events Summary Card */}
            <SummaryCard
              title="Events"
              subtitle="Defect count over time by product type"
              primaryActionLabel="View All"
              primaryActionHref={`/teams/${slug}/manage/events`}
              primaryColor={primaryColor || undefined}
              gridData={[
                { title: 'Total events', value: stats.events?.total || 0 },
                {
                  title: 'Health events',
                  value:
                    stats.events?.byType?.VACCINATION +
                      stats.events?.byType?.TREATMENT +
                      stats.events?.byType?.ILLNESS +
                      stats.events?.byType?.INJURY || 0,
                },
                {
                  title: 'Breeding events',
                  value:
                    stats.events?.byType?.BREEDING +
                      stats.events?.byType?.CALVING +
                      stats.events?.byType?.PREGNANCY_CHECK || 0,
                },
                {
                  title: 'Movement events',
                  value:
                    stats.events?.byType?.MOVEMENT +
                      stats.events?.byType?.TRANSFER || 0,
                },
                {
                  title: 'Other events',
                  value:
                    (stats.events?.total || 0) -
                    ((stats.events?.byType?.VACCINATION || 0) +
                      (stats.events?.byType?.TREATMENT || 0) +
                      (stats.events?.byType?.ILLNESS || 0) +
                      (stats.events?.byType?.INJURY || 0) +
                      (stats.events?.byType?.BREEDING || 0) +
                      (stats.events?.byType?.CALVING || 0) +
                      (stats.events?.byType?.PREGNANCY_CHECK || 0) +
                      (stats.events?.byType?.MOVEMENT || 0) +
                      (stats.events?.byType?.TRANSFER || 0)),
                },
                {
                  title: 'Recent events (7d)',
                  value: stats.events?.recent || 0,
                },
              ]}
            />

            {/* 3 records summary cards - better spacing on mobile */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
              {/* Breeding Records */}
              <ListCard
                title="Breeding Records"
                primaryActionLabel="View All"
                primaryActionHref={`/teams/${slug}/manage/breeding-records`}
                items={[
                  { label: 'Total Records', value: stats.breeding.total },
                  {
                    label: 'Confirmed Pregnancies',
                    value: stats.breeding.confirmedPregnancies,
                  },
                ]}
              />
              {/* Health Records */}
              <ListCard
                title="Health Records"
                primaryActionLabel="View All"
                primaryActionHref={`/teams/${slug}/manage/health-records`}
                items={[
                  { label: 'Total Records', value: stats.health.total },
                  { label: 'Vaccinations', value: stats.health.vaccinations },
                  {
                    label: 'Recent Treatments',
                    value: stats.health.recentTreatments,
                  },
                ]}
              />
              {/* Weight Records */}
              <ListCard
                title="Weight Records"
                primaryActionLabel="View All"
                primaryActionHref={`/teams/${slug}/manage/weight-records`}
                items={[
                  { label: 'Total Weight', value: stats.weights.total },
                  {
                    label: 'Weaning Weights',
                    value: stats.weights.byType.Weaning,
                  },
                  {
                    label: 'Yearling Weights',
                    value: stats.weights.byType.Yearling,
                  },
                  {
                    label: 'Standard Weights',
                    value: stats.weights.byType.Standard,
                  },
                ]}
              />
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div className="w-full lg:w-1/4">
          <div className="space-y-4 sm:space-y-6">
            {/* Recent Health Events - use ExtendedListCard */}
            <ExtendedListCard
              title="Recent Health Events"
              primaryActionLabel="View All"
              primaryActionHref={`/teams/${slug}/manage/health-records`}
              items={healthActivities}
            />

            {/* Pastures */}
            <ListCard
              title="Pastures"
              primaryActionLabel="View All"
              primaryActionHref={`/teams/${slug}/manage/pastures`}
              items={[
                { label: 'Total Pastures', value: stats.pastures.total },
                ...(stats.pastures.items && stats.pastures.items.length > 0
                  ? stats.pastures.items.map((pasture) => ({
                      label: pasture.name,
                      value: pasture.currentCapacity || 0,
                    }))
                  : [
                      { label: 'South Meadows', value: 0 },
                      { label: 'East Posture', value: 0 },
                      { label: 'West Range', value: 0 },
                    ]),
              ]}
            />

            {/* Medications */}
            <ListCard
              title="Medications"
              primaryActionLabel="View All"
              primaryActionHref={`/teams/${slug}/manage/medications`}
              items={[
                { label: 'Total Medications', value: stats.medications.total },
                ...(stats.medications.lowMedications.length
                  ? stats.medications.lowMedications.map((med) => ({
                      label: med.name,
                      value: `${med.inventory} left`,
                    }))
                  : []),
              ]}
              infoLabel={
                stats.medications.total > 0
                  ? 'All medications adequately stocked'
                  : 'Items need restocking'
              }
            />
          </div>
        </div>
      </div>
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
