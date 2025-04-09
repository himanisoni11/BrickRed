import React from 'react';
import { FaExclamationTriangle, FaCheckCircle } from 'react-icons/fa';
import { FiMapPin, FiUser, FiClock } from 'react-icons/fi';

interface RealtimeAlertTileProps {
  alert: {
    id: number;
    type: string;
    location: string;
    user: string;
    time: string;
    severity: 'low' | 'medium' | 'high';
    resolved?: boolean; // Add resolved property
  };
  onResolve: (id: number) => void;
}

const RealtimeAlertTile: React.FC<RealtimeAlertTileProps> = ({ alert, onResolve }) => {
  return (
    <li className="p-2">
      <div className="border border-[#D5D5D5] dark:border-borderColor rounded-lg overflow-hidden bg-[#FBFBFB] dark:bg-backgroundColor h-[118px] relative">
        <div className="flex items-start p-3 h-full">
          {/* Left side icon - optimized size */}
          <div className="mr-3 flex-shrink-0">
            <div className="h-10 w-10 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
              {alert.resolved ? (
                <FaCheckCircle className="h-5 w-5
                " />
              ) : (
                <FaExclamationTriangle className="h-5 w-5 
                " />
              )}
            </div>
          </div>
          
          {/* Middle section with heading row and details */}
          <div className="flex-grow min-w-0">
            {/* Title row with horizontally aligned heading and resolve flag/button */}
            <div className="flex items-center justify-between mb-0.5">
              <h4 className="font-medium text-lg leading-tight font-['Poppins'] text-gray-900 dark:text-textColor truncate">
                {alert.type}
              </h4>
              
              {/* Resolved flag or resolve button aligned with heading */}
              {alert.resolved ? (
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-[#2FCD00] dark:bg-[#2FCD00]/80 text-white dark:text-white ml-2">
                  Resolved
                </span>
              ) : (
                <button
                  onClick={() => onResolve(alert.id)}
                  className="inline-flex items-center px-1.5 py-0.5 border border-gray-300 dark:border-borderColor text-xs leading-4 font-medium rounded-md text-gray-700 dark:text-textColor bg-white dark:bg-surfaceColor hover:bg-gray-50 dark:hover:bg-hoverColor focus:outline-none ml-2"
                >
                  <svg className="mr-0.5 h-2.5 w-2.5 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                  </svg>
                  Resolve
                </button>
              )}
            </div>
            
            {/* Details section - with reduced space-y value */}
            <div className="space-y-0.5 flex flex-col gap-1">
              <div className="flex items-center text-xs text-gray-600 dark:text-textColor">
                <FiMapPin className="h-3.5 w-3.5 flex-shrink-0 text-gray-500 dark:text-gray-400 mr-1.5" />
                <span className="truncate">{alert.location}</span>
              </div>
              <div className="flex items-center text-xs text-gray-600 dark:text-textColor">
                <FiUser className="h-3.5 w-3.5 flex-shrink-0 text-gray-500 dark:text-gray-400 mr-1.5" />
                <span className="truncate">{alert.user}</span>
              </div>
              <div className="flex items-center text-xs text-gray-600 dark:text-textColor">
                <FiClock className="h-3.5 w-3.5 flex-shrink-0 text-gray-500 dark:text-gray-400 mr-1.5" />
                <span className="truncate">{alert.time}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </li>
  );
};

export default RealtimeAlertTile;
