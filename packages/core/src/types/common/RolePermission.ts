import { Resource } from '../enums';

export interface RolePermission {
  id: number;
  resource: Resource;
  teamRoleId: string;
  action: number;

  // Relations
  role?: any;
}

export type CreateRolePermissionInput = Omit<RolePermission, 'id' | 'role'>;
export type UpdateRolePermissionInput = Pick<RolePermission, 'action'>;
