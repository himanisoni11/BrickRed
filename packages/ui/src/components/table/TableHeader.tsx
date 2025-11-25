const theadClass =
  'bg-gray-50 text-xs uppercase text-textColor dark:bg-backgroundColor dark:text-gray-400';
const trHeadClass = 'border-0 dark:border border-borderColor';
const thClass = 'px-6 py-3 font-thin text-[#8A8A8F] text-[13px]';

export const TableHeader = ({ cols }: { cols: string[] }) => {
  return (
    <thead className={theadClass}>
      <tr className={trHeadClass}>
        {cols.map((col, index) => (
          <th
            key={index}
            scope="col"
            className={`${thClass} ${
              col === 'Actions' ? 'text-center w-48' : index === 0 ? 'w-1/5' : 'w-1/6'
            }`}
          >
            {col}
          </th>
        ))}
      </tr>
    </thead>
  );
};