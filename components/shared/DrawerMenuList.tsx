import { Squares2X2Icon } from '@heroicons/react/24/solid';
import { IoLocationOutline } from "react-icons/io5";
import { FiMonitor } from "react-icons/fi";
import { PiUserListFill } from "react-icons/pi";
import useTeams from 'hooks/useTeams';
import { useTranslation } from 'next-i18next';
import Link from 'next/link';
import { useRouter } from 'next/router';
import React from 'react';
import useCanAccess from 'hooks/useCanAccess';
import useOrgTheme from 'hooks/useOrgTheme';
import { HiUserAdd } from "react-icons/hi";
import { IoNewspaperOutline } from "react-icons/io5";
import { LuFileCog } from "react-icons/lu";
import { FaFileContract } from "react-icons/fa6";


const DrawerMenuList = () => {
  const router = useRouter();
  const { teams } = useTeams();
  const { t } = useTranslation('common');
  const { asPath } = useRouter();
  const { canAccess } = useCanAccess();

  const teamSlug = router.query.slug as string;

  const currentTeam = (teams || []).find((team) => team.slug === teamSlug);
  const { theme } = useOrgTheme(teamSlug);

  const secondaryColor = theme?.secondaryColor;

  const locationItems = [
    {
      name: 'All Locations',
      id: 1,
      slug: 'all-locations',
      href: currentTeam ? `/teams/${currentTeam.slug}/locations` : '#',
      icon: Squares2X2Icon,
    },
    {
      name: 'Locations',
      id: 2,
      slug: 'locations',
      href: currentTeam ? `/teams/${currentTeam.slug}/locations` : '#',
      icon: IoLocationOutline,
    },
    // {
    //   name: 'Devices',
    //   id: 3,
    //   slug: 'locations',
    //   href: currentTeam ? `/teams/${currentTeam.slug}/devices` : '#',
    //   icon: FiMonitor,
    // },
  ];

  const userSettingItems = [
    {
      name: 'User List',
      id: 1,
      slug: 'user-list',
      href: currentTeam ? `/teams/${currentTeam.slug}/members` : '#',
      icon: PiUserListFill,
    },
    {
      name: 'Add New User',
      id: 2,
      slug: 'add-new-user',
      href: currentTeam ? `/teams/${currentTeam.slug}/members/new` : '#',
      icon: HiUserAdd,
    },
  ];

  const billingItems = [
    { name: 'Billing Information', id: 1, slug: 'billing', icon: IoNewspaperOutline, href: 'billing' },
    { name: 'Licenses', id: 2, slug: 'licenses', icon: FaFileContract, href: 'licenses' },
    // { name: 'ERP', id: 3, slug: 'erp', icon: LuFileCog, href: 'erp' },
  ];

  const menus = [
    {
      id: 2,
      name: t('locations'),
      items: (locationItems || []).map((location) => ({
        id: location.id,
        name: location.name,
        href: location.href,
        icon: location.icon,
      })),
    },
  ];

  const bilingTile = {
    id: 4,
    name: 'billing & licensing',
    items: (billingItems || []).map((biling) => ({
      id: biling.id,
      name: biling.name,
      href: currentTeam
        ? `/teams/${currentTeam.slug}/${biling.href}`
        : '#',
      icon: biling.icon,
    })),
  };

  const userSettingTile = {
    id: 1,
    name: 'User Settings',
    items: (userSettingItems || []).map((userSetting) => ({
      id: userSetting.id,
      name: userSetting.name,
      href: userSetting.href,
      icon: userSetting.icon,
    })),
  };

  if (canAccess('team_member', ['create', 'update', 'read', 'delete'])) {
    menus.push(userSettingTile);
  }

  if (canAccess('team_payments', ['create', 'update', 'read', 'delete'])) {
    menus.push(bilingTile);
  }
  return (
    <div className="w-full">
      <ul className="w-full rounded">
        {menus.map(({ id, name, items }) => {
          return (
            <React.Fragment key={id}>
              {name && (
                <li
                  className="text-xs text-textColor dark:text-textColor py-1 px-2 pb-2"
                  key={`${id}-name`}
                >
                  {name.toUpperCase()}
                </li>
              )}
              {items.map((item) => {
                let isActive = false;
                
                // Special case for User List and Add New User
                if (item.name === 'User List') {
                  isActive = asPath === item.href;
                } else if (item.name === 'Add New User') {
                  isActive = asPath === item.href;
                } else {
                  isActive = asPath.startsWith(item.href + '');
                }
                
                return (
                  <li key={`${id}-${item.id}`} className="pl-3">
                    <Link href={item.href || '#'}>
                      <div
                        className={`flex ${isActive
                          ? 'text-black bg-gray-100 border-r-4 dark:bg-hoverColor shadow-[inset_0px_1px_2px_#0000000F]'
                          : 'text-textColor dark:text-textColor hover:text-black hover:bg-hoverColor dark:hover:bg-hoverColor hover:border-r-4 hover:shadow-[inset_0px_1px_2px_#0000000F]'
                          } my-3 focus:bg-gray-100 focus:outline-none py-1 px-3 rounded text-sm font-light gap-2 items-center`}
                        style={{
                          color: isActive ? secondaryColor : undefined,
                          borderColor: isActive
                            ? secondaryColor
                            : 'transparent',
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.color = secondaryColor;
                          e.currentTarget.style.borderColor = secondaryColor;
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.color = isActive
                            ? secondaryColor
                            : '';
                          e.currentTarget.style.borderColor = isActive
                            ? secondaryColor
                            : 'transparent';
                        }}
                      >
                        <item.icon className="w-5 h-5" /> {item.name}
                      </div>
                    </Link>
                  </li>
                );
              })}
              {name && <li className="mb-6 m-0" key={`${id}-divider`} />}
            </React.Fragment>
          );
        })}
      </ul>
    </div>
  );
};

export default DrawerMenuList;
