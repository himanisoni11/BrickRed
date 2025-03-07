import { useEffect, useState } from 'react';
import { Table } from '@/components/shared/table/Table';
import { Loading } from 'react-daisyui';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { subDays } from 'date-fns';
import { toZonedTime, format } from 'date-fns-tz';
import ExportToCSVButton from '@/components/shared/ExportToCSVButton';
import ButtonFromTheme from '@/components/shared/ButtonFromTheme';

const fetchTableData = async (query) => {
  const { page, pageSize, filters } = query;
  const params = new URLSearchParams();
  if (page) params.append('page', page.toString());
  if (pageSize) params.append('page_size', pageSize.toString());
  if (filters) {
    Object.keys(filters).forEach((key) => {
      if (key === 'start' || key === 'end') {
        params.append(
          key,
          format(
            toZonedTime(
              filters[key],
              Intl.DateTimeFormat().resolvedOptions().timeZone
            ),
            "yyyy-MM-dd'T'HH:mm:ssXXX"
          )
        );
      } else {
        params.append(key, filters[key]);
      }
    });
  }
  const response = await fetch(
    `http://132.145.163.159:8002/data?${params.toString()}`
  );
  const data = await response.json();
  console.log('Data for table: ', data);
  return data;
};

const HistoryPage = () => {
  const TZ = Intl.DateTimeFormat().resolvedOptions().timeZone;
  interface TableData {
    id: number;
    start: string;
    end: string;
    vendor_date: string;
    code: string;
    vendor: string;
    count: number;
  }

  const [data, setData] = useState<TableData[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isError, setIsError] = useState(false);
  const [page, setPage] = useState(1);
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [filters, setFilters] = useState({
    start: toZonedTime(subDays(new Date(), 1), TZ),
    end: toZonedTime(new Date(), TZ),
  });
  const [startDate, setStartDate] = useState(filters.start);
  const [endDate, setEndDate] = useState(filters.end);

  const refetch = async () => {
    setIsLoading(true);
    try {
      const result = await fetchTableData({
        page,
        pageSize: rowsPerPage,
        filters,
      });
      setData(result.data);
      setTotalPages(result.totalPages);
      setIsLoading(false);
    } catch (error) {
      console.error('Error fetching data:', error);
      setIsError(true);
      setIsLoading(false);
    }
  };

  const handleSearch = () => {
    setFilters({
      ...filters,
      start: startDate
        ? toZonedTime(startDate, TZ)
        : toZonedTime(subDays(new Date(), 1), TZ),
      end: endDate
        ? toZonedTime(endDate, TZ)
        : toZonedTime(subDays(new Date(), 1), TZ),
    });
    refetch();
  };

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
    refetch();
  };

  const tableData = data.map((item) => ({
    id: item.id.toString(),
    cells: [
      { text: item.start },
      { text: item.end },
      { text: item.vendor_date },
      { text: item.code },
      { text: item.vendor },
      { text: item.count.toString() },
    ],
  }));

  useEffect(() => {
    refetch();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, filters]);

  if (isLoading) return <Loading />;
  if (isError)
    return (
      // eslint-disable-next-line i18next/no-literal-string
      <div>Error loading data</div>
    );

  return (
    <div className="p-4">
      <div className="max-w-full overflow-x-auto">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between space-y-4 md:space-y-0 mb-4">
          <div className="flex flex-col md:flex-row md:space-x-4">
            <div className="flex-1">
              {/* eslint-disable-next-line i18next/no-literal-string */}
              <label className="block text-sm font-medium text-gray-700">
                Start Date
              </label>
              <DatePicker
                selected={startDate}
                onChange={(date) => setStartDate(date ? date : new Date())}
                showTimeSelect
                dateFormat="Pp"
                placeholderText="Start Date"
                className="bg-white w-full p-2 border border-gray-300 rounded-lg"
              />
            </div>
            <div className="flex-1">
              {/* eslint-disable-next-line i18next/no-literal-string */}
              <label className="block text-sm font-medium text-gray-700">
                End Date
              </label>
              <DatePicker
                selected={endDate}
                onChange={(date) => setEndDate(date ? date : new Date())}
                showTimeSelect
                dateFormat="Pp"
                placeholderText="End Date"
                className="bg-white w-full p-2 border border-gray-300 rounded-lg"
              />
            </div>
          </div>
          <div className="flex space-x-4">
            {/* eslint-disable-next-line i18next/no-literal-string */}
            <ButtonFromTheme onClick={handleSearch} className="btn btn-primary">
              Search
            </ButtonFromTheme>
            <ExportToCSVButton filters={filters} />
          </div>
        </div>
        <Table
          cols={['Start', 'End', 'Vendor Date', 'Code', 'Vendor', 'Count']}
          body={tableData}
          noMoreResults={data.length === 0}
          onPageChange={handlePageChange}
          totalPages={totalPages}
        />
      </div>
    </div>
  );
};

export default HistoryPage;
