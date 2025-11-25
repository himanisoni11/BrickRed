export interface Price {
  id: string;
  billingScheme: string;
  currency: string;
  serviceId: string;
  amount: number | null;
  metadata: Record<string, any>;
  type: string;
  created: Date;

  // Relations
  service?: any;
}

export type CreatePriceInput = Omit<Price, 'id' | 'service'>;
