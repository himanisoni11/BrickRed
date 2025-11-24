import React from 'react';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Legend
} from 'recharts';

interface LivestockValueChartProps {
  data: Array<{
    name: string;
    value: number;
    count: number;
    color: string;
  }>;
  totalValue: number;
}

const LivestockValueChart: React.FC<LivestockValueChartProps> = ({
  data,
  totalValue
}) => {
  // Custom tooltip component
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
          <p className="text-sm font-medium text-gray-900">{data.name}</p>
          <p className="text-sm text-gray-600">
            Count: {data.count} animals
          </p>
          <p className="text-sm text-gray-600">
            Value: ${data.value.toLocaleString()}
          </p>
          <p className="text-sm text-gray-600">
            Percentage: {((data.value / totalValue) * 100).toFixed(1)}%
          </p>
        </div>
      );
    }
    return null;
  };

  // Custom label function
  const renderLabel = (entry: any) => {
    const percent = ((entry.value / totalValue) * 100).toFixed(0);
    return `${percent}%`;
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center">
        <div>
          <h4 
            style={{
              fontFamily: 'Poppins, sans-serif',
              fontWeight: 600,
              fontSize: '16px',
              lineHeight: '24px',
              color: '#17355D',
            }}
            className="font-semibold text-gray-900"
          >
            Livestock Distribution
          </h4>
          <p 
            style={{
              fontFamily: 'Poppins, sans-serif',
              fontWeight: 400,
              fontSize: '12px',
              lineHeight: '18px',
              color: '#5E6C84',
            }}
            className="text-sm text-gray-600"
          >
            By Classification Value
          </p>
        </div>
        <div className="text-right">
          <div 
            style={{
              fontFamily: 'Poppins, sans-serif',
              fontWeight: 600,
              fontSize: '18px',
              lineHeight: '27px',
              color: '#17355D',
            }}
            className="font-semibold"
          >
            ${totalValue.toLocaleString()}
          </div>
          <p 
            style={{
              fontFamily: 'Poppins, sans-serif',
              fontWeight: 400,
              fontSize: '12px',
              lineHeight: '18px',
              color: '#5E6C84',
            }}
            className="text-sm text-gray-600"
          >
            Total Value
          </p>
        </div>
      </div>

      {/* Chart Container */}
      <div className="h-32 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={renderLabel}
              outerRadius={50}
              fill="#8884d8"
              dataKey="value"
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default LivestockValueChart;
