import { EventType } from '../enums';

export interface Webhook {
  id: string;
  url: string;
  description: string;
  createdAt: Date;
  updatedAt: Date;
  eventTypes: EventType[];
  teamId: string;
  teamMemberId: string;

  // Relations
  team?: any;
  teamMember?: any;
}

export type CreateWebhookInput = Omit<Webhook, 'id' | 'createdAt' | 'updatedAt' | 'team' | 'teamMember'>;
export type UpdateWebhookInput = Partial<CreateWebhookInput>;
