import { ApiError } from '@/lib/errors';
import {
  Action,
  ActionEnumFlags,
  addAction,
  permissions,
} from '@/lib/permissions';
import { prisma } from '@/lib/prisma';
import { Resource, Role, TeamMember } from '@prisma/client';
import type { Session } from 'next-auth';
import type { NextApiRequest, NextApiResponse } from 'next';
import { getSession } from '@/lib/session';
import { maxLengthPolicies } from '@/lib/common';
import { randomUUID } from 'crypto';

export const normalizeUser = (user) => {
  if (user?.name) {
    user.name = user.name.substring(0, maxLengthPolicies.name);
  }

  return user;
};

export const createUser = async (data: {
  name: string;
  firstName?: string | '';
  lastName?: string | '';
  email: string;
  password?: string;
  emailVerified?: Date | null;
  phone?: string | '';
}) => {
  return await prisma.user.create({
    data: normalizeUser(data),
  });
};

export const updateUser = async ({ where, data }) => {
  data = normalizeUser(data);

  return await prisma.user.update({
    where,
    data,
  });
};

export const upsertUser = async ({ where, update, create }) => {
  update = normalizeUser(update);
  create = normalizeUser(create);

  return await prisma.user.upsert({
    where,
    update,
    create,
  });
};

export const getUser = async (key: { id: string } | { email: string }) => {
  const user = await prisma.user.findUnique({
    where: key,
  });

  return normalizeUser(user);
};

export const getUserBySession = async (session: Session | null) => {
  if (session === null || session.user === null) {
    return null;
  }

  const id = session?.user?.id;

  if (!id) {
    return null;
  }

  return await getUser({ id });
};

export const deleteUser = async (key: { id: string } | { email: string }) => {
  return await prisma.user.delete({
    where: key,
  });
};

export const findFirstUserOrThrow = async ({ where }) => {
  const user = await prisma.user.findFirstOrThrow({
    where,
  });

  return normalizeUser(user);
};

const isAllowed = (role: Role, resource: Resource, action: Action) => {
  const rolePermissions = permissions[role];

  if (!rolePermissions) {
    return false;
  }

  for (const permission of rolePermissions) {
    if (
      permission.resource === resource.toLowerCase() &&
      (permission.actions === '*' || permission.actions.includes(action))
    ) {
      return true;
    }
  }

  return false;
};

export const throwIfNotAllowed = (
  user: Pick<TeamMember, 'role'>,
  resource: Resource,
  action: Action
) => {
  if (isAllowed(user.role, resource, action)) {
    return true;
  }

  throw new ApiError(
    403,
    `You are not allowed to perform ${action} on ${resource}`
  );
};

// Get current user from session
export const getCurrentUser = async (
  req: NextApiRequest,
  res: NextApiResponse
) => {
  const session = await getSession(req, res);

  if (!session) {
    throw new Error('Unauthorized');
  }

  return session.user;
};

export const createAdminRole = async (teamId) => {
  // Create Admin Role linked to existing Team
  const adminRole = await prisma.teamRole.create({
    data: {
      id: randomUUID(),
      name: 'Admin',
      teamId: teamId,
    },
  });

  //created a default member role with each team
  const memberRole = await prisma.teamRole.create({
    data: {
      id: randomUUID(),
      name: 'Member',
      teamId: teamId,
    },
  });

  // Assign some Permissions to Admin Role
  const adminRolePermissions = await prisma.rolePermission.create({
    data: {
      teamRoleId: adminRole.id,
      resource: Resource.ALL,
      action: addAction(0, ActionEnumFlags.ALL),
    },
  });

  //added some default permissions to member role
  const memberRolePermission1 = await prisma.rolePermission.create({
    data: {
      teamRoleId: memberRole.id,
      resource: Resource.TEAM,
      action: addAction(0, ActionEnumFlags.READ | ActionEnumFlags.LEAVE),
    },
  });

  const memberRolePermission2 = await prisma.rolePermission.create({
    data: {
      teamRoleId: memberRole.id,
      resource: Resource.LOCATION,
      action: addAction(0, ActionEnumFlags.READ),
    },
  });

  return adminRole;
};
