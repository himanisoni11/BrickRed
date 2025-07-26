import React, { useState } from 'react';
import PageHeader from 'components/shared/PageHeader';
import { GetServerSidePropsContext } from 'next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { ArrowDownTrayIcon } from '@heroicons/react/24/outline';
import ListCard from 'components/dashboard/ListCard';
import { useRouter } from 'next/router';
import { useAnalytics } from 'hooks/herdManagement/useAnalytics';
import PieTile from 'components/analytics/PieTile';

export default function AnalyticsPage() {
  const router = useRouter();
  const { slug } = router.query;
  const { analytics, isLoading } = useAnalytics(slug as string);

  // Placeholder dropdown state
  const [zone, setZone] = useState('ALL');
  const [pasture, setPasture] = useState('ALL');

  // Format date for header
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

  // Handler for export button
  const handleExportReport = () => {
    alert('Export Report clicked!');
  };

  if (isLoading || !analytics) {
    return <div className="py-10 text-center text-gray-400">Loading...</div>;
  }

  // Use real analytics data for PieTile
  const eventsPieData = {
    title: "Events",
    subtitle: "Defect count over time by product type",
    total: analytics.events?.total ?? 0,
    items: [
      { label: "Health Events", value: analytics.events?.health ?? 0, color: "#7B61FF" },
      { label: "Breeding Events", value: analytics.events?.breeding ?? 0, color: "#FFD966" },
      { label: "Movement Events", value: analytics.events?.movement ?? 0, color: "#FFA366" },
      { label: "Other Events", value: analytics.events?.other ?? 0, color: "#FF6B6B" },
    ],
    viewAll: true,
  };

  const medsPieData = {
    title: "Medications Stock",
    subtitle: "Stock status breakdown",
    total: analytics.medications?.total ?? 0,
    items: [
      { label: "In Stock", value: analytics.medications?.inStock ?? 0, color: "#7B61FF" },
      { label: "Low Stock", value: analytics.medications?.lowStock ?? 0, color: "#FFD966" },
      { label: "Out of Stock", value: analytics.medications?.outOfStock ?? 0, color: "#FFA366" },
      { label: "Expired", value: analytics.medications?.expired ?? 0, color: "#FF6B6B" },
    ],
    viewAll: true,
  };

  return (
    <div className="space-y-3 h-full flex flex-col py-5 px-4 lg:px-8">
      {/* Header row */}
      <div className="flex items-center gap-4 mb-4">
        <PageHeader title="Pasture & Zone Analytics" />
        {/* Dropdowns */}
        <div className="flex items-center gap-2">
          <label className="text-xs text-headerColor mr-1">Select Zone</label>
          <select
            className="border border-borderColor rounded px-3 py-1 text-sm"
            value={zone}
            onChange={e => setZone(e.target.value)}
          >
            <option value="ALL">All</option>
            <option value="ZONE1">Zone 1</option>
            <option value="ZONE2">Zone 2</option>
          </select>
        </div>
        <div className="flex items-center gap-2">
          <label className="text-xs text-headerColor mr-1">Pastures</label>
          <select
            className="border border-borderColor rounded px-3 py-1 text-sm"
            value={pasture}
            onChange={e => setPasture(e.target.value)}
          >
            <option value="ALL">All</option>
            <option value="PASTURE1">Pasture 1</option>
            <option value="PASTURE2">Pasture 2</option>
          </select>
        </div>
        <div className="flex-1" />
        {/* Date and Export */}
        <div className="flex items-center gap-4">
          <span className="text-sm text-headerColor font-medium">
            {formatHeaderDate()}
          </span>
          <button
            className="flex items-center gap-2 px-4 py-2 border border-borderColor rounded-lg bg-white text-headerColor text-sm font-medium hover:bg-gray-50 transition"
            onClick={handleExportReport}
          >
            <ArrowDownTrayIcon className="w-5 h-5" />
            Export Report
          </button>
        </div>
      </div>
      {/* Analytics grid section */}
      <div className="grid gap-6 grid-cols-1 lg:grid-cols-3">
        {/* Left: 2/3 width */}
        <div className="lg:col-span-2 space-y-6">
          {/* Map View Tile */}
          <div className="bg-white rounded-xl shadow-sm p-5">
            <div className="font-semibold text-lg mb-1">Map View</div>
            <div className="text-xs text-gray-500 mb-3">Hover over the point to see the details</div>
            <div className="w-full h-64 bg-gray-200 rounded-lg flex items-center justify-center">
              {/* Placeholder for map */}
              <span className="text-gray-400">[Map Placeholder]</span>
            </div>
            <div className="flex gap-4 mt-3 text-xs">
              <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-green-400 inline-block" />Optimal</span>
              <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-yellow-400 inline-block" />Overgrazed</span>
              <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-gray-400 inline-block" />Underused</span>
            </div>
          </div>
          {/* Events & Medications row */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Events Tile */}
            <PieTile {...eventsPieData} />
            {/* Medications Stock Tile */}
            <PieTile {...medsPieData} />
          </div>
          {/* Records row - use ListCards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <ListCard
              title="Breeding Records"
              primaryActionLabel="View All"
              primaryActionHref={`/teams/${slug}/manage/breeding-records`}
              items={[
                { label: "Total Records", value: analytics.breeding.total },
                { label: "Confirmed Pregnancies", value: analytics.breeding.confirmedPregnancies }
              ]}
            />
            <ListCard
              title="Health Records"
              primaryActionLabel="View All"
              primaryActionHref={`/teams/${slug}/manage/health-records`}
              items={[
                { label: "Total Records", value: analytics.health.total },
                { label: "Vaccinations", value: analytics.health.vaccinations }
              ]}
            />
            <ListCard
              title="Weight Records"
              primaryActionLabel="View All"
              primaryActionHref={`/teams/${slug}/manage/weight-records`}
              items={[
                { label: "Birth Weight", value: analytics.weights.birthWeight },
                { label: "Weaning Weight", value: analytics.weights.weaningWeight },
                { label: "Yearling Weight", value: analytics.weights.yearlingWeight }
              ]}
            />
          </div>
        </div>
        {/* Right: 1/3 width */}
        <div className="space-y-6">
          {/* Pastures Tile */}
          <div className="bg-white rounded-xl shadow-sm p-5 flex flex-col">
            <div className="flex justify-between items-center mb-2">
              <div className="font-semibold text-lg">Pastures</div>
              <button className="text-xs text-primary font-medium">View All</button>
            </div>
            <div className="flex flex-col gap-2 mt-2">
              <div className="flex justify-between text-sm">
                <span>Total Pastures</span>
                <span>{analytics.overview?.totalPastures ?? 0}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Total Animals</span>
                <span>{analytics.overview?.totalAnimals ?? 0}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Active Animals</span>
                <span>{analytics.overview?.activeAnimals ?? 0}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Average Utilization</span>
                <span>{analytics.pastures?.averageUtilization ? Math.round(analytics.pastures.averageUtilization) : 0}%</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Total Capacity</span>
                <span>{analytics.pastures?.totalCapacity ?? 0}</span>
              </div>
            </div>
            {/* Placeholder for progress bars */}
            <div className="mt-3 space-y-2">
              <div className="h-2 bg-blue-200 rounded" style={{ width: '90%' }} />
              <div className="h-2 bg-blue-200 rounded" style={{ width: '65%' }} />
              <div className="h-2 bg-blue-200 rounded" style={{ width: '30%' }} />
            </div>
          </div>
          {/* Events Chart Tile */}
          <div className="bg-white rounded-xl shadow-sm p-5 flex flex-col">
            <div className="flex justify-between items-center mb-2">
              <div className="font-semibold text-lg">Events</div>
              <button className="text-xs text-primary font-medium">Month Wise</button>
            </div>
            <div className="flex-1 flex items-center justify-center">
              <span className="text-gray-400">[Events Line Chart Placeholder]</span>
            </div>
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

