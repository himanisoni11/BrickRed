import { HiOutlineUsers } from "react-icons/hi2";
import { ShieldCheckIcon, Cog6ToothIcon } from '@heroicons/react/24/solid';
import { IoLocationOutline } from 'react-icons/io5';
import { IoBusinessOutline } from "react-icons/io5";
import { useTranslation } from 'next-i18next';
import Link from 'next/link';
import { useRouter } from 'next/router';
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { GrDocumentText } from "react-icons/gr";
import { IoNewspaperOutline } from 'react-icons/io5';
import { MdLiveTv, MdOutlineAnalytics } from 'react-icons/md';
import { BsCameraVideo, BsClipboard2Data } from "react-icons/bs";
import { GrHomeRounded } from "react-icons/gr";
import { BsFileEarmarkBarGraph } from 'react-icons/bs';
import { GrMultiple } from "react-icons/gr";
import { ChevronDownIcon, ChevronRightIcon } from '@heroicons/react/24/outline';
import { TbAlertSquareRounded } from "react-icons/tb";
import { MdOutlineMap } from "react-icons/md";
import { TbReportAnalytics } from "react-icons/tb";
import { PiCow } from "react-icons/pi";
import { HiOutlineUserAdd } from "react-icons/hi";
import useDrawerMenuItems from 'hooks/useDrawerMenuItems';
import { 
  IconComponent, 
  DrawerMenuDataAPI,
  MenuSectionUI,
  MenuItemUI,
  DEFAULT_MENU_DATA
} from '../../types/menu';

// Menu spacing configuration
const MENU_SPACING = {
  betweenItems: 'space-y-2', // Space between menu items (was space-y-1)
  itemPadding: 'py-1',      // Padding for menu items (was py-0.5)
  sectionMargin: 'mb-2',    // Margin between sections
  sectionPadding: 'py-2'    // Padding for section headers (was py-1)
};

// Add props interface for the component
interface DrawerMenuListProps {
  onClose?: () => void;
  isOpen?: boolean;
  isCollapsed?: boolean;
  // Add new props for menu data
  menuData?: DrawerMenuDataAPI;
  menuLoading?: boolean;
  menuError?: string | null;
}

const DrawerMenuList: React.FC<DrawerMenuListProps> = ({ 
  onClose, 
  isOpen, 
  isCollapsed = false,
  menuData,
  menuLoading = false,
  menuError = null
}) => {
  const router = useRouter();
  const { t } = useTranslation('common');
  const { asPath } = useRouter();
  const [expandedSections, setExpandedSections] = useState<Record<number, boolean>>({});
  const [hoveredSection, setHoveredSection] = useState<number | null>(null);
  const [isMobile, setIsMobile] = useState(false);

  // Only fetch data if not provided via props
  const { 
    data: fetchedData, 
    loading: fetchedLoading, 
    error: fetchedError 
  } = !menuData ? useDrawerMenuItems() : { data: DEFAULT_MENU_DATA, loading: false, error: null };

  // Use props data if provided, otherwise use fetched data
  const data = menuData || fetchedData;
  const loading = menuLoading || fetchedLoading;
  const error = menuError || fetchedError;

  // Add mobile detection - only run once on mount and on resize
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 1024);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Close drawer when clicking on menu items in mobile view
  const handleMenuItemClick = useCallback(() => {
    if (isMobile && onClose) {
      onClose();
    }
  }, [isMobile, onClose]);

  // Icon mapping - create only once
  const iconMap = useMemo(() => ({
    GrHomeRounded,
    MdLiveTv,
    MdOutlineAnalytics,
    BsFileEarmarkBarGraph,
    BsClipboard2Data,
    PiCow,
    TbAlertSquareRounded,
    TbReportAnalytics,
    MdOutlineMap,
    GrMultiple,
    IoLocationOutline,
    IoBusinessOutline,
    HiOutlineUsers,
    HiOutlineUserAdd,
    IoNewspaperOutline,
    GrDocumentText,
    ShieldCheckIcon,
    Cog6ToothIcon,
    BsCameraVideo
  }), []);

  // Helper function to get icon component from string - memoize the function
  const getIconComponent = useCallback((iconName: string): IconComponent => {
    return iconMap[iconName] || GrHomeRounded;
  }, [iconMap]);

  // Convert API menu data to UI menu data with proper icon components
  const menuDataValues = useMemo(() => {
    // Transform API menu items to UI menu items with proper icon components
    const transformedMenus: MenuSectionUI[] = data.menus.map(section => ({
      id: section.id,
      name: section.name,
      items: section.items.map(item => ({
        id: item.id,
        name: item.name,
        href: item.href,
        icon: getIconComponent(item.icon)
      }))
    }));
    
    return {
      menus: transformedMenus,
      secondaryColor: data.theme?.secondaryColor || '#BA2025'
    };
  }, [data, getIconComponent]);

  // Helper function to check if an item is active - memoize
  const isItemActive = useCallback((item: { name: string; href: string }): boolean => {
    if (item.name === 'User List') {
      return asPath === item.href;
    } else if (item.name === 'Add New User') {
      return asPath === item.href;
    } else {
      return asPath.startsWith(item.href);
    }
  }, [asPath]);

  // Helper function to check if a section has any active item - memoize
  const sectionHasActiveItem = useCallback((items: any[]): boolean => {
    return items.some((item) => isItemActive(item));
  }, [isItemActive]);

  // Auto-expand sections with active items when path or menu changes
  useEffect(() => {
    // Skip if we have no menus
    if (menuDataValues.menus.length === 0) return;
    
    const newExpandedState: Record<number, boolean> = {};

    menuDataValues.menus.forEach((menu) => {
      if (sectionHasActiveItem(menu.items)) {
        newExpandedState[menu.id] = true;
      }
    });

    setExpandedSections((prev) => ({ ...prev, ...newExpandedState }));
  }, [asPath, menuDataValues.menus, sectionHasActiveItem]);

  // Toggle section expanded/collapsed state
  const toggleSection = useCallback((sectionId: number) => {
    setExpandedSections((prev) => ({
      ...prev,
      [sectionId]: !prev[sectionId],
    }));
  }, []);

  // Render loading state if needed
  if (loading) {
    return (
      <div className="w-full overflow-hidden flex flex-col">
        <div className="animate-pulse space-y-2">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-8 bg-gray-200 rounded"></div>
          ))}
        </div>
      </div>
    );
  }

  // Render error state if needed
  if (error || !data) {
    return (
      <div className="w-full overflow-hidden flex flex-col">
        <div className="text-red-500 text-sm p-2">
          {error || 'Failed to load menu'}
        </div>
      </div>
    );
  }

  // If collapsed, render icon-only view
  if (isCollapsed) {
    const allItems = menuDataValues.menus.flatMap(menu => menu.items);
    
    return (
      <div className="w-full overflow-hidden flex flex-col">
        <ul className={`w-full rounded flex-grow ${MENU_SPACING.betweenItems}`}>
          {allItems.map((item, index) => {
            const isActive = isItemActive(item);
            const IconComponent = item.icon;
            
            return (
              <li key={`collapsed-${index}`} className="w-full flex justify-center">
                <Link href={item.href || '#'} title={item.name} className="w-full flex justify-center">
                  <div
                    className={`flex justify-center items-center rounded-full transition-colors duration-200 font-normal ${
                      isActive
                        ? 'bg-gray-100 dark:bg-hoverColor'
                        : 'text-textColor dark:text-textColor hover:bg-hoverColor dark:hover:bg-hoverColor'
                    }`}
                    style={{
                      color: isActive ? menuDataValues.secondaryColor : undefined,
                      width: '36px',
                      height: '36px'
                    }}
                    onClick={handleMenuItemClick}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.color = menuDataValues.secondaryColor;
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.color = isActive ? menuDataValues.secondaryColor : '';
                    }}
                  >
                    <IconComponent className="w-5 h-5" />
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
        <div className="mt-auto"></div>
      </div>
    );
  }

  // Full menu view (always has non-null menus now)
  return (
    <div className="w-full overflow-hidden flex flex-col">
      <ul className="w-full rounded flex-grow">
        {menuDataValues.menus.map(({ id, name, items }) => {
          const isExpanded = expandedSections[id] !== false;
          const isHovered = hoveredSection === id;
          const hasActiveItem = sectionHasActiveItem(items);

          return (
            <React.Fragment key={id}>
              {name && (
                <li
                  className={`text-xs text-textColor dark:text-textColor ${MENU_SPACING.sectionPadding} px-2 relative cursor-pointer ${MENU_SPACING.sectionMargin}`}
                  key={`${id}-name`}
                  onMouseEnter={() => setHoveredSection(id)}
                  onMouseLeave={() => setHoveredSection(null)}
                >
                  <div
                    className="flex items-center justify-between w-full"
                    onClick={() => toggleSection(id)}
                  >
                    <span>{name.toUpperCase()}</span>
                    <div
                      className={`transition-opacity duration-200 ${isHovered ? 'opacity-100' : 'opacity-0'}`}
                    >
                      {isExpanded ? (
                        <ChevronDownIcon className="w-4 h-4" />
                      ) : (
                        <ChevronRightIcon className="w-4 h-4" />
                      )}
                    </div>
                  </div>
                </li>
              )}

              <div className="overflow-hidden">
                <div
                  className={`transition-all duration-200 ${isExpanded ? 'max-h-96' : 'max-h-0'}`}
                >
                  <ul className={MENU_SPACING.betweenItems}>
                    {items.map((item) => {
                      const isActive = isItemActive(item);
                      const IconComponent = item.icon;

                      return (
                        <li key={`${id}-${item.id}`} className="pl-3">
                          <Link href={item.href || '#'}
                            onClick={handleMenuItemClick}
                          >
                            <div
                              className={`flex font-normal ${isActive
                                ? 'text-black bg-gray-100 border-r-4 dark:bg-hoverColor shadow-[inset_0px_1px_2px_#0000000F]'
                                : 'text-textColor dark:text-textColor hover:text-black hover:bg-hoverColor dark:hover:bg-hoverColor hover:border-r-4 hover:shadow-[inset_0px_1px_2px_#0000000F]'
                                } focus:bg-gray-100 focus:outline-none ${MENU_SPACING.itemPadding} px-2 rounded text-sm gap-2 items-center whitespace-nowrap overflow-hidden`}
                              style={{
                                color: isActive ? menuDataValues.secondaryColor : undefined,
                                borderColor: isActive
                                  ? menuDataValues.secondaryColor
                                  : 'transparent',
                              }}
                              onMouseEnter={(e) => {
                                e.currentTarget.style.color = menuDataValues.secondaryColor;
                                e.currentTarget.style.borderColor = menuDataValues.secondaryColor;
                              }}
                              onMouseLeave={(e) => {
                                e.currentTarget.style.color = isActive ? menuDataValues.secondaryColor : '';
                                e.currentTarget.style.borderColor = isActive ? menuDataValues.secondaryColor : 'transparent';
                              }}
                            >
                              <IconComponent className="w-5 h-5 flex-shrink-0" /> 
                              <span className="truncate">{item.name}</span>
                            </div>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </div>

              {name && <li className={`${MENU_SPACING.sectionMargin}`} key={`${id}-divider`} />}
            </React.Fragment>
          );
        })}
      </ul>
      <div className="mt-auto"></div>
    </div>
  );
};

export default React.memo(DrawerMenuList);