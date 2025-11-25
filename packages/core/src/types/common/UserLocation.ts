export interface UserLocation {
  id: string;
  userId: string;
  locationId: string;
  assignedAt: Date;
  isActive: boolean;
}

export type CreateUserLocationInput = Omit<UserLocation, 'id' | 'assignedAt'>;
export type UpdateUserLocationInput = Pick<UserLocation, 'isActive'>;
