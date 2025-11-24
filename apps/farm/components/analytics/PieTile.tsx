import React from "react";
import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts";
import Link from "next/link";

export type PieTileItem = {
  label: string;
  value: number;
  color: string;
};

export type PieTileProps = {
  title: string;
  subtitle: string;
  total: number;
  items: PieTileItem[];
  viewAll?: boolean;
  viewAllLabel?: string;
  onViewAll?: () => void;
  viewAllHref?: string; // <-- Add this prop
  totalLabel?: string;
};

export default function PieTile({
  title,
  subtitle,
  total,
  items,
  viewAll,
  viewAllLabel = "View All",
  onViewAll,
  viewAllHref, // <-- Accept prop
  totalLabel = "Total Events",
}: PieTileProps) {
  return (
    <div className="bg-white rounded-xl shadow-sm p-5 flex flex-col h-full">
      {/* Title row with View All inline */}
      <div className="flex justify-between items-center mb-1">
        <div>
          <div className="font-semibold text-lg">{title}</div>
          <div className="text-xs text-gray-500">{subtitle}</div>
        </div>
        {viewAll && viewAllHref ? (
          <Link
            href={viewAllHref}
            className="text-xs font-medium text-textColor"
          >
            {viewAllLabel}
          </Link>
        ) : viewAll && (
          <button
            className="text-xs text-textColor font-medium"
            onClick={onViewAll}
          >
            {viewAllLabel}
          </button>
        )}
      </div>
      <div className="flex gap-6 items-center flex-1 min-h-[160px] mt-4 mr-2">
        <div className="relative flex items-center" style={{ minWidth: 140, minHeight: 140 }}>
          <ResponsiveContainer width={140} height={140}>
            <PieChart>
              <Pie
                data={items}
                dataKey="value"
                nameKey="label"
                cx="50%"
                cy="50%"
                outerRadius={70}
                innerRadius={45}
                label={false}
                isAnimationActive={false}
                stroke="none"
              >
                {items.map((entry, idx) => (
                  <Cell key={`cell-${idx}`} fill={entry.color} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
          {/* Centered total */}
          <div className="absolute left-0 right-0 top-0 bottom-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-xs text-gray-700 font-medium" style={{ lineHeight: 1, marginTop: 4 }}>{totalLabel}</span>
              <span className="text-2xl text-headerColor" style={{ marginTop: 2 }}>{total}</span>
          </div>
        </div>
        <div
          className="flex flex-col gap-3 self-center"
          style={{ minWidth: 140, maxWidth: 180, width: '100%' }}
        >
          {items.map((item, idx) => (
            <div
              key={idx}
              className="flex items-center text-xs"
              style={{ width: '100%' }}
            >
              <span
                className="inline-block w-2.5 h-2.5 rounded-full border mr-2"
                style={{ background: 'white', borderColor: item.color, boxShadow: `0 0 0 1.5px ${item.color}` }}
              />
              <span
                className="text-gray-700 whitespace-nowrap"
                style={{ color: item.color, flex: 1, textAlign: 'left' }}
              >
                {item.label}
              </span>
              <span
                className="font-bold text-gray-900 text-base"
                style={{ fontWeight: 700, minWidth: 32, textAlign: 'right' }}
              >
                {item.value}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
