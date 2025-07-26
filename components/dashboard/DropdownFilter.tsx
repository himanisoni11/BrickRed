import React, { useState } from 'react';

interface Option {
  value: string;
  label: string;
  sub?: string;
}

interface DropdownFilterProps {
  filter: string;
  setFilter: (value: string) => void;
  options: Option[];    
  primaryColor?: string;
}

const DropdownFilter: React.FC<DropdownFilterProps> = ({ filter, setFilter, options, primaryColor = '#e53e3e' }) => {
  const [dropdownOpen, setDropdownOpen] = useState(false);

  return (
    <div className="relative">
      {/* Shorter button */}
      <button
        className="flex items-center px-4 py-1.5 text-xs font-medium bg-white dark:bg-surfaceColor border border-borderColor rounded-md shadow-sm hover:bg-hoverColor transition"
        style={{ minWidth: 120 }}
        onClick={() => setDropdownOpen(v => !v)}
        type="button"
      >
        {options.find(o => o.value === filter)?.label || 'Select'}
        <svg className="ml-2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>
      {dropdownOpen && (
        <div className="absolute left-0 mt-2 w-52 bg-white dark:bg-surfaceColor rounded-xl shadow-lg z-10 py-2">
          {options.map(option => {
            const selected = option.value === filter;
            return (
              <div key={option.value} className="px-2 py-1">
                <button
                  className={`flex items-center w-full px-3 py-2 text-left text-xs rounded-lg font-semibold text-headerColor`}
                  style={{
                    background: selected ? primaryColor : undefined,
                    color: selected ? '#fff' : undefined,
                  }}
                  onClick={() => {
                    setFilter(option.value);
                    setDropdownOpen(false);
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.background = primaryColor || '';
                    e.currentTarget.style.color = '#fff';
                  }}
                  onMouseLeave={e => {
                    if (!selected) {
                      e.currentTarget.style.background = '';
                      e.currentTarget.style.color = '';
                    }
                  }}
                >
                  {/* Dot - always gray, always visible */}
                  <span
                    className="inline-block w-4 h-4 rounded-full mr-3 border bg-gray-200 border-gray-300"
                  />
                  <span>
                    {option.label}
                    {option.sub && (
                      <span className="text-[10px] text-gray-400 font-normal ml-1">{option.sub}</span>
                    )}
                  </span>
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default DropdownFilter;
