import React, { useState } from 'react';
import { useRouter } from 'next/router';
import PageHeader from 'components/shared/PageHeader';
import BalanceSheetTable from 'components/financial/BalanceSheetTable';
import { Loading } from 'components/shared';
import CurrencySelector from '@/components/financial/CurrencySelector';
import { useFinancial } from 'hooks/herdManagement/useFinancial';
import AssetValuationTable from '@/components/financial/AssetValuationTable';

export default function FinancialPage() {
  const { query } = useRouter();
  const slug = query.slug as string;

  // State for currency selection
  const [selectedCurrency, setSelectedCurrency] = useState('USD');

  // Use financial hook for error/loading handling
  const { isLoading, isError, error } = useFinancial(slug);

  if (isLoading) return <Loading />;
  if (isError)
    return (
      <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 p-4 rounded-md mx-8 my-4">
        Error loading financial data: {error?.message || 'Unknown error'}
      </div>
    );

  return (
    <div className="space-y-4 h-full flex flex-col py-5 px-4 lg:px-8">
      <PageHeader title="Financial Dashboard" backUrl={`/teams/${slug}/manage`}>
        <CurrencySelector
          selectedCurrency={selectedCurrency}
          onCurrencyChange={setSelectedCurrency}
        />
      </PageHeader>
      <BalanceSheetTable teamSlug={slug} />
      <AssetValuationTable teamSlug={slug} />
      {/* ...add other financial components here... */}
    </div>
  );
}