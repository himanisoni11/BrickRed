import { IconType } from 'react-icons';
import { ForwardRefExoticComponent, SVGProps, RefAttributes } from 'react';

// Define a type that can be either IconType or Heroicon component
export type IconComponent =
  | IconType
  | ForwardRefExoticComponent<
    Omit<SVGProps<SVGSVGElement>, 'ref'> & {
      title?: string;
      titleId?: string;
    } & RefAttributes<SVGSVGElement>
  >;

// Server-side MenuItem (with string icon)
export interface MenuItemAPI {
  id: number;
  name: string;
  href: string;
  icon: string;
  slug?: string;
  tenantTypes?: string[];
  requiresFeature?: 'herdManagement' | 'vendors';
}

// Client-side MenuItem (with IconComponent)
export interface MenuItemUI {
  id: number;
  name: string;
  href: string;
  icon: IconComponent;
}

// Server-side MenuSection
export interface MenuSectionAPI {
  id: number;
  name: string;
  items: MenuItemAPI[];
}

// Client-side MenuSection
export interface MenuSectionUI {
  id: number;
  name: string;
  items: MenuItemUI[];
}

// Server response data structure
export interface DrawerMenuDataAPI {
  menus: MenuSectionAPI[];
  tenantType: string;
  theme: {
    secondaryColor: string;
  };
}

// Client-side data structure
export interface DrawerMenuDataUI {
  menus: MenuSectionUI[];
  tenantType: string;
  theme: {
    secondaryColor: string;
  };
}

// Default values for drawer menu data to prevent nulls
export const DEFAULT_MENU_DATA: DrawerMenuDataAPI = {
  menus: [],
  tenantType: '',
  theme: {
    secondaryColor: '#BA2025'
  }
};
