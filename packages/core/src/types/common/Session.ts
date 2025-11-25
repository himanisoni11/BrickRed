export interface Session {
  id: string;
  sessionToken: string;
  userId: string;
  expires: Date;
}

export type CreateSessionInput = Omit<Session, 'id'>;
