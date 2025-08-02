/**
 * Financial module for dynamic seeding (Herd Management)
 */

import { BalanceSheetEntry, AssetValuation, Prisma } from '@prisma/client';
import { FINANCIAL_DATA, TIME_RANGE } from '../config';
import { prisma, getDateDaysAgo } from '../utils/helpers';

/**
 * Create balance sheet entries for a team
 */
export async function createBalanceSheetEntries(teamId: string): Promise<BalanceSheetEntry[]> {
  console.log(`Creating balance sheet entries for team ${teamId}...`);
  
  if (!FINANCIAL_DATA.enabled || !FINANCIAL_DATA.balanceSheet.enabled) {
    console.log('Balance sheet generation is disabled in configuration');
    return [];
  }

  // First, create a BalanceSheet
  const balanceSheet = await prisma.balanceSheet.create({
    data: {
      teamId,
      name: `Seeded Balance Sheet ${new Date().toISOString().split('T')[0]}`,
      fileName: 'seeded_balance_sheet.csv',
    },
  });
  
  const entries: Prisma.BalanceSheetEntryCreateManyInput[] = [];
  const { baseValues, monthlyGrowth, monthsOfData } = FINANCIAL_DATA.balanceSheet;
  
  for (let month = 0; month < monthsOfData; month++) {
    const date = getDateDaysAgo((monthsOfData - 1 - month) * 30); // Approximate monthly intervals
    
    // Calculate growth multiplier for this month
    const growthMultiplier = Math.random() * (monthlyGrowth.max - monthlyGrowth.min) + monthlyGrowth.min;
    const cumulativeGrowth = Math.pow(growthMultiplier, month);
    
    // Assets
    const assetEntries: Prisma.BalanceSheetEntryCreateManyInput[] = [
      {
        teamId,
        balanceSheetId: balanceSheet.id,
        type: 'ASSET',
        name: 'Cash and Cash Equivalents',
        value: Math.round((baseValues.cashAndEquivalents * cumulativeGrowth) * 100) / 100,
        description: 'Bank accounts and short-term investments',
        date,
      },
      {
        teamId,
        balanceSheetId: balanceSheet.id,
        type: 'ASSET',
        name: 'Livestock',
        value: Math.round((baseValues.livestock * cumulativeGrowth) * 100) / 100,
        description: 'Cattle and other farm animals',
        date,
      },
      {
        teamId,
        balanceSheetId: balanceSheet.id,
        type: 'ASSET',
        name: 'Equipment',
        value: Math.round((baseValues.equipment * (cumulativeGrowth * 0.95)) * 100) / 100, // Equipment depreciates slightly
        description: 'Farm machinery and equipment',
        date,
      },
      {
        teamId,
        balanceSheetId: balanceSheet.id,
        type: 'ASSET',
        name: 'Land',
        value: Math.round((baseValues.land * (1 + month * 0.002)) * 100) / 100, // Land appreciates slowly
        description: 'Farm land and buildings',
        date,
      },
    ];
    
    // Liabilities
    const liabilityEntries: Prisma.BalanceSheetEntryCreateManyInput[] = [
      {
        teamId,
        balanceSheetId: balanceSheet.id,
        type: 'LIABILITY',
        name: 'Accounts Payable',
        value: Math.round((baseValues.accountsPayable * cumulativeGrowth) * 100) / 100,
        description: 'Short-term debts to suppliers',
        date,
      },
      {
        teamId,
        balanceSheetId: balanceSheet.id,
        type: 'LIABILITY',
        name: 'Loans Payable',
        value: Math.round((baseValues.loansPayable * (1 - month * 0.01)) * 100) / 100, // Loans get paid down
        description: 'Long-term farm loans',
        date,
      },
    ];
    
    // Equity
    const totalAssets = assetEntries.reduce((sum, entry) => sum + entry.value, 0);
    const totalLiabilities = liabilityEntries.reduce((sum, entry) => sum + entry.value, 0);
    const equityEntries: Prisma.BalanceSheetEntryCreateManyInput[] = [
      {
        teamId,
        balanceSheetId: balanceSheet.id,
        type: 'EQUITY',
        name: 'Owner Equity',
        value: Math.round((totalAssets - totalLiabilities) * 100) / 100,
        description: 'Net worth of the farm operation',
        date,
      },
    ];
    
    // Combine all entries for this month
    const monthEntries = [...assetEntries, ...liabilityEntries, ...equityEntries];
    entries.push(...monthEntries);
  }
  
  // Insert into database
  const createdEntries = await prisma.balanceSheetEntry.createMany({
    data: entries,
  });
  
  console.log(`Created ${createdEntries.count} balance sheet entries`);
  
  // Return the created entries by fetching them from the database
  const balanceSheetEntries = await prisma.balanceSheetEntry.findMany({
    where: { teamId, balanceSheetId: balanceSheet.id },
    orderBy: { date: 'desc' },
  });
  
  return balanceSheetEntries;
}

/**
 * Create asset valuation entries for a team
 */
export async function createAssetValuationEntries(teamId: string): Promise<AssetValuation[]> {
  console.log(`Creating asset valuation entries for team ${teamId}...`);
  
  if (!FINANCIAL_DATA.enabled || !FINANCIAL_DATA.assetValuation.enabled) {
    console.log('Asset valuation generation is disabled in configuration');
    return [];
  }

  // First, create an AssetValuationSheet
  const assetValuationSheet = await prisma.assetValuationSheet.create({
    data: {
      teamId,
      name: `Seeded Asset Valuation ${new Date().toISOString().split('T')[0]}`,
      fileName: 'seeded_asset_valuation.csv',
    },
  });
  
  const entries: Prisma.AssetValuationCreateManyInput[] = [];
  const { assetTypes, baseValues, volatility, monthsOfData } = FINANCIAL_DATA.assetValuation;
  
  for (let month = 0; month < monthsOfData; month++) {
    const date = getDateDaysAgo((monthsOfData - 1 - month) * 30); // Approximate monthly intervals
    
    for (const assetType of assetTypes) {
      if (!baseValues[assetType]) {
        console.warn(`No base value configured for asset type: ${assetType}`);
        continue;
      }
      
      // Calculate value with some volatility
      const baseValue = baseValues[assetType];
      const assetVolatility = volatility[assetType] || 0.1;
      const randomFactor = 1 + (Math.random() - 0.5) * 2 * assetVolatility;
      const trendFactor = 1 + (month * 0.005); // Small upward trend over time
      
      const entry: Prisma.AssetValuationCreateManyInput = {
        teamId,
        assetValuationSheetId: assetValuationSheet.id,
        assetType,
        value: Math.round((baseValue * randomFactor * trendFactor) * 100) / 100,
        source: Math.random() > 0.7 ? 'USDA' : 'Manual', // 30% chance of USDA source
        date,
      };
      
      entries.push(entry);
    }
  }
  
  // Insert into database
  const createdEntries = await prisma.assetValuation.createMany({
    data: entries,
  });
  
  console.log(`Created ${createdEntries.count} asset valuation entries`);
  
  // Return the created entries by fetching them from the database
  const assetValuations = await prisma.assetValuation.findMany({
    where: { teamId, assetValuationSheetId: assetValuationSheet.id },
    orderBy: { date: 'desc' },
  });
  
  return assetValuations;
}

/**
 * Seed all financial data for a team
 */
export async function seedFinancialData(teamId: string) {
  console.log(`Seeding financial data for team ${teamId}...`);
  
  if (!FINANCIAL_DATA.enabled) {
    console.log('Financial data generation is disabled in configuration');
    return { balanceSheet: 'Disabled in config', assetValuation: 'Disabled in config' };
  }
  
  const balanceSheet = await createBalanceSheetEntries(teamId);
  const assetValuation = await createAssetValuationEntries(teamId);
  
  console.log('Financial data seeding completed');
  return { balanceSheet, assetValuation };
}
