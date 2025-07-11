import React from 'react';
import { useRouter } from 'next/router';
import { GetServerSidePropsContext } from 'next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { useDashboardStats } from 'hooks/herdManagement/useDashboardStats'; // New import
import useColors from 'hooks/useColors';
import StatCard from 'components/dashboard/StatCard';
import SummaryCard from 'components/dashboard/SummaryCard';
import RecentActivityCard from 'components/dashboard/RecentActivityCard';
import { 
  BeakerIcon, 
  DocumentTextIcon, 
  HeartIcon, 
  ScaleIcon, 
  MapPinIcon,
  ChartBarIcon,
} from '@heroicons/react/24/outline';
import { Loading } from '@/components/shared';
import ButtonFromTheme from 'components/shared/ButtonFromTheme';
import PageHeader from 'components/shared/PageHeader';
import { TbHorse } from "react-icons/tb";
import { PiBarn } from "react-icons/pi";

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

  // Loading state
  if (isLoading || !stats) {
    return (
      <Loading />
    );
  }

  // Get recent health activities
  const healthActivities = stats.health.recentHealthEvents.map(record => ({
    id: record.id,
    title: record.recordType || 'Health Record',
    date: formatDate(record.date),
    icon: <HeartIcon className="w-5 h-5 text-gray-600" />,
    description: record.description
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

  return (
    <div className="space-y-3 h-full flex flex-col py-5 px-4 lg:px-8">
      {/* Header section */}
      <PageHeader title="Herd Management">
        <ButtonFromTheme 
          size="md"
          onClick={handleAddAnimal}
        >
          + Add New Animal
        </ButtonFromTheme>
      </PageHeader>
      
      {/* Stats Overview - Using minimal colors and professional icons */}
      <div className="grid gap-5 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 mb-8">
        <StatCard 
          title="Total Animals"
          value={stats.animals.total}
          icon={<TbHorse  className="h-5 w-5" />}
          description={`${stats.animals.activeCount} active animals`}
          linkText="View all animals"
          linkHref={`/teams/${slug}/manage/animals`}
          primaryColor={primaryColor || undefined}
          clickable
          onClick={handleAnimalsClick}
          backgroundColor="#FBE3D6"
        />
        
        <StatCard 
          title="Male/Female"
          value={`${stats.animals.maleCount} / ${stats.animals.femaleCount}`}
          icon={<ChartBarIcon className="h-5 w-5" />}
          description="Male / Female ratio"
          linkHref={`/teams/${slug}/manage/animals`}
          primaryColor={primaryColor || undefined}
          backgroundColor="#DFE6F8"
        />
        
        <StatCard 
          title="Upcoming Births"
          value={stats.breeding.upcomingBirths.length}
          icon={<HeartIcon className="h-5 w-5" />}
          description="Expected in next 30 days"
          linkText="View breeding records"
          linkHref={`/teams/${slug}/manage/breeding-records`}
          primaryColor={primaryColor || undefined}
          clickable
          onClick={handleBreedingClick}
          backgroundColor="#DFF2F0"
        />
        
        <StatCard 
          title="Low Medication Stock"
          value={stats.medications.lowMedications.length}
          icon={<BeakerIcon className="h-5 w-5" />}
          description="Items need restocking"
          linkText="View medications"
          linkHref={`/teams/${slug}/manage/medications`}
          primaryColor={primaryColor || undefined}
          clickable
          onClick={handleMedicationsClick}
          backgroundColor="#FADADF"
        />
      </div>
      
      <div className="grid gap-8 grid-cols-1 lg:grid-cols-3">
        {/* Left Column */}
        <div className="lg:col-span-2 space-y-8">
          {/* Animals Summary */}
          <SummaryCard 
            title="Herds Overview" 
            icon={<PiBarn className="h-5 w-5 text-gray-600" />}
            primaryActionLabel="View All"
            primaryActionHref={`/teams/${slug}/manage/herds`}
            primaryColor={primaryColor || undefined}
          >
            <div className="grid grid-cols-3 gap-4">
              <div className="flex flex-col">
                <span className="text-xs text-disabledTextColor">Total animals</span>
                <span className="font-medium text-lg">{stats.animals.total}</span>
              </div>
              <div className="flex flex-col">
                <span className="text-xs text-disabledTextColor">Active animals</span>
                <span className="font-medium text-lg">{stats.animals.activeCount}</span>
              </div>
              <div className="flex flex-col">
                <span className="text-xs text-disabledTextColor">Female animals</span>
                <span className="font-medium text-lg">{stats.animals.femaleCount}</span>
              </div>
              <div className="flex flex-col">
                <span className="text-xs text-disabledTextColor">Male animals</span>
                <span className="font-medium text-lg">{stats.animals.maleCount}</span>
              </div>
              <div className="flex flex-col">
                <span className="text-xs text-disabledTextColor">Male Breeds</span>
                <span className="font-medium text-lg">{stats.breeds.total}</span>
              </div>
              <div className="flex flex-col">
                <span className="text-xs text-disabledTextColor">Total herd</span>
                <span className="font-medium text-lg">{stats.herds.total}</span>
              </div>
            </div>
          </SummaryCard>
          
          {/* Breeding & Health */}
          <div className="grid gap-8 grid-cols-1 sm:grid-cols-2">
            <SummaryCard 
              title="Breeding Records" 
              icon={<DocumentTextIcon className="h-5 w-5 text-gray-600" />}
              primaryActionLabel="View All"
              primaryActionHref={`/teams/${slug}/manage/breeding-records`}
              primaryColor={primaryColor || undefined}
            >
              <div className="space-y-3">
                <div className="flex justify-between pb-2 border-b border-borderColor">
                  <span className="text-sm text-textColor">Total records</span>
                  <span className="font-medium">{stats.breeding.total}</span>
                </div>
                <div className="flex justify-between pb-2">
                  <span className="text-sm text-textColor">Confirmed pregnancies</span>
                  <span className="font-medium">{stats.breeding.confirmedPregnancies}</span>
                </div>
                {/* <div className="flex justify-between">
                  <span className="text-sm text-textColor">Expected births (30d)</span>
                  <span className="font-medium">{stats.breeding.upcomingBirths.length}</span>
                </div> */}
              </div>
            </SummaryCard>
            
            <SummaryCard 
              title="Health Records" 
              icon={<HeartIcon className="h-5 w-5 text-gray-600" />}
              primaryActionLabel="View All"
              primaryActionHref={`/teams/${slug}/manage/health-records`}
              primaryColor={primaryColor || undefined}
            >
              <div className="space-y-3">
                <div className="flex justify-between pb-2 border-b border-borderColor">
                  <span className="text-sm text-textColor">Total records</span>
                  <span className="font-medium">{stats.health.total}</span>
                </div>
                <div className="flex justify-between pb-2 border-b border-borderColor">
                  <span className="text-sm text-textColor">Vaccinations</span>
                  <span className="font-medium">{stats.health.vaccinations}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-textColor">Recent treatments</span>
                  <span className="font-medium">{stats.health.recentTreatments}</span>
                </div>
              </div>
            </SummaryCard>
          </div>
          
          {/* Weight Records */}
          <SummaryCard 
            title="Weight Records" 
            icon={<ScaleIcon className="h-5 w-5 text-gray-600" />}
            primaryActionLabel="View All"
            primaryActionHref={`/teams/${slug}/manage/weight-records`}
            primaryColor={primaryColor || undefined}
          >
            <div className="space-y-3">
              <div className="flex justify-between pb-2 border-b border-borderColor">
                <span className="text-sm text-textColor">Total weight records</span>
                <span className="font-medium">{stats.weights.total}</span>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col">
                  <span className="text-xs text-disabledTextColor">Birth weights</span>
                  <span className="font-medium">{stats.weights.byType.Birth}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-xs text-disabledTextColor">Weaning weights</span>
                  <span className="font-medium">{stats.weights.byType.Weaning}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-xs text-disabledTextColor">Yearling weights</span>
                  <span className="font-medium">{stats.weights.byType.Yearling}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-xs text-disabledTextColor">Standard weights</span>
                  <span className="font-medium">{stats.weights.byType.Standard}</span>
                </div>
              </div>
            </div>
          </SummaryCard>
        </div>
        
        {/* Right Column */}
        <div className="space-y-8">
          {/* Recent Activities */}
          <RecentActivityCard
            title="Recent Health Events"
            activities={healthActivities}
            linkText="View all health records"
            linkHref={`/teams/${slug}/manage/health-records`}
            emptyMessage="No recent health events"
            primaryColor={primaryColor || undefined}
          />
          
          {/* Pasture & Medications */}
          <SummaryCard 
            title="Pastures" 
            icon={<MapPinIcon className="h-5 w-5 text-gray-600" />}
            primaryActionLabel="View All"
            primaryActionHref={`/teams/${slug}/manage/pastures`}
            primaryColor={primaryColor || undefined}
          >
            <div className="space-y-3">
              <div className="flex justify-between pb-2 border-b border-borderColor">
                <span className="text-sm text-textColor">Total pastures</span>
                <span className="font-medium">{stats.pastures.total}</span>
              </div>
              {stats.pastures.items && stats.pastures.items.length > 0 ? (
                stats.pastures.items.map(pasture => (
                  <div key={pasture.id} className="flex justify-between pb-2 border-b border-borderColor">
                    <span className="text-sm text-textColor">{pasture.name}</span>
                    <span className="font-medium">
                      {pasture.currentCapacity || 0} / {pasture.maxCapacity || '-'}
                    </span>
                  </div>
                ))
              ) : (
                <p className="text-sm text-disabledTextColor">No pastures found</p>
              )}
            </div>
          </SummaryCard>
          
          <SummaryCard 
            title="Medications" 
            icon={<BeakerIcon className="h-5 w-5 text-gray-600" />}
            primaryActionLabel="View All"
            primaryActionHref={`/teams/${slug}/manage/medications`}
            primaryColor={primaryColor || undefined}
          >
            <div className="space-y-3">
              <div className="flex justify-between pb-2 border-b border-borderColor">
                <span className="text-sm text-textColor">Total medications</span>
                <span className="font-medium">{stats.medications.total}</span>
              </div>
              {stats.medications.lowMedications.length ? (
                <>
                  <div className="text-sm font-medium text-gray-700 mb-1">Low Stock Items:</div>
                  {stats.medications.lowMedications.map(med => (
                    <div key={med.id} className="flex justify-between pb-2 border-b border-borderColor">
                      <span className="text-sm text-textColor">{med.name}</span>
                      <span className="font-medium">{med.inventory} left</span>
                    </div>
                  ))}
                </>
              ) : (
                <p className="text-sm text-disabledTextColor">All medications adequately stocked</p>
              )}
            </div>
          </SummaryCard>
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
            