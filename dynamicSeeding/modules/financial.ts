/**
 * Financial module for dynamic seeding (Herd Management)
 */

import { DATA_VOLUME, TIME_RANGE } from '../config';
import { prisma } from '../utils/helpers';

export interface BalanceSheetEntry {
  teamId: string;
  month: string;
  assets: number;
  liabilities: number;
  equity: number;
}

export interface AssetValuationEntry {
  teamId: string;
  month: string;
  assetType: string;
  value: number;
}


export async function createBalanceSheetEntries(teamId: string): Promise<BalanceSheetEntry[]> {
  // Simulate balance sheet entries for the team
  const entries: BalanceSheetEntry[] = [];
  for (let month = 0; month < 12; month++) {
    entries.push({
      teamId,
      month: `2025-${String(month + 1).padStart(2, '0')}`,
      assets: 100000 + month * 5000,
      liabilities: 50000 + month * 2500,
      equity: 50000 + month * 2500,
    });
  }
  // Optionally, insert into DB
  // await prisma.balanceSheet.createMany({ data: entries });
  return entries;
}


export async function createAssetValuationEntries(teamId: string): Promise<AssetValuationEntry[]> {
  // Simulate asset valuation entries for the team
  const entries: AssetValuationEntry[] = [];
  for (let month = 0; month < 12; month++) {
    entries.push({
      teamId,
      month: `2025-${String(month + 1).padStart(2, '0')}`,
      assetType: 'Livestock',
      value: 50000 + month * 2000,
    });
    entries.push({
      teamId,
      month: `2025-${String(month + 1).padStart(2, '0')}`,
      assetType: 'Equipment',
      value: 20000 + month * 1000,
    });
  }
  // Optionally, insert into DB
  // await prisma.assetValuation.createMany({ data: entries });
  return entries;
}

export async function seedFinancialData(teamId: string) {
  const balanceSheet = await createBalanceSheetEntries(teamId);
  const assetValuation = await createAssetValuationEntries(teamId);
  return { balanceSheet, assetValuation };
}
