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

// PPE item icon mapping - centralized icons
const PPE_ICONS: Record<string, React.ReactNode> = {
  'hard hat': <FaHelmetSafety className="h-3.5 w-3.5" />,
  'safety vest': <FaShirt className="h-3.5 w-3.5" />,
  'safety gloves': <FaHand className="h-3.5 w-3.5" />,
  'safety glasses': <FaGlasses className="h-3.5 w-3.5" />,
  'safety boots': <FaBootstrap className="h-3.5 w-3.5" />,
  'ear protection': <FaEarListen className="h-3.5 w-3.5" />,
  'face shield': <FaHeadSideMask className="h-3.5 w-3.5" />,
};

interface ViolationAnalysisProps {
  teamSlug?: string;
  selectedDate?: Date;
}

const ViolationAnalysis: React.FC<ViolationAnalysisProps> = ({ teamSlug, selectedDate }) => {
  const [isVisible, setIsVisible] = useState(false);
  const [visibleIndicators, setVisibleIndicators] = useState<
    Record<string, boolean>
  >({});

  // Pass selectedDate to API for server-side filtering
  const { data: rawTrendData, isLoading } = useTrends(teamSlug, 'month', selectedDate);

  // Extract available PPE items from trend data
  const availablePPEItems = useMemo(() => {
    if (!rawTrendData || rawTrendData.length === 0) return [];
    const firstDataPoint = rawTrendData[0];
    return Object.keys(firstDataPoint).filter(
      (key) => key !== 'week' && key !== 'date'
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
      // Show week range for each data point
      const dataPoint = payload[0]?.payload;
      let dateRange = '';
      if (dataPoint && dataPoint.startDate && dataPoint.endDate) {
        const start = new Date(dataPoint.startDate);
        const end = new Date(dataPoint.endDate);
        dateRange = `${start.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })} - ${end.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`;
      }
      return (
        <div className="bg-white dark:bg-gray-800 p-2 border border-gray-200 dark:border-gray-700 shadow-md rounded-md">
          <p className="font-medium mb-1">{label}</p>
          {dateRange && (
            <p className="text-xs text-gray-500 mb-1">{dateRange}</p>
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

  // Remove client-side date filtering - API now returns filtered data
  const trendData = useMemo(() => {
    if (!rawTrendData || rawTrendData.length === 0) return [];
    return rawTrendData;
  }, [rawTrendData]);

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
            </div>
            <div className="flex items-center gap-3 flex-wrap">
              {availablePPEItems.map((item) => {
                const colorConfig = PPE_COLORS[item] || {
                  bg: 'bg-backgroundColor',
                  text: 'text-textColor',
                };
                const icon = PPE_ICONS[item] || (
                  <FaHelmetSafety className="h-3.5 w-3.5" />
                );
                return (
                  <div
                    key={item}
                    className={`${visibleIndicators[item] ? 'bg-surfaceColor' : 'bg-shadowColor'} border border-borderColor rounded-full flex gap-2 py-1.5 px-3 items-center shadow-sm cursor-pointer transition-colors`}
                    onClick={() => toggleIndicator(item)}
                  >
                    <div
                      className={`${visibleIndicators[item] ? colorConfig.bg + ' ' + colorConfig.text : 'bg-gray-200 text-gray-500'} rounded-full p-1.5 transition-colors`}
                    >
                      {icon}
                    </div>
                    <span
                      className={`text-sm ${visibleIndicators[item] ? 'text-gray-600' : 'text-gray-400'} dark:text-gray-400 transition-colors capitalize`}
                    >
                      {item}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {isLoading ? (
            <Loading/>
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
                    tick={<AxisTick axis="xAxis" />}
                    tickLine={{ stroke: '#9CA3AF' }}
                    axisLine={{ stroke: '#4B5563' }}
                    padding={{ left: 50, right: 50 }}
                    scale="point"
                    interval={0}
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
                    const lineColor = PPE_LINE_COLORS[item] || '#000000';

                    // Only render line if the indicator is visible
                    return visibleIndicators[item] ? (
                      <Line
                        key={item}
                        type="monotone"
                        dataKey={item}
                        name={item.charAt(0).toUpperCase() + item.slice(1)} // Capitalize first letter
                        stroke={lineColor}
                        strokeWidth={2}
                        dot={{ r: 3, fill: lineColor }}
                        activeDot={{ r: 4, fill: lineColor }}
                        isAnimationActive={isVisible}
                        animationDuration={1500}
                        animationBegin={index * 300}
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
                      