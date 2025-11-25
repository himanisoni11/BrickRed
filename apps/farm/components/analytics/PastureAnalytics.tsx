import { useAnalytics } from "@/hooks/herdManagement/useAnalytics";
import React from "react";

interface PastureAnalyticsProps {
  teamSlug: string;
}

const PastureAnalytics: React.FC<PastureAnalyticsProps> = ({ teamSlug }) => {
  const { analytics, isLoading } = useAnalytics(teamSlug);

  if (isLoading || !analytics) {
    return (
      <div className="bg-white rounded-xl shadow-sm p-6 min-h-[220px] flex items-center justify-center h-full">
        <span className="text-gray-400">Loading pasture analytics...</span>
      </div>
    );
  }

  // Fallbacks for missing data
  const totalHerds = analytics.overview?.totalHerds ?? 0;
  const totalAnimals = analytics.overview?.totalAnimals ?? 0;
  const activeAnimals = analytics.overview?.activeAnimals ?? 0;
  const femaleAnimals = analytics.overview?.femaleAnimals ?? 0;
  const maleAnimals = analytics.overview?.maleAnimals ?? 0;

  // Bar calculations
  const activePct =
    totalAnimals && totalAnimals > 0
      ? Math.min((activeAnimals / totalAnimals) * 100, 100)
      : 0;
  const femalePct =
    activeAnimals && activeAnimals > 0
      ? Math.min((femaleAnimals / activeAnimals) * 100, 100)
      : 0;
  const malePct =
    activeAnimals && activeAnimals > 0
      ? Math.min((maleAnimals / activeAnimals) * 100, 100)
      : 0;

  return (
    <div className="bg-white rounded-xl shadow-sm p-6 h-full flex flex-col">
      <div className="flex justify-between items-center mb-2">
        <div>
          <div className="font-semibold text-lg">Pastures</div>
          <div className="text-xs text-gray-500">
            Defect count over time by product type
          </div>
        </div>
        <a
          href="#"
          className="text-xs font-medium text-textColor"
          tabIndex={0}
          role="button"
        >
          View All
        </a>
      </div>
      <div className="mt-4 space-y-2">
        <div className="flex justify-between text-base font-medium">
          <span>Total Herds</span>
          <span>{totalHerds}</span>
        </div>
        <div className="flex justify-between text-base font-medium">
          <span>Total Animals</span>
          <span>{totalAnimals}</span>
        </div>
        <div className="border-t border-dashed my-2" />
        <div className="flex justify-between text-base font-medium">
          <span>Active Animals</span>
          <span>{activeAnimals}</span>
        </div>
        <div
          className="h-2 rounded-full mb-2"
          style={{
            width: "100%",
            background: "#DFE6F8",
          }}
        >
          <div
            className="h-2 rounded-full"
            style={{
              width: `${activePct}%`,
              background: "#165BAA",
            }}
          />
        </div>
        <div className="flex justify-between text-base font-medium">
          <span>Female Animals</span>
          <span>{femaleAnimals}</span>
        </div>
        <div
          className="h-2 rounded-full mb-2"
          style={{
            width: "100%",
            background: "#DFE6F8",
          }}
        >
          <div
            className="h-2 rounded-full"
            style={{
              width: `${femalePct}%`,
              background: "#165BAA",
            }}
          />
        </div>
        <div className="flex justify-between text-base font-medium">
          <span>Male Animals</span>
          <span>{maleAnimals}</span>
        </div>
        <div
          className="h-2 rounded-full"
          style={{
            width: "100%",
            background: "#DFE6F8",
          }}
        >
          <div
            className="h-2 rounded-full"
            style={{
              width: `${malePct}%`,
              background: "#165BAA",
            }}
          />
        </div>
      </div>
    </div>
  );
};

export default PastureAnalytics;
