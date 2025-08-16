import { TableHeader } from './TableHeader';
import { TableBody, TableBodyType } from './TableBody';
import { useState, ReactNode } from 'react';
import ButtonFromTheme from '../ButtonFromTheme';

const tableWrapperClass =
  'relative bg-backgroundColor rounded-[20px] border border-borderColor opacity-100 custom-table-scrollbar';
const tableClass = 'w-full text-left text-sm text-gray-500 dark:text-textColor table-fixed';

export const Table = ({
  heading,
  cols,
  body,
  noMoreResults,
  onPageChange,
  totalPages,
  currentPage: externalCurrentPage, // Accept current page from parent
  showDropdown = true,
  customDropdown = null,
  actionConditions = {}, // New: conditions for actions
}: {
  heading?: string | ReactNode;
  cols: string[];
  body: TableBodyType[];
  noMoreResults?: boolean;
  onPageChange?: (page: number) => void;
  totalPages?: number;
  currentPage?: number; // New prop to control pagination from outside
  showDropdown?: boolean;
  customDropdown?: ReactNode;
  actionConditions?: Record<string, boolean>; // New: action visibility conditions
}) => {
  // Use external current page if provided, otherwise manage internally
  const [internalCurrentPage, setInternalCurrentPage] = useState(1);
  const currentPage = externalCurrentPage !== undefined ? externalCurrentPage : internalCurrentPage;

  const handlePageChange = (newPage: number) => {
    // Only update internal state if we're not controlled externally
    if (externalCurrentPage === undefined) {
      setInternalCurrentPage(newPage);
    }
    
    // Call the parent's onPageChange handler
    if (onPageChange) {
      onPageChange(newPage);
    }
  };

  // Process body to apply action conditions
  const processedBody = body.map(row => ({
    ...row,
    cells: row.cells.map(cell => {
      if (cell.actions) {
        const processedActions = cell.actions.map(action => {
          const conditionResult = actionConditions[action.text] !== false && action.condition !== false;
          
          return {
            ...action,
            condition: conditionResult
          };
        });
        
        return {
          ...cell,
          actions: processedActions
        };
      }
      return cell;
    })
  }));

  return (
    /* eslint-disable i18next/no-literal-string */
    <div
      className={tableWrapperClass}
      role="region"
      aria-label="Data Table"
      tabIndex={0}
    >
      {heading && (
        <div className="relative flex flex-col sm:flex-row justify-between items-center p-4 bg-white dark:bg-backgroundColor overflow-visible z-[9999]">
          <div className="mb-2 sm:mb-0 text-center sm:text-left">
            {typeof heading === 'string' ? (
              <h2 className="text-md text-headerColor font-normal">{heading}</h2>
            ) : (
              heading
            )}
          </div>

          {/* Render custom dropdown if provided */}
          {customDropdown && <div className="relative z-10">{customDropdown}</div>}

          {/* Render default dropdown if showDropdown is true and no custom dropdown */}
          {showDropdown && !customDropdown && (
            <div className="relative w-full sm:w-32 z-10">
              <select className="bg-backgroundColor text-headerColor hover:bg-hoverColor border border-borderColor rounded-lg w-full opacity-100 block appearance-none px-4 py-2 pr-8 leading-tight focus:outline-none focus:shadow-none">
                <option value="">All</option>
                <option value="">Some</option>
                {/* Add options here */}
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-textColor">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="h-4"
                >
                  <path
                    fillRule="evenodd"
                    d="M12.53 16.28a.75.75 0 0 1-1.06 0l-7.5-7.5a.75.75 0 0 1 1.06-1.06L12 14.69l6.97-6.97a.75.75 0 1 1 1.06 1.06l-7.5 7.5Z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
            </div>
          )}
        </div>
      )}
      <div className="w-full custom-table-scrollbar overflow-hidden">
        <table className={tableClass} style={{ tableLayout: "fixed", width: "100%" }}>
          <TableHeader cols={cols} />
          <TableBody cols={cols} body={processedBody} noMoreResults={noMoreResults} />
        </table>
      </div>
      {onPageChange && totalPages && totalPages > 1 && (
        <div className="flex flex-col sm:flex-row justify-between items-center p-4 border border-borderColor bg-surfaceColor">
          <ButtonFromTheme
            className="btn btn-primary mb-2 sm:mb-0 w-full sm:w-auto"
            onClick={() => handlePageChange(currentPage - 1)}
            disabled={currentPage === 1}
          >
            Previous
          </ButtonFromTheme>
          <span className="text-center mb-2 sm:mb-0 text-headerColor">
            Page {currentPage} of {totalPages}
          </span>
          <ButtonFromTheme
            className="btn btn-primary w-full sm:w-auto"
            onClick={() => handlePageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
          >
            Next
          </ButtonFromTheme>
        </div>
      )}
    </div>
    /* eslint-disable i18next/no-literal-string */
  );
};