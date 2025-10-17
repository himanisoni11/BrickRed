import React from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Dot
} from 'recharts';

interface AssetValuationChartProps {
  data: Array<{
    month: string;
    value: number;
    trend: number;
  }>;
  currentValue: number;
  averageValue: number;
  title: string;
  period: string;
}

const AssetValuationChart: React.FC<AssetValuationChartProps> = ({
  data,
  currentValue,
  averageValue,
  title,
  period
}) => {
  // Custom tooltip component
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const value = payload[0].value;
      const trend = payload[0].payload.trend;
      return (
        <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
          <p className="text-sm font-medium text-gray-900">{label}</p>
          <p className="text-sm text-blue-600">
            Value: ${value.toLocaleString()}
          </p>
          {trend !== undefined && (
            <p className={`text-sm ${trend >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {trend >= 0 ? '+' : ''}{trend.toFixed(3)}%
            </p>
          )}
        </div>
      );
    }
    return null;
  };

  // Custom dot component for the April highlight
  const CustomDot = (props: any) => {
    const { cx, cy, payload } = props;
    if (payload.month === 'Apr') {
      return (
        <Dot
          cx={cx}
          cy={cy}
          r={4}
          fill="#3b82f6"
          stroke="white"
          strokeWidth={2}
        />
      );
    }
    return null;
  };

  return (
    <div className="space-y-4">
      {/* Header with title and trend info */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center">
        <div>
          <h4 
            style={{
              fontFamily: 'Poppins, sans-serif',
              fontWeight: 600,
              fontSize: '18px',
              lineHeight: '27px',
              color: '#17355D',
            }}
            className="text-lg font-semibold text-gray-900"
          >
            {title}
          </h4>
          <p 
            style={{
              fontFamily: 'Poppins, sans-serif',
              fontWeight: 400,
              fontSize: '13px',
              lineHeight: '20px',
              color: '#5E6C84',
            }}
            className="text-sm text-gray-600"
          >
            Current USDA Value
          </p>
        </div>
        <div className="flex items-center mt-2 sm:mt-0 gap-3">
          <span 
            style={{
              fontFamily: 'Poppins, sans-serif',
              fontWeight: 400,
              fontSize: '13px',
              lineHeight: '20px',
              color: '#5E6C84',
            }}
            className="text-sm text-gray-500"
          >
            {period}
          </span>
          <div className="bg-black rounded-full px-3 py-1 text-xs text-white font-medium">
            +1.382 (3%)
          </div>
        </div>
      </div>

      {/* Chart Container */}
      <div className="h-48 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={data}
            margin={{
              top: 20,
              right: 30,
              left: 20,
              bottom: 20,
            }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis 
              dataKey="month" 
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 12, fill: '#666' }}
            />
            <YAxis 
              hide
              domain={['dataMin - 100', 'dataMax + 100']}
            />
            <Tooltip content={<CustomTooltip />} />
            
            {/* Main trend line with custom dot */}
            <Line
              type="monotone"
              dataKey="value"
              stroke="#3b82f6"
              strokeWidth={3}
              dot={<CustomDot />}
              activeDot={{ r: 6, fill: '#3b82f6' }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Period indicator */}
      <div className="text-left">
        <span 
          style={{
            fontFamily: 'Poppins, sans-serif',
            fontWeight: 600,
            fontSize: '14px',
            lineHeight: '21px',
            color: '#17355D',
          }}
          className="text-sm font-semibold text-gray-900"
        >
          {period}
        </span>
      </div>
    </div>
  );
};

export default AssetValuationChart;
     