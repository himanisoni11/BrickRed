import React from "react";

type PieTileItem = {
  label: string;
  value: number;
  color: string;
};

type PieTileProps = {
  title: string;
  subtitle: string;
  total: number;
  items: PieTileItem[];
  viewAll?: boolean;
  viewAllLabel?: string;
  onViewAll?: () => void;
};

export default function PieTile({
  title,
  subtitle,
  total,
  items,
  viewAll,
  viewAllLabel = "View All",
  onViewAll,
}: PieTileProps) {
  // Pie chart calculations
  const totalValue = items.reduce((sum, item) => sum + item.value, 0);
  let cumulative = 0;
  const pieSegments = items.map((item, idx) => {
    const startAngle = (cumulative / totalValue) * 360;
    cumulative += item.value;
    const endAngle = (cumulative / totalValue) * 360;
    return { ...item, startAngle, endAngle };
  });

  // SVG pie chart generator
  const renderPie = () => {
    const radius = 48;
    const center = 60;
    let paths: JSX.Element[] = [];
    pieSegments.forEach((seg, idx) => {
      const start = seg.startAngle * (Math.PI / 180);
      const end = seg.endAngle * (Math.PI / 180);
      const x1 = center + radius * Math.cos(start);
      const y1 = center + radius * Math.sin(start);
      const x2 = center + radius * Math.cos(end);
      const y2 = center + radius * Math.sin(end);
      const largeArc = seg.endAngle - seg.startAngle > 180 ? 1 : 0;
      paths.push(
        <path
          key={idx}
          d={`M${center},${center} L${x1},${y1} A${radius},${radius} 0 ${largeArc},1 ${x2},${y2} Z`}
          fill={seg.color}
        />
      );
    });
    return (
      <svg width={120} height={120} viewBox="0 0 120 120">
        {paths}
        <circle cx={60} cy={60} r={36} fill="#fff" />
        <text
          x={60}
          y={60}
          textAnchor="middle"
          dominantBaseline="middle"
          fontSize="22"
          fontWeight="bold"
          fill="#222"
        >
          {total}
        </text>
        <text
          x={60}
          y={80}
          textAnchor="middle"
          fontSize="12"
          fill="#888"
        >
          Total Events
        </text>
      </svg>
    );
  };

  return (
    <div className="bg-white rounded-xl shadow-sm p-5 flex flex-col h-full">
      <div className="flex justify-between items-center mb-2">
        <div>
          <div className="font-semibold text-lg">{title}</div>
          <div className="text-xs text-gray-500">{subtitle}</div>
        </div>
        {viewAll && (
          <button
            className="text-xs text-primary font-medium"
            onClick={onViewAll}
          >
            {viewAllLabel}
          </button>
        )}
      </div>
      <div className="flex gap-6 items-center flex-1">
        <div className="flex items-center justify-center">{renderPie()}</div>
        <div className="flex flex-col gap-2">
          {items.map((item, idx) => (
            <div key={idx} className="flex items-center gap-2 text-sm">
              <span
                className="inline-block w-3 h-3 rounded-full"
                style={{ background: item.color }}
              />
              <span className="text-gray-700">{item.label}</span>
              <span className="ml-auto font-semibold text-lg text-gray-900">{item.value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
