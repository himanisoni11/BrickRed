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
      {/* Mobile drawer with transition */}
      <div className="relative z-50 lg:hidden">
        {/* Dark mode overlay with transition */}
        <div className={`fixed inset-0 top-20 bg-gray-600/80 dark:bg-backgroundColor transition-opacity duration-300 ${
          sidebarOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`} />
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
            {/* Mobile drawer with slide transition */}
            <div className={`flex grow flex-col h-full bg-backgroundColor transform transition-transform duration-300 ${
              sidebarOpen ? 'translate-x-0' : '-translate-x-full'
            }`}>
              <div className="flex-1 overflow-y-auto px-6 pt-4">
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

      {/* Desktop sidebar with transition */}
      <div 
        className="mt-20 z-0 pt-4 bg-white dark:bg-backgroundColor shadow-[2px_0px_36px_rgba(0,0,0,0.16)] fixed inset-y-0 flex flex-col transition-all duration-300 ease-in-out overflow-hidden"
        style={{ width: sidebarOpen ? '256px' : '100px' }}
      >
        <div className="flex grow flex-col h-full border-r border-borderColor dark:border-borderColor overflow-hidden">
          <div className={`flex-1 overflow-y-auto overflow-x-hidden transition-all duration-300 ${sidebarOpen ? 'px-6' : 'px-2'}`}>
            <DrawerMenuList 
              onClose={() => setSidebarOpen(false)} 
              isOpen={sidebarOpen} 
              isCollapsed={!sidebarOpen}
              menuData={data}
              menuLoading={loading}
              menuError={error}
            />
          </div>
          <div className={`flex-shrink-0 transition-all duration-300 overflow-hidden ${sidebarOpen ? 'px-6' : 'px-2'} pb-4`}>
            <Navigation isCollapsed={!sidebarOpen} />
          </div>
        </div>
      </div>
    </>
  );
};

export default Drawer;
