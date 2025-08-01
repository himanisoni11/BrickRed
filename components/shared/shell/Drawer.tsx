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

// Hook to detect mobile view
function useIsMobile() {
  const [isMobile, setIsMobile] = React.useState(false);
  React.useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 1024);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);
  return isMobile;
}

const Drawer = ({ sidebarOpen = true, setSidebarOpen }: DrawerProps) => {
  const { t } = useTranslation('common');
  
  // Lift the data fetching to this component that doesn't unmount
  const { data, loading, error } = useDrawerMenuItems();
  const isMobile = useIsMobile();

  return (
    <>
      {/* Mobile drawer: only render when open and on mobile */}
      {sidebarOpen && isMobile && (
        <div className="fixed inset-0 z-50 flex">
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
              {/* Mobile drawer */}
              <div className="flex grow flex-col h-full bg-backgroundColor">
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
      )}

      {/* Desktop sidebar: only render on desktop */}
      {!isMobile && (
        <div 
          className="mt-20 z-0 pt-4 bg-white dark:bg-backgroundColor shadow-[2px_0px_36px_rgba(0,0,0,0.16)] fixed inset-y-0 flex-col transition-all duration-300 ease-in-out overflow-hidden flex"
<<<<<<< HEAD
          style={{ width: sidebarOpen ? '300px' : '94px' }}
=======
          style={{ width: sidebarOpen ? '256px' : '75px' }}
>>>>>>> deployment-farm
        >
          <div className="flex grow flex-col h-full border-r border-borderColor dark:border-borderColor overflow-hidden">
            <div
              className={`flex-1 transition-all duration-300 ${sidebarOpen ? 'overflow-y-auto px-6' : 'overflow-y-auto no-scrollbar px-2'}`}
            >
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
      )}
    </>
  );
};

export default Drawer;
