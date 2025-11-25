export interface Service {
  id: string;
  description: string;
  features: string[];
  image: string;
  name: string;
  created: Date;
  createdAt: Date;
  updatedAt: Date;

  // Relations
  prices?: any[];
}

export type CreateServiceInput = Omit<Service, 'id' | 'createdAt' | 'updatedAt' | 'prices'>;
export type UpdateServiceInput = Partial<CreateServiceInput>;
