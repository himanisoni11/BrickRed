import type { Action, PermissionResource, Permission } from '../types/permissions';
import usePermissions from './usePermissions';

const useCanAccess = () => {
  const { permissions, isError, isLoading } = usePermissions();

  const canAccess = (resource: PermissionResource, actions: Action[]) => {
    return (permissions || []).some(
      (permission: Permission) =>
        permission.resource === resource &&
        (permission.actions === '*' ||
          permission.actions.some((action: Action) => actions.includes(action)))
    );
  };

  return {
    isLoading,
    isError,
    canAccess,
  };
};

export default useCanAccess;
