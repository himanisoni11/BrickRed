import { Squares2X2Icon } from '@heroicons/react/24/solid';
import useTeams from 'hooks/useTeams';
import { useSession } from 'next-auth/react';
import { useTranslation } from 'next-i18next';
import Link from 'next/link';
import { useRouter } from 'next/router';
import React from 'react';
import { maxLengthPolicies } from '@/lib/common';
import useLocations from 'hooks/useLocationHooks';
import useCanAccess from 'hooks/useCanAccess';

const TeamDropdown = () => {
  const router = useRouter();
  const { teams } = useTeams();
  const { data } = useSession();
  const { t } = useTranslation('common');
  const { asPath } = useRouter();
  const { canAccess } = useCanAccess();

  const currentTeam = (teams || []).find(
    (team) => team.slug === router.query.slug
  );

  const farmItems = [
    {
      name: 'All Farms',
      id: 1,
      slug: 'all-farms',
      href: currentTeam ? `/teams/${currentTeam.slug}/locations` : '#',
    },
    {
      name: 'All Animals',
      id: 2,
      slug: 'all-animals',
      href: currentTeam ? `/teams/${currentTeam.slug}/animals` : '#',
    },
    {
      id: 3,
      slug: 'locations',
      name: 'Locations',
      href: currentTeam ? `/teams/${currentTeam.slug}/locations` : '#',
    },
  ];

  //add locations
  const { locations } = useLocations(currentTeam ? currentTeam.slug : '');

  const billingItems = [
    { name: 'Billing Information', id: 1, slug: 'billing' },
    { name: 'Licensing', id: 2, slug: 'licensing' },
    { id: 3, slug: 'billing-erp', name: 'ERP' },
  ];

  const userSettingItems = [
    {
      name: 'User List',
      id: 1,
      slug: 'user-list',
      href: currentTeam ? `/teams/${currentTeam.slug}/members` : '#',
    },
    {
      name: 'Add New User',
      id: 2,
      slug: 'add-new-user',
      href: currentTeam ? `/teams/${currentTeam.slug}/members/new` : '#',
    },
    {
      name: 'ERP',
      id: 3,
      slug: 'user-erp',
      href: currentTeam ? `/teams/${currentTeam.slug}/members/erp` : '#',
    },
  ];

  const menus = [
    {
      id: 2,
      name: t('farms'),
      items: (farmItems || []).map((farm) => ({
        id: farm.id,
        name: farm.name,
        href: farm.href,
        icon: Squares2X2Icon,
      })),
    },
    // {
    //   id: 3,
    //   name: 'Teams',
    //   items: [
    //     {
    //       id: 'all-teams',
    //       name: t('all-teams'),
    //       href: '/teams',
    //       icon: Squares2X2Icon,
    //     },
    //     {
    //       id: 'new-team',
    //       name: t('new-team'),
    //       href: '/teams?newTeam=true',
    //       icon: Squares2X2Icon,
    //     },
    //   ],
    // },
    // {
    //   id: 5,
    //   name: 'Locations',
    //   items: [
    //     {
    //       id: 'all-locations',
    //       name: t('all-locations'),
    //       href: `/teams/${currentTeam?.slug}/locations`,
    //       icon: Squares2X2Icon,
    //     },
    //     {
    //       id: 'new-location',
    //       name: t('new-location'),
    //       href: `/teams/${currentTeam?.slug}/locations/?newTeam=true`,
    //       icon: Squares2X2Icon,
    //     },
    //   ],
    // },
  ];

  const bilingTile = {
    id: 4,
    name: 'billing & licensing',
    items: (billingItems || []).map((location) => ({
      id: location.id,
      name: location.name,
      href: currentTeam
        ? `/teams/${currentTeam.slug}/locations/${location.id}/settings`
        : '#',
      icon: Squares2X2Icon,
    })),
  };

  const userSettingTile = {
    id: 1,
    name: 'User Settings',
    // items: [
    //   {
    //     id: data?.user.id,
    //     name: data?.user?.name,
    //     href: '/settings/account',
    //     icon: UserCircleIcon,
    //   },
    // ],
    items: (userSettingItems || []).map((userSetting) => ({
      id: userSetting.id,
      name: userSetting.name,
      href: userSetting.href,
      icon: Squares2X2Icon,
    })),
  };

  if (canAccess('team_payments', ['create', 'update', 'read', 'delete'])) {
    menus.push(bilingTile);
  }

  if (canAccess('team_member', ['create', 'update', 'read', 'delete'])) {
    menus.push(userSettingTile);
  }

  return (
    <div className="w-full">
      <ul className="bg-base-100 w-full rounded">
        {menus.map(({ id, name, items }) => {
          return (
            <React.Fragment key={id}>
              {name && (
                <li
                  className="text-xs text-gray-500 py-1 px-2 pb-2"
                  key={`${id}-name`}
                >
                  {name.toUpperCase()}
                </li>
              )}
              {items.map((item) => {
                const isActive = asPath === item.href + '';
                // console.log(isActive, asPath, item.href);
                return (
                  <li key={`${id}-${item.id}`} className="pl-3">
                    <Link href={item.href || '#'}>
                      <div
                        className={`flex ${
                          isActive
                            ? 'text-[#BC2023] bg-gray-100 dark:text-black border-r-4 border-[#BC2023] shadow-[inset_0px_1px_2px_#0000000F]'
                            : 'text-[#4F5D74] hover:text-[#BC2023] hover:bg-gray-100 hover:dark:text-black hover:border-r-4 hover:border-[#BC2023] hover:shadow-[inset_0px_1px_2px_#0000000F]'
                        } my-3 focus:bg-gray-100 focus:outline-none py-1 px-3 rounded text-sm font-light gap-2 items-center`}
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

export default TeamDropdown;
