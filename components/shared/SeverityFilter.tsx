import React, { useRef, useEffect, useState } from 'react';
import { ExclamationTriangleIcon } from '@heroicons/react/24/outline';
import classNames from 'classnames';

const SeverityFilter = ({
  selectedSeverity,
  severities,
  onSeverityChange,
}: {
  selectedSeverity: string | null;
  severities: string[];
  onSeverityChange: (e: { target: { value: string } }) => void;
}) => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(!open)}
        className={classNames(
          'p-2 rounded-md transition-colors duration-200',
          selectedSeverity
            ? 'text-orange-700 dark:text-orange-400'
            : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
        )}
        title="Severity Filter"
      >
        <ExclamationTriangleIcon className="w-5 h-5" />
      </button>

      {open && (
        <div className="absolute top-12 right-0 z-50 w-48 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700">
          <div className="p-2">
            <button
              onClick={() => {
                onSeverityChange({ target: { value: '' } } as any);
                setOpen(false);
              }}
              className={classNames(
                'block w-full text-left px-3 py-2 text-sm rounded-md transition-colors',
                !selectedSeverity
                  ? 'bg-blue-50 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400'
                  : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
              )}
            >
              All Severities
            </button>

            {severities.map((severity) => (
              <button
                key={severity}
                onClick={() => {
                  onSeverityChange({ target: { value: severity } } as any);
                  setOpen(false);
                }}
                className={classNames(
                  'block w-full text-left px-3 py-2 text-sm rounded-md transition-colors',
                  selectedSeverity === severity
                    ? 'bg-blue-50 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400'
                    : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
                )}
              >
                {severity}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default SeverityFilter;
