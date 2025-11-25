import { throwIfNoTeamAccess } from 'models/team';
import type { NextApiRequest, NextApiResponse } from 'next';
import { PrismaClient } from '@saas-monorepo/database';
import { DrawerMenuDataAPI, MenuItemAPI, MenuSectionAPI } from 'types/menu';

const prisma = new PrismaClient();

interface ApiResponse {
  data: DrawerMenuDataAPI;
}

interface ApiErrorResponse {
  error: {
    message: string;
  };
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<ApiResponse | ApiErrorResponse>
) {
  const { method } = req;

  try {
    switch (method) {
      case 'GET':
        await handleGET(req, res);
        break;
      default:
        res.setHeader('Allow', 'GET');
        res.status(405).json({
          error: { message: `Method ${method} Not Allowed` },
        });
    }
  } catch (error: any) {
    const message = error.message || 'Something went wrong';
    const status = error.status || 500;

    res.status(status).json({ error: { message } });
  }
}

// Helper function to convert string action to bit flag
const getActionBit = (action: string): number => {
  const actionMap: Record<string, number> = {
    create: 1,
    read: 2,
    update: 4,
    delete: 8,
  };
  return actionMap[action.toLowerCase()] || 0;
};

// Get drawer menu items for the team
const handleGET = async (
  req: NextApiRequest,
  res: NextApiResponse<ApiResponse | ApiErrorResponse>
) => {
  const teamMember = await throwIfNoTeamAccess(req, res);

  const { slug } = req.query;

  try {
    // Get team with tenant type and feature flags
    const team = await prisma.team.findFirst({
      where: {
        slug: slug as string,
        members: {
          some: {
            userId: teamMember.userId,
          },
        },
      },
      include: {
        TenantType: true,
        theme: true,
        members: {
          where: {
            userId: teamMember.userId,
          },
          include: {
            teamRole: {
              include: {
                permissions: true,
              },
            },
          },
        },
      },
    });

    if (!team) {
      return res.status(404).json({ error: { message: 'Team not found' } });
    }

    const tenantType = team.TenantType?.name;
    const userMember = team.members[0];
    const permissions = userMember?.teamRole?.permissions || [];

    // Helper function to check permissions
    const canAccess = (resource: string, actions: string[]): boolean => {
      return permissions.some(
        (permission) =>
          permission.resource.toString().toLowerCase() ===
            resource.toLowerCase() &&
          actions.some(
            (action) => (permission.action & getActionBit(action)) !== 0
          )
      );
    };

    // Get location section name based on tenant type
    const getLocationSectionName = (): string => {
      if (tenantType === 'PPE') return 'Facilities';
      if (tenantType === 'Farm') return 'Farm';
      return 'locations';
    };

    // Get Location Layout section name based on tenant type
    const getLocationLayoutName = (): string => {
      if (tenantType === 'PPE') return 'Facilities';
      if (tenantType === 'Farm') return 'Storage';
      return 'Storage';
    };

    // Dashboard group menu items
    const dashboardGroupItems: MenuItemAPI[] = [
      {
        name: 'Home',
        id: 1,
        slug: 'home',
        href: `/teams/${team.slug}/home`,
        icon: 'GrHomeRounded',
        tenantTypes: ['PPE', 'Farm'],
      },
      {
        name: 'Live Monitoring',
        id: 2,
        slug: 'live-monitoring',
        href: `/teams/${team.slug}/live-monitoring`,
        icon: 'MdLiveTv',
        tenantTypes: ['PPE', 'Farm'],
      },
      {
        name: 'Analytics',
        id: 3,
        slug: 'analytics',
        href: `/teams/${team.slug}/analytics`,
        icon: 'MdOutlineAnalytics',
        tenantTypes: ['PPE'],
      },
      {
        name: 'Reports',
        id: 4,
        slug: 'reports',
        href: `/teams/${team.slug}/reports`,
        icon: 'BsFileEarmarkBarGraph',
        tenantTypes: ['PPE'],
      },
      {
        name: 'Records',
        id: 5,
        slug: 'records',
        href: `/teams/${team.slug}/records`,
        icon: 'BsClipboard2Data',
        tenantTypes: ['Farm'],
      },
      {
        name: 'Herd Management',
        id: 6,
        slug: 'herd-management',
        href: `/teams/${team.slug}/manage`,
        icon: 'PiCow',
        tenantTypes: ['Farm'],
        requiresFeature: 'herdManagement',
      },
    ];

    // Alert management group items
    const alertManagementItems: MenuItemAPI[] = [
      {
        name: 'Alerts',
        id: 1,
        slug: 'alerts',
        href: `/teams/${team.slug}/alerts`,
        icon: 'TbAlertSquareRounded',
        tenantTypes: ['PPE', 'Farm'],
      },
      // {
      //   name: 'Alert Details',
      //   id: 2,
      //   slug: 'incidents',
      //   href: `/teams/${team.slug}/incidents`,
      //   icon: 'TbReportAnalytics',
      //   tenantTypes: ['PPE', 'Farm'],
      // },
      {
        name: `${getLocationLayoutName()} Layout`,
        id: 3,
        slug: 'facilities-layout',
        href: `/teams/${team.slug}/layout`,
        icon: 'MdOutlineMap',
        tenantTypes: ['PPE', 'Farm'],
      },
    ];

    // Location items
    const locationItems: MenuItemAPI[] = [
      {
        name:
          tenantType === 'Farm'
            ? 'All Farms'
            : `All ${getLocationSectionName()}`,
        id: 1,
        slug: 'all-locations',
        href: `/teams/${team.slug}/locations`,
        icon: 'GrMultiple',
      },
      {
        name: 'Zones',
        id: 2,
        slug: 'zones',
        href: `/teams/${team.slug}/zones`,
        icon: 'IoLocationOutline',
      },
      {
        name: 'Devices',
        id: 2,
        slug: 'devices',
        href: `/teams/${team.slug}/devices`,
        icon: 'BsCameraVideo',
      },
    ];

    const vendorItem: MenuItemAPI = {
      name: 'Vendors',
      id: 3,
      slug: 'vendors',
      href: `/teams/${team.slug}/vendors`,
      icon: 'IoBusinessOutline',
    };

    const userSettingItems = [
      {
        name: 'User List',
        id: 1,
        slug: 'user-list',
        href: `/teams/${team.slug}/members`,
        icon: 'HiOutlineUsers',
      },
      {
        name: 'Add New User',
        id: 2,
        slug: 'add-new-user',
        href: `/teams/${team.slug}/members/new`,
        icon: 'HiOutlineUserAdd',
      },
    ];

    const billingItems = [
      {
        name: 'Billing Information',
        id: 1,
        slug: 'billing',
        icon: 'IoNewspaperOutline',
        href: `/teams/${team.slug}/billing`,
      },
      {
        name: 'Licenses',
        id: 2,
        slug: 'licenses',
        icon: 'GrDocumentText',
        href: `/teams/${team.slug}/licenses`,
      },
    ];

    // Build menu sections
    const menus: MenuSectionAPI[] = [];

    // Add dashboard group for tenant type
    if (tenantType) {
      const filteredItems = dashboardGroupItems.filter(
        (item) =>
          item.tenantTypes?.includes(tenantType) &&
          (!item.requiresFeature ||
            (item.requiresFeature === 'herdManagement' &&
              team.useHerdManagement))
      );

      if (filteredItems.length > 0) {
        menus.push({
          id: 1,
          name: 'Dashboard',
          items: filteredItems,
        });
      }
    }

    // Add alert management group
    if (
      tenantType &&
      (canAccess('team', ['update']) ||
        canAccess('team_member', ['update', 'delete']))
    ) {
      const filteredAlertItems = alertManagementItems.filter((item) =>
        item.tenantTypes?.includes(tenantType)
      );

      if (filteredAlertItems.length > 0) {
        menus.push({
          id: 2,
          name: 'Alert Management',
          items: filteredAlertItems,
        });
      }
    }

    // Add vendor item for Farm tenant if using vendors
    if (tenantType === 'Farm' && team.useVendors) {
      locationItems.push(vendorItem);
    }

    menus.push({
      id: 3,
      name: getLocationSectionName(),
      items: locationItems,
    });

    // Add user settings if permitted
    if (canAccess('team_member', ['create', 'update', 'read', 'delete'])) {
      menus.push({
        id: 4,
        name: 'User Settings',
        items: userSettingItems,
      });
    }

    // Add billing if permitted
    if (canAccess('team_payments', ['create', 'update', 'read', 'delete'])) {
      menus.push({
        id: 5,
        name: 'billing & licensing',
        items: billingItems,
      });
    }

    // Application Settings section
    const applicationSettingsItems: MenuItemAPI[] = [];
    // Add Configure Livestock for Farm tenants
    if (tenantType === 'Farm') {
      applicationSettingsItems.push({
        name: 'Configure Livestock',
        id: 1,
        slug: 'configure-livestock',
        href: `/teams/${team.slug}/configure-livestock`,
        icon: 'ShieldCheckIcon',
      });
    }
    // Add Configure PPE for PPE tenants
    if (tenantType === 'PPE') {
      applicationSettingsItems.push({
        name: 'Configure PPE',
        id: 2,
        slug: 'configure-ppe',
        href: `/teams/${team.slug}/configure-ppe`,
        icon: 'ShieldCheckIcon',
      });
    }
    // Always add Team Settings
    applicationSettingsItems.push({
      name: 'Team Settings',
      id: 3,
      slug: 'team-settings',
      href: `/teams/${team.slug}/settings`,
      icon: 'Cog6ToothIcon',
    });
    if (applicationSettingsItems.length > 0) {
      menus.push({
        id: 99, // Use a high id to avoid conflicts
        name: 'Application Settings',
        items: applicationSettingsItems,
      });
    }

    // Ensure every item has all required properties
    const safeMenus = menus.map((section) => ({
      ...section,
      items: section.items.map((item) => ({
        id: item.id,
        name: item.name || 'Unnamed Item',
        href: item.href || '#',
        icon: item.icon || 'GrHomeRounded',
        slug: item.slug || '',
      })),
    }));

    res.status(200).json({
      data: {
        menus: safeMenus,
        tenantType: tenantType || '',
        theme: team.theme || { secondaryColor: '#BA2025' },
      },
    });
  } catch (error) {
    console.error('Error fetching drawer menu items:', error);
    const errorMessage =
      error instanceof Error
        ? error.message
        : 'Failed to fetch drawer menu items';
    res.status(500).json({ error: { message: errorMessage } });
  }
};
