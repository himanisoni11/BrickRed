import useSWR from 'swr';

export function useFinancial(teamSlug: string) {
  const fetcher = async (url: string) => {
    const res = await fetch(url);
    if (!res.ok) {
      const errorData = await res.json().catch(() => null);
      throw new Error(errorData?.error?.message || `HTTP ${res.status}`);
    }
    const data = await res.json();
    return data?.data?.financial || data?.data || data;
  };

  const { data, error, isLoading, mutate } = useSWR(
    teamSlug ? `/api/teams/${teamSlug}/manage/financial` : null,
    fetcher,
    {
      revalidateOnFocus: false,
      dedupingInterval: 60000,
      errorRetryCount: 3,
      errorRetryInterval: 1000,
    }
  );

  return {
    financial: data,
    isLoading,
    isError: !!error,
    error,
    mutate,
  };
}

export interface FinancialData {
  overview: {
    totalAnimals: number;
    activeAnimals: number;
    totalPastures: number;
    averageWeight: number;
    monthlyRevenue: number;
    monthlyCosts: number;
    monthlyProfit: number;
    averageUtilization: number;
    // Add real financial metrics
    totalAssets: number;
    totalLiabilities: number;
    totalEquity: number;
    netWorth: number;
  };
  financial: {
    monthlyRevenue: number;
    monthlyCosts: number;
    monthlyProfit: number;
    trends: Array<{
      month: string;
      revenue: number;
      costs: number;
      profit: number;
      purchases: number;
      sales: number;
      births: number;
      treatments: number;
    }>;
  };
  pastures: {
    averageUtilization: number;
    totalCapacity: number;
    analytics: Array<{
      id: string;
      name: string;
      currentAnimals: number;
      maxCapacity: number;
      utilizationRate: number;
      sizeAcres: number;
    }>;
  };
  // Add real balance sheet structure
  balanceSheet: {
    assets: {
      livestock: number;
      equipment: number;
      land: number;
      inventory: number;
      cash: number;
      total: number;
    };
    liabilities: {
      total: number;
      breakdown: Array<{
        name: string;
        value: number;
      }>;
    };
    equity: {
      total: number;
      breakdown: Array<{
        name: string;
        value: number;
      }>;
    };
  };
  charts: {
    assetValuation: {
      data: Array<{
        month: string;
        value: number;
        trend: number;
      }>;
      currentValue: number;
      averageValue: number;
      title: string;
      period: string;
    };
    monthlyTrends: {
      data: Array<{
        month: string;
        revenue: number;
        costs: number;
        profit: number;
      }>;
      period: string;
    };
    livestockValue: {
      data: Array<{
        name: string;
        value: number;
        count: number;
        color: string;
      }>;
      totalValue: number;
    };
  };
}
