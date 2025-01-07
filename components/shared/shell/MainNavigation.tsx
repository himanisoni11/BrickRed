import { ArrowRightStartOnRectangleIcon } from '@heroicons/react/24/outline';
import { Cog6ToothIcon } from '@heroicons/react/24/solid';
import { useTranslation } from 'next-i18next';
import NavigationItems from './NavigationItems';
import { NavigationProps, MenuItem } from './NavigationItems';
import { signOut } from 'next-auth/react';

interface NavigationItemsProps extends NavigationProps {
  slug: string;
}

const MainNavigation = ({ slug, activePathname }: NavigationItemsProps) => {
  const { t } = useTranslation('common');

  const menus: MenuItem[] = [
    {
      name: t('my-settings'),
      href: `/teams/${slug}/products`,
      icon: Cog6ToothIcon,
      active: activePathname === `/org/${slug}/products`,
    },
    {
      name: 'Logout',
      href: `/teams/${slug}/settings`,
      icon: ArrowRightStartOnRectangleIcon,
      active: activePathname === `/org/${slug}/logout`,
      action: () => {
        signOut({ redirect: false });
      },
    },
  ];

  return <NavigationItems menus={menus} />;
};

export default MainNavigation;
