import { useRouter } from 'next/router';
import useTeams from 'hooks/useTeams';
import { useEffect, useState, useMemo } from 'react';
import type { GetServerSidePropsContext } from 'next';
import type { Team } from '@prisma/client';
import React from 'react';

/**
 * Types for tenant access control
 */
export interface TenantFeatureMap {
  [key: string]: string[]; // Maps tenant type names to arrays of allowed features
}

export interface TenantTypeAccess {
  isLoading: boolean;
  hasAccess: boolean;
  tenantType: string | null;
  error?: string;
}

export interface TenantFeatureAccess extends TenantTypeAccess {
  features: string[];
}

interface CacheEntry {
  timestamp: number;
  result: TenantFeatureAccess;
}

/**
 * Defines which features are available for each tenant type.
 * This can be extended as new tenant types and features are added.
 */
export const TENANT_FEATURES: TenantFeatureMap = {
  PPE: ['dashboard', 'live-monitoring', 'analytics', 'reports'],
  CLINICAL: ['patients', 'appointments', 'medical-records', 'dashboard'],
  RETAIL: ['inventory', 'pos', 'customers', 'dashboard'],
  FARM: ['dashboard', 'crop-management', 'equipment-tracking'],
  DEFAULT: ['dashboard'], // Fallback features for all tenant types
};

/**
 * Cache for tenant access results to prevent unnecessary recalculations
 */
const accessCache = new Map<string, CacheEntry>();

const CACHE_TTL = 60000; // 1 minute in milliseconds

/**
 * Hook to check if the current team has access to a specific feature
 * @param feature The feature to check access for (optional)
 * @returns Object with loading state, access boolean, and tenant info
 */
export function useTenantAccess(feature?: string): TenantFeatureAccess {
  const router = useRouter();
  const teamSlug = router.query.slug as string | undefined;
  const { teams, isLoading: teamsLoading } = useTeams();
  const [accessState, setAccessState] = useState<TenantFeatureAccess>({
    isLoading: true,
    hasAccess: false,
    tenantType: null,
    features: [],
  });

  // Generate a cache key based on the team slug and feature
  const cacheKey = useMemo(
    () => `${teamSlug || ''}:${feature || 'all'}`,
    [teamSlug, feature]
  );

  // Check access and manage cache
  useEffect(() => {
    // If teams are still loading or no team slug, we're not ready to determine access
    if (teamsLoading || !teamSlug) return;

    // Check cache first
    const cachedResult = accessCache.get(cacheKey);
    const now = Date.now();
    if (cachedResult && now - cachedResult.timestamp < CACHE_TTL) {
      setAccessState(cachedResult.result);
      return;
    }

    // No valid cache, determine access
    const currentTeam = teams?.find((team) => team.slug === teamSlug);

    if (!currentTeam) {
      const result: TenantFeatureAccess = {
        isLoading: false,
        hasAccess: false,
        tenantType: null,
        features: [],
        error: 'Team not found',
      };
      setAccessState(result);
      accessCache.set(cacheKey, { timestamp: now, result });
      return;
    }

    const tenantType = currentTeam.TenantType?.name || 'DEFAULT';
    const allowedFeatures =
      TENANT_FEATURES[tenantType] || TENANT_FEATURES.DEFAULT;

    const result: TenantFeatureAccess = {
      isLoading: false,
      hasAccess: !feature || allowedFeatures.includes(feature),
      tenantType,
      features: allowedFeatures,
    };

    setAccessState(result);
    accessCache.set(cacheKey, { timestamp: now, result });
  }, [teamsLoading, teams, teamSlug, feature, cacheKey]);

  return accessState;
}

/**
 * Hook to check if the current team is of a specific tenant type
 * @param tenantTypeName The tenant type to check for
 * @returns Object with loading state and boolean result
 */
export function useTenantType(tenantTypeName: string): TenantTypeAccess {
  const { isLoading, tenantType } = useTenantAccess();

  return {
    isLoading,
    hasAccess: tenantType === tenantTypeName,
    tenantType,
  };
}

/**
 * Utility to check if a specific tenant type has access to a feature
 * @param tenantType The tenant type to check
 * @param feature The feature to check access for
 * @returns boolean indicating if the tenant type has access
 */
export function hasTenantTypeAccess(
  tenantType: string | null,
  feature: string
): boolean {
  if (!tenantType) return false;

  const allowedFeatures =
    TENANT_FEATURES[tenantType] || TENANT_FEATURES.DEFAULT;
  return allowedFeatures.includes(feature);
}

/**
 * Higher-order component to protect routes based on tenant features
 * @param Component The component to wrap with tenant access protection
 * @param requiredFeature The feature required to access this component
 * @param fallbackUrl Optional URL to redirect to if access is denied (defaults to dashboard)
 * @returns A new component with tenant access control
 */
export function withTenantAccess<P extends object>(
  Component: React.ComponentType<P>,
  requiredFeature: string,
  fallbackUrl?: string
): React.FC<P> {
  const displayName = Component.displayName || Component.name || 'Component';

  // Defined as JSX function component with explicit return type
  const WrappedComponent: React.FC<P> = (props: P) => {
    const router = useRouter();
    const { isLoading, hasAccess, tenantType } =
      useTenantAccess(requiredFeature);
    const teamSlug = router.query.slug as string | undefined;

    // Default fallback is the dashboard
    const redirectUrl =
      fallbackUrl || (teamSlug ? `/teams/${teamSlug}/dashboard` : '/');

    useEffect(() => {
      // Only redirect if we've confirmed no access and we have a team slug
      if (!isLoading && !hasAccess && teamSlug) {
        console.log(
          `Access denied: Tenant type "${tenantType}" doesn't have access to "${requiredFeature}"`
        );
        router.replace(redirectUrl);
      }
    }, [isLoading, hasAccess, router, redirectUrl, tenantType, teamSlug]);

    if (isLoading) {
      return null;
    }

    // Return null if no access (will redirect in the useEffect)
    if (!hasAccess) {
      return null;
    }

    // If we have access, render the component with proper jsx syntax
    return React.createElement(Component, props);
  };

  // Set the display name
  WrappedComponent.displayName = `withTenantAccess(${displayName})`;

  // Return the wrapped component
  return WrappedComponent;
}

// Type definition for team with TenantType included
interface TeamWithTenantType extends Team {
  TenantType?: {
    name: string;
  } | null;
}

// Type for the Prisma client (simplified for this context)
interface PrismaClient {
  team: {
    findUnique: (params: {
      where: { slug: string };
      include?: { TenantType: boolean };
    }) => Promise<TeamWithTenantType | null>;
  };
}

/**
 * For server-side rendering: redirects if tenant doesn't have required access
 * Use in getServerSideProps to protect routes on the server side
 */
export async function checkTenantAccessServerSide(
  context: GetServerSidePropsContext,
  requiredFeature: string,
  prisma: PrismaClient
) {
  const { params } = context;
  const teamSlug = params?.slug as string | undefined;

  if (!teamSlug) {
    return {
      redirect: {
        destination: '/',
        permanent: false,
      },
    };
  }

  try {
    // Find the team and get tenant type
    const team = await prisma.team.findUnique({
      where: { slug: teamSlug },
      include: { TenantType: true },
    });

    if (!team) {
      return {
        redirect: {
          destination: '/',
          permanent: false,
        },
      };
    }

    const tenantType = team.TenantType?.name || 'DEFAULT';
    const allowedFeatures =
      TENANT_FEATURES[tenantType] || TENANT_FEATURES.DEFAULT;

    // If tenant doesn't have access to this feature, redirect
    if (!allowedFeatures.includes(requiredFeature)) {
      return {
        redirect: {
          destination: `/teams/${teamSlug}/dashboard`,
          permanent: false,
        },
      };
    }

    // Access is allowed, continue
    return {
      props: {
        tenantType,
      },
    };
  } catch (error) {
    console.error('Error checking tenant access:', error);
    return {
      redirect: {
        destination: `/teams/${teamSlug}/dashboard`,
        permanent: false,
      },
    };
  }
}

/**
 * Conditionally renders a component based on tenant access to a feature
 */
export const TenantFeature: React.FC<{
  feature: string;
  children: React.ReactNode;
  fallback?: React.ReactNode;
}> = ({ feature, children, fallback = null }) => {
  const { hasAccess, isLoading } = useTenantAccess(feature);

  if (isLoading) {
    // Return null during loading or use a skeleton component
    return null;
  }

  // Use standard return without JSX syntax in .ts file
  return hasAccess ? children : fallback;
};
