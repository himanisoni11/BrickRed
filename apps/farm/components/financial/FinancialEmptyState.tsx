import React from 'react';
import { FiDollarSign, FiBarChart2 } from 'react-icons/fi';

interface FinancialEmptyStateProps {
  mode: 'ASSET_VALUATION' | 'BALANCE_SHEET';
}

const FinancialEmptyState: React.FC<FinancialEmptyStateProps> = ({ mode }) => {
  const content =
    mode === 'ASSET_VALUATION'
      ? {
          icon: <FiDollarSign size={48} className="mx-auto mb-4 text-headerColor" />,
          title: 'No asset valuations found',
          text: 'Upload an asset valuation sheet or add entries to get started.',
        }
      : {
          icon: <FiBarChart2 size={48} className="mx-auto mb-4 text-headerColor" />,
          title: 'No balance sheet entries found',
          text: 'Upload a balance sheet or add entries to get started.',
        };

  return (
    <div className="p-8 text-center bg-surfaceColor min-h-60">
      <div className="text-headerColor mb-4">{content.icon}</div>
      <h3 className="text-lg font-medium text-headerColor mb-2">{content.title}</h3>
      <p className="text-textColor mb-4">{content.text}</p>
    </div>
  );
};

export default FinancialEmptyState;
