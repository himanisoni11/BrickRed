import { useRouter } from 'next/router';
import { useTranslation } from 'next-i18next';
import PPEDashboard from './PPEDashboard';
import GenericDashboard from './GenericDashboard';
import useTeams from 'hooks/useTeams';
import { useState, useEffect } from 'react';

export const Dashboard = () => {
  const router = useRouter();
  const { teams, isLoading } = useTeams();
  const { t } = useTranslation('common');
  const [loading, setLoading] = useState(true);

  const teamSlug = router.query.slug as string;
  const currentTeam = (teams || []).find((team) => team.slug === teamSlug);
  const isPpeTeam = currentTeam?.TenantType?.name === 'PPE'; // Match exact check from DrawerMenuList

  useEffect(() => {
    if (!isLoading) {
      setLoading(false);
    }
  }, [isLoading, teams]);

  // Show loading state while teams data is being fetched
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-100 dark:bg-backgroundColor">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  // Render different dashboards based on tenant type
  if (isPpeTeam) {
    return <PPEDashboard />;
  }

  // Default to generic dashboard for other tenant types
  return (
    <GenericDashboard tenantType={currentTeam?.TenantType?.name || null} />
  );
};
