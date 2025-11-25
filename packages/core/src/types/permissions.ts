export type Action = 'create' | 'update' | 'read' | 'delete' | 'leave';

export type PermissionResource =
  | 'team'
  | 'team_member'
  | 'team_invitation'
  | 'team_sso'
  | 'team_dsync'
  | 'team_audit_log'
  | 'team_webhook'
  | 'team_payments'
  | 'team_licenses'
  | 'team_api_key'
  | 'location'
  | 'license';

export interface Permission {
  resource: PermissionResource;
  actions: Action[] | '*';
}

export enum ActionEnumFlags {
  CREATE = 1, // 2^0
  READ = 2, // 2^1
  UPDATE = 4, // 2^2
  DELETE = 8, // 2^3
  LEAVE = 16, // 2^4
  ALL = CREATE | READ | UPDATE | DELETE | LEAVE,
}

// Helper type guards
export function isWildcardPermission(actions: Action[] | '*'): actions is '*' {
  return actions === '*';
}

export function hasPermission(
  permissions: Permission[],
  resource: PermissionResource,
  action: Action
): boolean {
  return permissions.some(
    (permission) =>
      permission.resource === resource &&
      (permission.actions === '*' || permission.actions.includes(action))
  );
}
