import { ReactNode } from "react";
import { useAuth } from "@/hooks/use-auth";
import { canAccess, FeatureKey } from "@shared/permissions";

interface RequireProps {
  feature: FeatureKey;
  children: ReactNode;
  fallback?: ReactNode;
}

export function Require({ feature, children, fallback = null }: RequireProps) {
  const { user, isLoading } = useAuth();
  
  if (isLoading) {
    return null;
  }
  
  const userLevel = user?.role ?? 1;
  
  if (!canAccess(userLevel, feature)) {
    return <>{fallback}</>;
  }
  
  return <>{children}</>;
}

export function useCanAccess(feature: FeatureKey): boolean {
  const { user, isLoading } = useAuth();
  
  if (isLoading) {
    return false;
  }
  
  const userLevel = user?.role ?? 1;
  return canAccess(userLevel, feature);
}

export function useUserLevel(): number {
  const { user } = useAuth();
  return user?.role ?? 1;
}
