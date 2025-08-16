import React, { useState, useEffect, useMemo } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import {
  FaHelmetSafety,
  FaShirt,
  FaHand,
  FaHeadSideMask,
  FaEarListen,
  FaBootstrap,
  FaGlasses,
} from 'react-icons/fa6';
import { useTrends, TrendDataPoint } from 'hooks/useTrends';
import { Loading } from '../../shared';
import { PPE_COLORS, PPE_LINE_COLORS } from '../../../constants/ppe';
import { DateRange } from 'hooks/useComplianceData';

// PPE item icon mapping - use the same mapping as other components for consistency
const PPE_ICONS: Record<string, React.ReactNode> = {
  'hard hat': <FaHelmetSafety className="h-3.5 w-3.5" />,
  'safety vest': <FaShirt className="h-3.5 w-3.5" />,
  'safety gloves': <FaHand className="h-3.5 w-3.5" />,
  'safety glasses': <FaGlasses className="h-3.5 w-3.5" />,
  'safety boots': <FaBootstrap className="h-3.5 w-3.5" />,
  'ear protection': <FaEarListen className="h-3.5 w-3.5" />,
  'face shield': <FaHeadSideMask className="h-3.5 w-3.5" />,
  // Also support the cleaned API key format
  'hardhat': <FaHelmetSafety className="h-3.5 w-3.5" />,
  'safetyvest': <FaShirt className="h-3.5 w-3.5" />,
  'safetygloves': <FaHand className="h-3.5 w-3.5" />,
  'safetyglasses': <FaGlasses className="h-3.5 w-3.5" />,
  'safetyboots': <FaBootstrap className="h-3.5 w-3.5" />,
  'earprotection': <FaEarListen className="h-3.5 w-3.5" />,
  'faceshield': <FaHeadSideMask className="h-3.5 w-3.5" />,
};

interface ViolationAnalysisProps {
  teamSlug?: string;
  selectedDate?: Date;
  selectedDateRange?: DateRange;
  trendFilter?: string;
}

const ViolationAnalysis: React.FC<ViolationAnalysisProps> = ({ 
  teamSlug, 
  selectedDate, 
  selectedDateRange,
  trendFilter = 'All'
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const [visibleIndicators, setVisibleIndicators] = useState<
    Record<string, boolean>
  >({});

  // Determine the period based on date range size and trend filter
  const getTrendPeriod = (): 'week' | 'month' => {
    if (trendFilter === 'Weekly') return 'week';
    if (trendFilter === 'Monthly') return 'month';
    
    // Auto-determine based on range size
    if (selectedDateRange) {
      const diffTime = Math.abs(selectedDateRange.endDate.getTime() - selectedDateRange.startDate.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      
      // Use month period for ranges longer than 90 days
      return diffDays > 90 ? 'month' : 'week';
    }
    
    return 'week'; // Default for single date
  };

  // Pass selectedDate or selectedDateRange to API for server-side filtering
  const { data: rawTrendData, isLoading } = useTrends(
    teamSlug, 
    getTrendPeriod(), 
    selectedDateRange ? undefined : selectedDate,
    selectedDateRange
  );

  // Extract available PPE items from trend data
  const availablePPEItems = useMemo(() => {
    if (!rawTrendData || rawTrendData.length === 0) return [];
    const firstDataPoint = rawTrendData[0];
    return Object.keys(firstDataPoint).filter(
      (key) => key !== 'week' && 
               key !== 'date' && 
               key !== 'startDate' && 
               key !== 'endDate' // Exclude these metadata fields
    );
  }, [rawTrendData]);

  // Initialize visible indicators when PPE items are determined
  useEffect(() => {
    if (availablePPEItems.length > 0) {
      const initialVisibleState: Record<string, boolean> = {};
      availablePPEItems.forEach((item) => {
        initialVisibleState[item] = true;
      });
      setVisibleIndicators(initialVisibleState);
    }
  }, [availablePPEItems]);

  // Toggle indicator visibility
  const toggleIndicator = (indicator: string) => {
    setVisibleIndicators((prev) => ({
      ...prev,
      [indicator]: !prev[indicator],
    }));
  };

  useEffect(() => {
    setIsVisible(true);
  }, []);

  // Custom tooltip component for multiple data points
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const dataPoint = payload[0]?.payload;
      let dateRange = '';
      
      if (dataPoint) {
        if (dataPoint.startDate && dataPoint.endDate) {
          // Show actual date range from data
          const start = new Date(dataPoint.startDate);
          const end = new Date(dataPoint.endDate);
          dateRange = `${start.toLocaleDateString('en-US', { 
            month: 'short', 
            day: 'numeric', 
            year: start.getFullYear() !== end.getFullYear() ? 'numeric' : undefined 
          })} - ${end.toLocaleDateString('en-US', { 
            month: 'short', 
            day: 'numeric', 
            year: 'numeric' 
          })}`;
        } else if (dataPoint.date) {
          // Fallback to single date
          const date = new Date(dataPoint.date);
          dateRange = date.toLocaleDateString('en-US', { 
            month: 'short', 
            day: 'numeric', 
            year: 'numeric' 
          });
        }
      }
      
      return (
        <div className="bg-white dark:bg-gray-800 p-3 border border-gray-200 dark:border-gray-700 shadow-md rounded-md">
          <p className="font-medium mb-1">{label}</p>
          {dateRange && (
            <p className="text-xs text-gray-500 mb-2">{dateRange}</p>
          )}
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

  const AxisTick = (props: any) => {
    const { x, y, payload, axis } = props;
    // Only shift Y axis ticks, not X axis
    if (axis === 'yAxis') {
      return (
        <text
          x={x - 10}
          y={y + 5}
          textAnchor="end"
          fontSize={14}
          style={{ fill: 'var(--text-color)' }}
        >
          {payload.value}
        </text>
      );
    }
    // Default for X axis
    return (
      <text
        x={x}
        y={y + 15}
        textAnchor="middle"
        fontSize={14}
        style={{ fill: 'var(--text-color)' }}
      >
        {payload.value}
      </text>
    );
  };

  // Transform trend data to show meaningful labels based on actual data structure
  const trendData = useMemo(() => {
    if (!rawTrendData || rawTrendData.length === 0) return [];
    
    return rawTrendData.map((dataPoint, index) => {
      let displayLabel = dataPoint.week;
      
      // For date ranges, use the actual period labels from API
      if (selectedDateRange && dataPoint.startDate && dataPoint.endDate) {
        const start = new Date(dataPoint.startDate);
        const end = new Date(dataPoint.endDate);
        
        // Check if this period overlaps with our selected range
        const rangeStart = selectedDateRange.startDate;
        const rangeEnd = selectedDateRange.endDate;
        
        // Use the label provided by API which is already formatted nicely
        displayLabel = dataPoint.week;
      } else if (selectedDate && dataPoint.date) {
        // For single date mode, use week labels
        displayLabel = dataPoint.week || `Week ${index + 1}`;
      }
      
      return {
        ...dataPoint,
        week: displayLabel,
      };
    }).filter(Boolean); // Remove null entries
  }, [rawTrendData, selectedDate, selectedDateRange]);

  return (
    <div
      className="overflow-hidden rounded-lg border bg-white dark:bg-surfaceColor shadow-sm"
      style={{ borderColor: 'var(--border-color)', borderWidth: 1, borderStyle: 'solid' }}
    >
      <div className="p-4 sm:p-6">
        <div className="w-full bg-white dark:bg-surfaceColor rounded-md">
          <div className="mb-6 flex items-center justify-between px-4">
            <div className="text-lg font-medium text-gray-700 dark:text-textColor">
              No. of incidents
              {selectedDateRange && (
                <span className="text-sm font-normal text-gray-500 ml-2">
                  ({selectedDateRange.startDate.toLocaleDateString('en-US', { 
                    month: 'short', 
                    day: 'numeric',
                    year: selectedDateRange.startDate.getFullYear() !== selectedDateRange.endDate.getFullYear() ? 'numeric' : undefined
                  })} - {selectedDateRange.endDate.toLocaleDateString('en-US', { 
                    month: 'short', 
                    day: 'numeric', 
                    year: 'numeric' 
                  })})
                </span>
              )}
              {selectedDate && !selectedDateRange && (
                <span className="text-sm font-normal text-gray-500 ml-2">
                  ({selectedDate.toLocaleDateString('en-US', { 
                    month: 'long', 
                    year: 'numeric' 
                  })})
                </span>
              )}
            </div>
            
            <div className="flex items-center gap-3 flex-wrap">
              {availablePPEItems.map((item) => {
                // Normalize the item name for lookups
                const normalizedItem = item.toLowerCase().replace(/[^a-z0-9]/g, '');
                
                // Map the cleaned API key back to original PPE name for constant lookups
                const ppeNameMap: Record<string, string> = {
                  'hardhat': 'hard hat',
                  'safetyvest': 'safety vest', 
                  'safetygloves': 'safety gloves',
                  'safetyglasses': 'safety glasses',
                  'safetyboots': 'safety boots',
                  'earprotection': 'ear protection',
                  'faceshield': 'face shield',
                };
                
                const originalPPEName = ppeNameMap[normalizedItem] || item.toLowerCase();
                
                // Get colors from PPE_COLORS using the original name
                const colorConfig = PPE_COLORS[originalPPEName] || {
                  bg: 'bg-blue-100',
                  text: 'text-blue-600',
                };
                
                // Get the line color for the badge background to match the chart line
                const lineColor = PPE_LINE_COLORS[originalPPEName] || '#2563eb';
                
                // Get icon using multiple lookup approaches
                const icon = PPE_ICONS[originalPPEName] || 
                           PPE_ICONS[item.toLowerCase()] || 
                           PPE_ICONS[normalizedItem] || (
                             <FaHelmetSafety className="h-3.5 w-3.5" />
                           );
                
                // Create a readable display name from the API key
                const displayName = item
                  .replace(/([a-z])([A-Z])/g, '$1 $2') // Add space before capital letters
                  .replace(/^./, str => str.toUpperCase()) // Capitalize first letter
                  .trim();

                return (
                  <div
                    key={item}
                    className={`${visibleIndicators[item] ? 'bg-surfaceColor' : 'bg-shadowColor'} border border-borderColor rounded-full flex gap-2 py-1.5 px-3 items-center shadow-sm cursor-pointer transition-colors`}
                    onClick={() => toggleIndicator(item)}
                  >
                    <div
                      className={`${visibleIndicators[item] ? 'rounded-full p-1.5 transition-colors' : 'bg-gray-200 text-gray-500 rounded-full p-1.5 transition-colors'}`}
                      style={visibleIndicators[item] ? {
                        backgroundColor: lineColor + '20', // 20% opacity background
                        color: lineColor // Icon color matches line color
                      } : {}}
                    >
                      {icon}
                    </div>
                    <span
                      className={`text-sm ${visibleIndicators[item] ? 'text-gray-600' : 'text-gray-400'} dark:text-gray-400 transition-colors capitalize`}
                    >
                      {displayName}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {isLoading ? (
            <Loading/>
          ) : trendData.length === 0 ? (
            <div className="h-64 px-4 flex items-center justify-center">
              <div className="text-center text-gray-500 dark:text-gray-400">
                <p className="text-lg font-medium">No data available</p>
                <p className="text-sm mt-1">
                  {selectedDateRange 
                    ? `No incident data found for the selected date range`
                    : `No incident data found for ${selectedDate?.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}`
                  }
                </p>
              </div>
            </div>
          ) : (
            <div className="h-64 px-4">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={trendData}
                  margin={{ top: 15, right: 15, left: 10, bottom: trendData.length > 6 ? 60 : 40 }}
                >
                  <CartesianGrid horizontal={false} stroke="#E0E7FF" />
                  <XAxis
                    dataKey="week"
                    stroke="#000"
                    tick={<AxisTick axis="xAxis" />}
                    tickLine={{ stroke: '#9CA3AF' }}
                    axisLine={{ stroke: '#4B5563' }}
                    padding={{ left: 20, right: 20 }}
                    scale="point"
                    interval={0}
                    angle={trendData.length > 4 ? -45 : 0}
                    textAnchor={trendData.length > 4 ? 'end' : 'middle'}
                    height={trendData.length > 4 ? 60 : 40}
                  />
                  
                  <YAxis
                    domain={[0, 'auto']}
                    stroke="#000"
                    tick={<AxisTick axis="yAxis" />}
                    tickLine={{ stroke: '#9CA3AF' }}
                    axisLine={{ stroke: '#4B5563' }}
                    padding={{ bottom: 0 }}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  {availablePPEItems.map((item, index) => {
                    // Use the same normalization and mapping logic for line colors
                    const normalizedItem = item.toLowerCase().replace(/[^a-z0-9]/g, '');
                    const ppeNameMap: Record<string, string> = {
                      'hardhat': 'hard hat',
                      'safetyvest': 'safety vest',
                      'safetygloves': 'safety gloves', 
                      'safetyglasses': 'safety glasses',
                      'safetyboots': 'safety boots',
                      'earprotection': 'ear protection',
                      'faceshield': 'face shield',
                    };
                    
                    const originalPPEName = ppeNameMap[normalizedItem] || item.toLowerCase();
                    const lineColor = PPE_LINE_COLORS[originalPPEName] || `hsl(${(index * 60) % 360}, 70%, 50%)`;

                    return visibleIndicators[item] ? (
                      <Line
                        key={item}
                        type="monotone"
                        dataKey={item}
                        name={item.charAt(0).toUpperCase() + item.slice(1)}
                        stroke={lineColor}
                        strokeWidth={2}
                        dot={{ r: 3, fill: lineColor }}
                        activeDot={{ r: 4, fill: lineColor }}
                        isAnimationActive={isVisible}
                        animationDuration={1000}
                        animationBegin={index * 200}
                      />
                    ) : null;
                  })}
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
