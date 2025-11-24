import React, { useState } from 'react';
import { Line } from 'react-chartjs-2';
import { 
  Chart as ChartJS, 
  CategoryScale, 
  LinearScale, 
  PointElement, 
  LineElement, 
  Title, 
  Tooltip, 
  Legend,
  Filler,
  ChartOptions,
  ChartData
} from 'chart.js';

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

// Define time range options
const TIME_RANGES = {
  WEEK: 'Last Week',
  MONTH: 'Last Month',
  QUARTER: 'Last Quarter',
  YEAR: 'Last Year',
  MONTH_WISE: 'Month Wise'
};

interface AnimalsGraphProps {
  activeData?: number[];
  femaleData?: number[];
  maleData?: number[];
  labels?: string[];
  activeTotalCount?: number;
  femaleTotalCount?: number;
  maleTotalCount?: number;
}

const AnimalsGraph: React.FC<AnimalsGraphProps> = ({
  activeData = [3000, 3100, 3050, 2900, 3000, 3200],
  femaleData = [4000, 4200, 4100, 3900, 4150, 4000],
  maleData = [1500, 1700, 1600, 1900, 2000, 2500],
  labels = ['Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul'],
  activeTotalCount = 2545,
  femaleTotalCount = 2070,
  maleTotalCount = 489
}) => {
  const [timeRange, setTimeRange] = useState(TIME_RANGES.MONTH_WISE);
  
  const chartOptions: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false
      },
      tooltip: {
        enabled: true,
        backgroundColor: 'white',
        titleColor: '#333',
        bodyColor: '#666',
        borderColor: '#ddd',
        borderWidth: 1,
        padding: 10,
        cornerRadius: 8,
        usePointStyle: true,
        callbacks: {
          title: (context) => {
            // Show month and year in title
            const index = context[0].dataIndex;
            const label = labels[index];
            return `${label} 2025`;
          },
          // Disable default labels
          label: () => '',
          // Create custom formatted tooltip content
          afterLabel: (context) => {
            const dataIndex = context.dataIndex;
            const datasetIndex = context.datasetIndex;
            
            // Return only the relevant data based on dataset
            if (datasetIndex === 0) {  // Active
              return [
                `• Active: ${activeData[dataIndex]}`,
                `• Female: ${femaleData[dataIndex]}`,
                `• Male: ${maleData[dataIndex]}`
              ];
            }
            // Don't return anything for other datasets to avoid duplication
            return [];
          },
        },
        titleFont: { 
          size: 14,
          weight: 'bold'
        },
        bodyFont: {
          size: 12
        },
        // Only trigger the tooltip for one dataset to avoid duplicates
        mode: 'nearest',
        intersect: false
      },
    },
    scales: {
      x: {
        grid: {
          display: false,
        },
      },
      y: {
        grid: {
          color: '#f0f0f0',
        },
        min: 0,
        max: Math.max(...activeData, ...femaleData, ...maleData) * 1.1,
        ticks: {
          stepSize: 1000,
          callback: (value) => Number(value) === 0 ? '0' : `${Number(value) / 1000}k`
        }
      }
    },
    elements: {
      point: {
        radius: 0,
        hoverRadius: 5,
      },
      line: {
        tension: 0.4,
      }
    }
  };

  const chartData: ChartData<'line'> = {
    labels,
    datasets: [
      {
        label: 'Active Animals',
        data: activeData,
        borderColor: '#22C55E',
        backgroundColor: 'rgba(34, 197, 94, 0.1)',
        fill: true,
        pointBackgroundColor: '#22C55E',
        pointHoverBackgroundColor: '#22C55E',
        pointBorderColor: '#fff',
        pointHoverBorderColor: '#fff',
        // Show all points (not just one)
        pointRadius: 3,
        pointHoverRadius: 6,
      },
      {
        label: 'Females',
        data: femaleData,
        borderColor: '#FF6384',
        backgroundColor: 'rgba(255, 99, 132, 0.1)',
        fill: true,
        pointBackgroundColor: '#FF6384',
        pointHoverBackgroundColor: '#FF6384',
        pointBorderColor: '#fff',
        pointHoverBorderColor: '#fff',
        pointRadius: 3,
        pointHoverRadius: 6,
      },
      {
        label: 'Males',
        data: maleData,
        borderColor: '#36A2EB',
        backgroundColor: 'rgba(54, 162, 235, 0.1)',
        fill: true,
        pointBackgroundColor: '#36A2EB',
        pointHoverBackgroundColor: '#36A2EB',
        pointBorderColor: '#fff',
        pointHoverBorderColor: '#fff',
        pointRadius: 3,
        pointHoverRadius: 6,
      }
    ]
  };

  return (
    <>
      <div className="flex justify-between items-center mb-4">
        <div>
          <div className="font-semibold text-lg">Animals</div>
          <p className="text-xs text-gray-500">Animal count over time</p>
        </div>
        <select 
          value={timeRange}
          onChange={(e) => setTimeRange(e.target.value)}
          className="border border-gray-200 rounded px-3 py-1 text-sm bg-white"
        >
          {Object.entries(TIME_RANGES).map(([key, value]) => (
            <option key={key} value={value}>
              {value}
            </option>
          ))}
        </select>
      </div>
      
      {/* Chart */}
      <div className="flex-grow">
        <div className="w-full h-52">
          <Line 
            options={chartOptions} 
            data={chartData} 
          />
        </div>
      </div>
      
      {/* Bottom legend */}
      <div className="flex items-center justify-center gap-6 mt-4">
        <div className="flex items-center">
          <div className="w-2 h-2 rounded-full bg-green-500 mr-1"></div>
          <span className="text-xs">Active Animals</span>
        </div>
        <div className="flex items-center">
          <div className="w-2 h-2 rounded-full bg-pink-500 mr-1"></div>
          <span className="text-xs">Females</span>
        </div>
        <div className="flex items-center">
          <div className="w-2 h-2 rounded-full bg-blue-500 mr-1"></div>
          <span className="text-xs">Males</span>
        </div>
      </div>
    </>
  );
};

export default AnimalsGraph;
