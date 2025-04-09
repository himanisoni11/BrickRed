import React, { useState, useEffect } from 'react';
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid
} from 'recharts';
import { FaHelmetSafety, FaShirt, FaHand } from 'react-icons/fa6';
import useSWR from 'swr';
import fetcher from '@/lib/fetcher';

// Define the trend data interface
interface ComplianceTrendData {
  week: string;
  date: string;
  helmet: number;
  vest: number;
  gloves: number;
}

const ViolationAnalysis: React.FC = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [selectedPeriod, setSelectedPeriod] = useState<string>('week');
  // Add state to track visible indicators
  const [visibleIndicators, setVisibleIndicators] = useState({
    helmet: true,
    vest: true,
    gloves: true
  });

  // Toggle indicator visibility
  const toggleIndicator = (indicator: 'helmet' | 'vest' | 'gloves') => {
    setVisibleIndicators(prev => ({
      ...prev,
      [indicator]: !prev[indicator]
    }));
  };

  // Fetch trend data from API based on selected period
  const { data: trendData, isLoading } = useSWR<ComplianceTrendData[]>(
    `/api/trends?period=${selectedPeriod}`, 
    fetcher,
    {
      refreshInterval: 0, // Static data
      revalidateOnFocus: false,
      // Fallback to static data if API not implemented yet
      fallbackData: [
        { week: 'Week 1', date: 'May 1', helmet: 12, vest: 15, gloves: 20 },
        { week: 'Week 2', date: 'May 8', helmet: 10, vest: 13, gloves: 18 },
        { week: 'Week 3', date: 'May 15', helmet: 8, vest: 10, gloves: 15 },
        { week: 'Week 4', date: 'May 22', helmet: 7, vest: 9, gloves: 13 },
        { week: 'Week 5', date: 'May 29', helmet: 5, vest: 8, gloves: 11 },
        { week: 'Week 6', date: 'Jun 5', helmet: 3, vest: 6, gloves: 9 }
      ]
    }
  );

  useEffect(() => {
    setIsVisible(true);
  }, []);

  // Custom tooltip component for multiple data points
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white dark:bg-gray-800 p-2 border border-gray-200 dark:border-gray-700 shadow-md rounded-md">
          <p className="font-medium mb-1">{label}</p>
          {payload.map((entry: any, index: number) => (
            <p
              key={`incident-${index}`}
              style={{ color: entry.color }}
              className="text-sm"
            >
              {`${entry.name}: ${entry.value} incidents`}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="overflow-hidden rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-surfaceColor shadow-sm">

      <div className="p-4 sm:p-6">
        <div className="w-full bg-white dark:bg-surfaceColor rounded-md">
          <div className="mb-6 flex items-center justify-between px-4">
            <div className='text-lg font-medium text-gray-700 dark:text-textColor'>
              No. of incidents
            </div>
            <div className="flex items-center gap-3">
              <div 
                className={`${visibleIndicators.helmet ? 'bg-white' : 'bg-gray-100'} border border-gray-300 rounded-full flex gap-2 py-1.5 px-3 items-center shadow-sm cursor-pointer transition-colors`}
                onClick={() => toggleIndicator('helmet')}
              >
                <div className={`${visibleIndicators.helmet ? 'bg-yellow-100 text-yellow-600' : 'bg-gray-200 text-gray-500'} rounded-full p-1.5 transition-colors`}>
                  <FaHelmetSafety className="h-3.5 w-3.5" />
                </div>
                <span className={`text-sm ${visibleIndicators.helmet ? 'text-gray-600' : 'text-gray-400'} dark:text-gray-400 transition-colors`}>Helmet</span>
              </div>
              <div 
                className={`${visibleIndicators.vest ? 'bg-white' : 'bg-gray-100'} border border-gray-300 rounded-full flex gap-2 py-1.5 px-3 items-center shadow-sm cursor-pointer transition-colors`}
                onClick={() => toggleIndicator('vest')}
              >
                <div className={`${visibleIndicators.vest ? 'bg-[#71D2F6] text-[#2563EB]' : 'bg-gray-200 text-gray-500'} rounded-full p-1.5 transition-colors`}>
                  <FaShirt className="h-3.5 w-3.5" />
                </div>
                <span className={`text-sm ${visibleIndicators.vest ? 'text-gray-600' : 'text-gray-400'} dark:text-gray-400 transition-colors`}>Vests</span>
              </div>
              <div 
                className={`${visibleIndicators.gloves ? 'bg-white' : 'bg-gray-100'} border border-gray-300 rounded-full flex gap-2 py-1.5 px-3 items-center shadow-sm cursor-pointer transition-colors`}
                onClick={() => toggleIndicator('gloves')}
              >
                <div className={`${visibleIndicators.gloves ? 'bg-pink-100 text-pink-600' : 'bg-gray-200 text-gray-500'} rounded-full p-1.5 transition-colors`}>
                  <FaHand className="h-3.5 w-3.5 " />
                </div>
                <span className={`text-sm ${visibleIndicators.gloves ? 'text-gray-600' : 'text-gray-400'} dark:text-gray-400 transition-colors`}>Gloves</span>
              </div>
            </div>
          </div>
          
          {isLoading ? (
            <div className="h-64 flex items-center justify-center">
              <div className="w-10 h-10 border-4 border-gray-200 border-t-primary rounded-full animate-spin"></div>
            </div>
          ) : (
            <div className="h-64 px-4">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={trendData}
                  margin={{ top: 15, right: 15, left: 10, bottom: 20 }}
                >
                  <CartesianGrid horizontal={false} stroke="#E0E7FF" />
                  <XAxis
                    dataKey="week"
                    stroke="#000"
                    tick={{ fill: '#000', fontSize: 10 }}
                    tickLine={{ stroke: '#9CA3AF' }}
                    axisLine={{ stroke: '#4B5563' }}
                    padding={{ left: 50, right: 50 }}
                    scale="point"
                    interval={0}
                  />
                  <YAxis
                    domain={[0, 'auto']}
                    stroke="#000"
                    tick={{ fill: '#000', fontSize: 10 }}
                    tickLine={{ stroke: '#9CA3AF' }}
                    axisLine={{ stroke: '#4B5563' }}
                    padding={{ bottom: 0 }}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  {visibleIndicators.helmet && (
                    <Line
                      type="monotone"
                      dataKey="helmet"
                      name="Helmet"
                      stroke="#EAB308"
                      strokeWidth={2}
                      dot={{ r: 3, fill: "#EAB308" }}
                      activeDot={{ r: 4, fill: "#EAB308" }}
                      isAnimationActive={isVisible}
                      animationDuration={1500}
                      animationBegin={0}
                    />
                  )}
                  {visibleIndicators.vest && (
                    <Line
                      type="monotone"
                      dataKey="vest"
                      name="Vest"
                      stroke="#2563EB"
                      strokeWidth={2}
                      dot={{ r: 3, fill: "#2563EB" }}
                      activeDot={{ r: 4, fill: "#2563EB" }}
                      isAnimationActive={isVisible}
                      animationDuration={1500}
                      animationBegin={300}
                    />
                  )}
                  {visibleIndicators.gloves && (
                    <Line
                      type="monotone"
                      dataKey="gloves"
                      name="Gloves"
                      stroke="#EC4899"
                      strokeWidth={2}
                      dot={{ r: 3, fill: "#EC4899" }}
                      activeDot={{ r: 4, fill: "#EC4899" }}
                      isAnimationActive={isVisible}
                      animationDuration={1500}
                      animationBegin={600}
                    />
                  )}
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ViolationAnalysis;