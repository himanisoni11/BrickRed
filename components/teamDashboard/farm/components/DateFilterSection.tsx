import { useTranslation } from 'next-i18next';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import ButtonFromTheme from '@/components/shared/ButtonFromTheme';
import classNames from 'classnames';
import { DateFilterProps } from '../types';

const DateFilterSection: React.FC<DateFilterProps> = ({
  startDate,
  endDate,
  setStartDate,
  setEndDate,
  handleSearch,
  handleQuickDateFilter,
  showFilters,
  theme
}) => {
  const { t } = useTranslation('common');

  return (
    <div className={classNames(
      "transition-all duration-300 overflow-hidden",
      showFilters ? "max-h-20 opacity-100 bg-surfaceColor border-t border-borderColor px-4 py-3" : "max-h-0 opacity-0 p-0 border-0 bg-transparent"
    )}>
      {showFilters && (
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center space-x-2">
            <DatePicker
              selected={startDate}
              onChange={(date) => setStartDate(date ? date : new Date())}
              showTimeSelect
              dateFormat="MMM d, yyyy h:mm aa"
              placeholderText={t('start_date')}
              className="text-sm bg-backgroundColor text-textColor border border-borderColor rounded-md py-1 px-2 w-44 focus:outline-none focus:ring-2 focus:ring-hoverColor"
            />
            
            <span className="text-textColor">—</span>
            
            <DatePicker
              selected={endDate}
              onChange={(date) => setEndDate(date ? date : new Date())}
              showTimeSelect
              dateFormat="MMM d, yyyy h:mm aa"
              placeholderText={t('end_date')}
              className="text-sm bg-backgroundColor text-textColor border border-borderColor rounded-md py-1 px-2 w-44 focus:outline-none focus:ring-2 focus:ring-hoverColor"
            />
            
            <ButtonFromTheme
              onClick={handleSearch}
              className="text-sm px-3 py-1 rounded-md bg-backgroundColor text-textColor border border-borderColor hover:bg-hoverColor hover:text-hoverTextColor transition-colors"
            >
              {t('apply_filter')}
            </ButtonFromTheme>
          </div>
          
          <div className="flex items-center space-x-1 ml-auto">
            <button
              onClick={() => handleQuickDateFilter(1)}
              className="text-xs px-3 py-2 bg-backgroundColor text-textColor border border-borderColor rounded-md hover:bg-hoverColor hover:text-hoverTextColor transition-colors text-base"
            >
              24h
            </button>
            <button
              onClick={() => handleQuickDateFilter(7)}
              className="text-xs px-3 py-2 bg-backgroundColor text-textColor border border-borderColor rounded-md hover:bg-hoverColor hover:text-hoverTextColor transition-colors text-base"
            >
              7d
            </button>
            <button
              onClick={() => handleQuickDateFilter(30)}
              className="text-xs px-3 py-2 bg-backgroundColor text-textColor border border-borderColor rounded-md hover:bg-hoverColor hover:text-hoverTextColor transition-colors text-base"
            >
              30d
            </button>
            <button
              onClick={() => handleQuickDateFilter(90)}
              className="text-xs px-3 py-2 bg-backgroundColor text-textColor border border-borderColor rounded-md hover:bg-hoverColor hover:text-hoverTextColor transition-colors text-base"
            >
              90d
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default DateFilterSection;
