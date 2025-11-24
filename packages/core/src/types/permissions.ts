export type Action = 'create' | 'update' | 'read' | 'delete' | 'leave';

export type Resource =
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

export type Permission = {
  resource: Resource;
  actions: Action[] | '*';
};

export enum ActionEnumFlags {
  CREATE = 1, // 2^0
  READ = 2, // 2^1
  UPDATE = 4, // 2^2
  DELETE = 8, // 2^3
  LEAVE = 16, // 2^4
  ALL = CREATE | READ | UPDATE | DELETE | LEAVE, // All of the actions OR'd
}

// Helper Functions
export function addAction(actions: number, action: ActionEnumFlags): number {
  return actions | action; // Add a flag
}

export function removeAction(actions: number, action: ActionEnumFlags): number {
  return actions & ~action; // Remove a flag
}

export function hasAction(actions: number, action: ActionEnumFlags): boolean {
  return (actions & action) !== 0; // Check a flag
}
