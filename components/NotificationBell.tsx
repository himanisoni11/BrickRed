import React, { useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useNotification } from './notifications';
import { FaBell, FaRegBell } from 'react-icons/fa';

interface NotificationBellProps {
  teamSlug?: string;
}

const NotificationBell: React.FC<NotificationBellProps> = ({ teamSlug: propTeamSlug }) => {
  const { state, fetchTeamNotifications } = useNotification();
  const router = useRouter();
  
  // Get team slug from router query
  const routerSlug = router.query.slug as string;
  
  // Use team slug from router or props
  const teamSlug = routerSlug || propTeamSlug;
  
  // Determine notification page URL based on the team slug
  const notificationUrl = teamSlug ? `/teams/${teamSlug}/notifications` : "/notifications";
  
  // Check if the user is currently on the notifications page
  const isOnNotificationsPage = router.pathname.includes('/notifications');
  
  // Fetch notifications when component mounts using the slug
  useEffect(() => {
    if (teamSlug) {
      fetchTeamNotifications(teamSlug);
    }
  }, [teamSlug]);
  
  // Count unread notifications
  const unreadCount = state.dbNotifications.filter(notification => !notification.isRead).length;
  
  return (
    <Link href={notificationUrl} className="relative inline-flex items-center p-1">
      <span className="sr-only">View notifications</span>
      
      {isOnNotificationsPage ? (
        // Filled bell with background when on notifications page
        <div className={`rounded-full p-1 bg-gray-100 dark:bg-surfaceColor`}>
          <FaBell 
            className={`h-5 w-5 ${unreadCount > 0 ? 'text-blue-500 dark:text-blue-400' : 'text-gray-500 dark:text-gray-400'}`}
            aria-label={unreadCount > 0 ? `${unreadCount} unread notifications` : "No unread notifications"}
          />
        </div>
      ) : (
        // Outline bell when not on notifications page
        <FaRegBell 
          className={`h-5 w-5 ${unreadCount > 0 ? 'text-blue-500 dark:text-blue-400' : 'text-gray-500 dark:text-gray-400'}`}
          aria-label={unreadCount > 0 ? `${unreadCount} unread notifications` : "No unread notifications"}
        />
      )}
      
      {unreadCount > 0 && (
        <span className="absolute -top-1 -right-1 flex items-center justify-center min-w-[1.25rem] h-5 px-1 rounded-full bg-red-500 text-xs font-semibold text-white shadow-sm">
          {unreadCount > 99 ? '99+' : unreadCount}
        </span>
      )}
    </Link>
  );
};

export default NotificationBell;
