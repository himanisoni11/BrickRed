import React, { useState, useEffect } from 'react';
import { IncidentsList } from './IncidentsList';
import { AlertDetailView } from './AlertDetailView';
import { useRouter } from 'next/router';
import { WithLoadingAndError } from '../shared';
import { useTenantAccess } from '@/utils/tenantAccess';
import { useAllAlerts, useResolveAlert } from '@saas-monorepo/core';

// We keep this interface to maintain compatibility with existing components
export interface Incident {
  id: string;
  title: string;
  status: 'open' | 'investigating' | 'resolved';
  priority: 'low' | 'medium' | 'high';
  dateReported: string;
  description: string;
  location: string;
  assignedTo?: string;
}

export const IncidentsComponent: React.FC = () => {
  const router = useRouter();
  const teamSlug = router.query.slug as string;
  const alertId = router.query.id as string | undefined;
  const [selectedIncidentId, setSelectedIncidentId] = useState<string | null>(null);
  
  // Get tenant type information
  const { tenantType } = useTenantAccess();
  
  // Determine terminology based on tenant type
  const getTerminology = () => {
    switch (tenantType) {
      case 'PPE':
        return {
          violationType: 'PPE compliance violations',
          sourceDescription: 'automated PPE detection alerts',
          violationContext: 'safety incidents'
        };
      case 'Farm':
        return {
          violationType: 'livestock monitoring violations',
          sourceDescription: 'automated livestock detection alerts', 
          violationContext: 'livestock incidents'
        };
      default:
        return {
          violationType: 'compliance violations',
          sourceDescription: 'automated detection alerts',
          violationContext: 'compliance incidents'
        };
    }
  };

  const terminology = getTerminology();

  // Use the existing useAllAlerts hook to fetch data
  const { 
    alerts, 
    isLoading, 
    error, 
    mutate 
  } = useAllAlerts(teamSlug, {
    limit: 100 // Get a larger list for incidents page
  });
  
  // Convert Alert data to Incident format to maintain compatibility with existing components
  const incidents = React.useMemo(() => {
    if (!alerts) return [];
    
    return alerts.map(alert => {
      // Map severity to priority
      let priority: 'low' | 'medium' | 'high' = 'medium';
      switch(alert.severity) {
        case 'LOW':
          priority = 'low';
          break;
        case 'HIGH':
        case 'CRITICAL':
          priority = 'high';
          break;
        default:
          priority = 'medium';
      }
      
      // Map status from TeamComplianceStatus to simple string status
      let status: 'open' | 'investigating' | 'resolved' = 'open';
      if (alert.status) {
        if (alert.status.code === 'RESOLVED' || alert.status.code === 'CLOSED') {
          status = 'resolved';
        } else if (alert.status.code === 'IN_PROGRESS') {
          status = 'investigating';
        }
      }
      
      return {
        id: alert.id,
        title: alert.violations.join(', '),
        status: status,
        priority: priority,
        dateReported: new Date(alert.timestamp).toISOString(),
        description: `Worker detected with violation: ${alert.violations.join(', ')}`,
        location: `${alert.location} / ${alert.zone}`,
        assignedTo: alert.comments && alert.comments.length > 0 
          ? alert.comments[alert.comments.length - 1].user 
          : undefined
      } as Incident;
    });
  }, [alerts]);

  // When a new incident is selected, update the URL
  const handleSelectIncident = (id: string) => {
    setSelectedIncidentId(id);
    // Update URL with the id
    router.push(`/teams/${teamSlug}/incidents?id=${id}`, undefined, { shallow: true });
  };

  // Navigate back to incidents list by clearing the alert ID
  const handleBackToIncidents = () => {
    router.push(`/teams/${teamSlug}/alerts`);
  };

  // If alertId is present, show the alert detail view instead of the regular incidents UI
  if (alertId) {
    return (
      <div className="px-4 sm:px-6 lg:px-8 py-8">
        <AlertDetailView 
          alertId={alertId} 
          teamSlug={teamSlug} 
          onBackClick={handleBackToIncidents} 
        />
      </div>
    );
  }

  // Otherwise show only the incidents list, without details panel
  return (
    <WithLoadingAndError isLoading={isLoading} error={error}>
      <div className="px-4 sm:px-6 lg:px-8 py-8">
        <div className="sm:flex sm:items-center sm:justify-between">
          <div>
            <h1 className="text-base font-semibold leading-6 text-gray-900 dark:text-white">
              Incident Investigation
            </h1>
            <p className="mt-2 text-sm text-gray-700 dark:text-gray-300">
              Investigate {terminology.violationType} and {terminology.violationContext}. All incidents are sourced from {terminology.sourceDescription}.
            </p>
          </div>
        </div>

        <div className="mt-6">
          {/* Full width incidents list */}
          <div className="bg-white dark:bg-gray-800 shadow overflow-hidden sm:rounded-md">
            <IncidentsList 
              incidents={incidents} 
              selectedIncidentId={selectedIncidentId}
              onSelectIncident={handleSelectIncident}
              isLoading={isLoading}
              error={error}
              tenantType={tenantType}
            />
          </div>
        </div>
      </div>
    </WithLoadingAndError>
  );
};
