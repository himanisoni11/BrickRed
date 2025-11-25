// import type { Action, Resource } from '@saas-monorepo/core';
import { Action, PermissionResource, useCanAccess } from '@saas-monorepo/core';

interface AccessControlProps {
  children: React.ReactNode;
  resource: PermissionResource;
  actions: Action[];
}

const AccessControl = ({
  children,
  resource,
  actions,
}: AccessControlProps) => {
  const { canAccess } = useCanAccess();

  if (!canAccess(resource, actions)) {
    return null;
  }

  return <>{children}</>;
};

export default AccessControl;
