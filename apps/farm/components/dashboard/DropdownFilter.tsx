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
    <div className="relative w-full sm:w-auto">
      {/* Shorter button */}
      <button
        className="flex items-center px-3 sm:px-4 py-2 sm:py-1.5 rounded-md shadow-sm transition w-full sm:w-auto sm:min-w-[153px] sm:h-[40px]"
        style={{
          minWidth: 120,
          height: 44,
          background: '#F9F9F9',
          border: '1px solid #707070',
          borderRadius: '5px',
          opacity: 1,
          transition: 'background 0.3s ease-out, border 0.3s ease-out',
        }}
        onMouseEnter={e => {
          e.currentTarget.style.background = '#F9F9F9';
          e.currentTarget.style.border = '1px solid #707070';
        }}
        onMouseLeave={e => {
          e.currentTarget.style.background = '#F9F9F9';
          e.currentTarget.style.border = '1px solid #707070';
        }}
        onClick={() => setDropdownOpen(v => !v)}
        type="button"
      >
        <span
          style={{
            fontFamily: 'Poppins, sans-serif',
            fontWeight: 500,
            fontSize: '15px',
            lineHeight: '21px',
            textAlign: 'left',
            letterSpacing: '0px',
            color: '#666666',
            opacity: 1,
            flex: 1,
          }}
          className="text-sm sm:!text-[15px] sm:!leading-[21px]"
        >
          {options.find(o => o.value === filter)?.label || 'Select'}
        </span>
        <svg
          width={12}
          height={8}
          style={{
            marginLeft: '8px',
            transition: 'fill 0.3s ease-out, opacity 0.3s ease-out',
            opacity: 1,
          }}
          fill="none"
          viewBox="0 0 12 8"
        >
          <path
            d="M2 2l4 4 4-4"
            stroke="#8A8A8F"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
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
