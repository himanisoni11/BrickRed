export interface Subscription {
  id: string;
  customerId: string;
  priceId: string;
  active: boolean;
  startDate: Date;
  endDate: Date;
  cancelAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export type CreateSubscriptionInput = Omit<Subscription, 'createdAt' | 'updatedAt'>;
export type UpdateSubscriptionInput = Partial<CreateSubscriptionInput>;
