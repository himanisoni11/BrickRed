export interface BalanceSheetEntry {
  id: string;
  teamId: string;
  type: string;
  name: string;
  value: number;
  description: string | null;
  date: Date;
  createdAt: Date;
  updatedAt: Date;

  // Relations
  team?: any;
}

export type CreateBalanceSheetEntryInput = Omit<BalanceSheetEntry, 'id' | 'createdAt' | 'updatedAt' | 'team'>;
export type UpdateBalanceSheetEntryInput = Partial<CreateBalanceSheetEntryInput>;
