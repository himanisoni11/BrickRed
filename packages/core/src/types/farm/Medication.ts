export interface Medication {
  id: string;
  name: string;
  type: string | null;
  dosageForm: string | null;
  dosageInstructions: string | null;
  withdrawalPeriod: string | null;
  supplier: string | null;
  inventory: number | null;
  purchaseDate: Date | null;
  expirationDate: Date | null;
  notes: string | null;
  teamId: string;
  createdAt: Date;
  updatedAt: Date;

  // Relations
  team?: any;
  healthRecords?: any[];
}

export type CreateMedicationInput = Omit<Medication, 'id' | 'createdAt' | 'updatedAt' | 'team' | 'healthRecords'>;
export type UpdateMedicationInput = Partial<CreateMedicationInput>;
