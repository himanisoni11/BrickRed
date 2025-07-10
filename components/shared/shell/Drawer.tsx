import React from 'react';
import DrawerMenuList from '../DrawerMenuList';
import { XMarkIcon } from '@heroicons/react/24/outline';
import Navigation from './Navigation';
import { useTranslation } from 'next-i18next';
import useDrawerMenuItems from 'hooks/useDrawerMenuItems';

interface DrawerProps {
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
}

const Drawer = ({ sidebarOpen = true, setSidebarOpen }: DrawerProps) => {
  const { t } = useTranslation('common');
  
  // Lift the data fetching to this component that doesn't unmount
  const { data, loading, error } = useDrawerMenuItems();

  return (
    <>
      {sidebarOpen && (
        <div className="relative z-50 lg:hidden">
          {/* Dark mode overlay */}
          <div className="fixed inset-0 top-20 bg-gray-600/80 dark:bg-backgroundColor" />
          <div className="fixed inset-0 top-20 bottom-0 flex">
            <div className="relative mr-16 flex w-full max-w-xs flex-1">
              <div className="absolute left-full top-0 flex w-16 justify-center pt-5">
                <button
                  type="button"
                  className="-m-2.5 p-2.5"
                  onClick={() => setSidebarOpen(false)}
                >
                  <span className="sr-only">{t('close-sidebar')}</span>
                  <XMarkIcon
                    className="h-6 w-6 text-white"
                    aria-hidden="true"
                  />
                </button>
              </div>
              {/* Dark mode drawer background */}
              <div className="flex grow flex-col h-full bg-backgroundColor">
                <div className="flex-1 overflow-y-auto px-6 pt-4">
                  {/* Pass data as props to prevent refetching */}
                  <DrawerMenuList 
                    onClose={() => setSidebarOpen(false)} 
                    isOpen={sidebarOpen} 
                    menuData={data} 
                    menuLoading={loading}
                    menuError={error}
                  />
                </div>
                <div className="flex-shrink-0 px-6 pb-4">
                  <Navigation />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Full Sidebar (expanded) */}
      {sidebarOpen && (
        <div className="mt-20 z-0 pt-4 bg-white dark:bg-backgroundColor shadow-[2px_0px_36px_rgba(0,0,0,0.16)] opacity-100 fixed inset-y-0 flex w-64 flex-col">
          <div className="flex grow flex-col h-full border-r border-borderColor dark:border-borderColor">
            <div className="flex-1 overflow-y-auto px-6">
              {/* Pass data as props to prevent refetching */}
              <DrawerMenuList 
                onClose={() => setSidebarOpen(false)} 
                isOpen={sidebarOpen} 
                menuData={data}
                menuLoading={loading}
                menuError={error}
              />
            </div>
            <div className="flex-shrink-0 px-6 pb-4">
              <Navigation />
            </div>
          </div>
        </div>
      )}

      {/* Collapsed Sidebar (icons only) */}
      {!sidebarOpen && (
        <div className="mt-20 z-0 pt-4 bg-white dark:bg-backgroundColor shadow-[2px_0px_36px_rgba(0,0,0,0.16)] opacity-100 fixed inset-y-0 flex w-16 flex-col">
          <div className="flex grow flex-col h-full border-r border-borderColor dark:border-borderColor">
            <div className="flex-1 overflow-y-auto px-2">
              {/* Pass data as props to prevent refetching */}
              <DrawerMenuList 
                onClose={() => setSidebarOpen(false)} 
                isOpen={sidebarOpen} 
                isCollapsed={true} 
                menuData={data}
                menuLoading={loading}
                menuError={error}
              />
            </div>
            <div className="flex-shrink-0 px-2 pb-4">
              <Navigation isCollapsed={true} />
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Drawer;
