import Badge from '@/components/shared/Badge';
import { useTranslation } from 'next-i18next';
import ButtonFromTheme from '../ButtonFromTheme';
import { AnimatePresence, motion } from 'framer-motion';

const trClass =
  'bg-white border-0 dark:border border-borderColor dark:bg-surfaceColor bg-surfaceColor';
const tdClassBase = 'px-6 py-3 text-sm text-textColor';
const tdClass = `whitespace-nowrap ${tdClassBase}`;
const tdClassWrap = `break-all ${tdClassBase}`;

export interface TableBodyCell {
  wrap?: boolean;
  text?: string;
  minWidth?: number;
  element?: React.JSX.Element;
  buttons?: {
    text: string;
    color?: string;
    onClick: () => void;
  }[];
  badge?: {
    text: string;
    color: string;
  };
  actions?: {
    text: string;
    icon: React.JSX.Element;
    onClick: (event?: React.MouseEvent) => void;
    destructive?: boolean;
    condition?: boolean; // New: conditional rendering
  }[];
}

export interface TableBodyType {
  id: string;
  cells: TableBodyCell[];
}

export const TableBody = ({
  cols,
  body,
  noMoreResults,
}: {
  cols: string[];
  body: TableBodyType[];
  noMoreResults?: boolean;
}) => {
  const { t } = useTranslation('common');

  if (noMoreResults) {
    return (
      <tbody>
        <tr>
          <td
            colSpan={cols.length + 1}
            className="px-6 py-3 dark:bg-backgroundColor text-center text-sm text-gray-500 dark:text-textColor"
          >
            {t('no-more-results')}
          </td>
        </tr>
      </tbody>
    );
  }

  return (
    <tbody>
      <AnimatePresence>
        {body.map((row, rowIndex) => {
          return (
            <motion.tr
              key={row.id}
              layout
              initial={{ opacity: 1, height: "auto" }}
              exit={{ 
                opacity: 0,
                height: 0,
                transition: {
                  opacity: { duration: 0.2 },
                  height: { duration: 0.4, ease: "easeInOut" }
                }
              }}
              className={trClass}
              style={{ overflow: "hidden" }}
            >
              {row.cells?.map((cell: any, index: number) => {
                return (
                  <td
                    key={row.id + '-td-' + index}
                    className={`${cell.wrap ? tdClassWrap : tdClass}`}
                    style={
                      cell.minWidth ? { minWidth: `${cell.minWidth}px` } : {}
                    }
                  >
                    {!cell.buttons || cell.buttons?.length === 0 ? null : (
                      <div className="flex space-x-2">
                        {cell.buttons?.map((button: any, index: number) => {
                          return (
                            <ButtonFromTheme
                              key={row.id + '-button-' + index}
                              outline={true}
                              onClick={button.onClick}
                            >
                              {button.text}
                            </ButtonFromTheme>
                          );
                        })}
                      </div>
                    )}
                    {!cell.actions || cell.actions?.length === 0 ? null : (
                      <div className="flex space-x-2 justify-center">
                        {cell.actions
                          ?.filter((action: any) => action.condition !== false) // Filter out actions with condition: false
                          .map((action: any, index: number) => {
                            return (
                              <div
                                key={row.id + '-diva-' + index}
                                className="tooltip"
                                data-tip={action.text}
                              >
                                <button
                                  key={row.id + '-action-' + index}
                                  className={`p-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors flex items-center justify-center ${action.destructive ? 'text-red-500 hover:text-red-700' : 'text-gray-600 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200'}`}
                                  onClick={(e) => action.onClick(e)}
                                >
                                  {action.icon}
                                </button>
                              </div>
                            );
                          })}
                      </div>
                    )}
                    {cell.badge ? (
                      <Badge color={cell.badge.color}>{cell.badge.text}</Badge>
                    ) : null}
                    {cell.text ? cell.text : null}
                    {cell.element ? cell.element : null}
                  </td>
                );
              })}
            </motion.tr>
          );
        })}
      </AnimatePresence>
    </tbody>
  );
};
