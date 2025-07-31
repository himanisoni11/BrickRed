import React, { useState } from 'react';
import { useRouter } from 'next/router';
import { GetServerSidePropsContext } from 'next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { useFinancial } from 'hooks/herdManagement/financial/useFinancial';
import PageHeader from 'components/shared/PageHeader';
import { Loading } from 'components/shared';
import AnalyticsOverview from '@/components/financial/AnalyticsOverview';
import PastureAnalytics from 'components/financial/PastureAnalytics';
import FinancialMetrics from '@/components/financial/FinancialMetrics';
import CurrencySelector from '@/components/financial/CurrencySelector';

export default function FinancialPage() {
  const { query } = useRouter();
  const slug = query.slug as string;
  
  // State for currency selection
  const [selectedCurrency, setSelectedCurrency] = useState('USD');
  
  // Use financial hook
  const { 
    financial, 
    isLoading, 
    isError,
    error
  } = useFinancial(slug);

  // Loading state
  if (isLoading) return <Loading />;
  
  if (isError) return (
    <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 p-4 rounded-md mx-8 my-4">
      Error loading financial data: {error?.message || 'Unknown error'}
    </div>
  );

  return (
    <div className="space-y-4 h-full flex flex-col py-5 px-4 lg:px-8">
      {/* Header section */}
      <PageHeader title="Financial Dashboard" backUrl={`/teams/${slug}/manage`}>
        <CurrencySelector
          selectedCurrency={selectedCurrency}
          onCurrencyChange={setSelectedCurrency}
        />
      </PageHeader>

      {/* Overview Cards */}
      <AnalyticsOverview 
        analytics={financial.overview}
        currency={selectedCurrency}
      />

      {/* Financial Metrics */}
      <FinancialMetrics 
        analytics={financial}
        currency={selectedCurrency}
      />

      {/* Pasture Analytics */}
      <PastureAnalytics 
        analytics={financial.pastures}
        currency={selectedCurrency}
      />
    </div>
  );
}

export async function getServerSideProps({
  locale,
}: GetServerSidePropsContext) {
  return {
    props: {
      ...(locale ? await serverSideTranslations(locale, ['common']) : {}),
    },
  };
}
