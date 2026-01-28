import { useAuth } from "@/hooks/use-auth";
import DashboardLayout from "@/components/DashboardLayout";
import Layout from "@/components/layout";

interface AppLayoutProps {
  children: React.ReactNode;
  forcePublic?: boolean;
}

export default function AppLayout({ children, forcePublic = false }: AppLayoutProps) {
  const { user, isLoading } = useAuth();

  if (forcePublic || !user) {
    return <Layout>{children}</Layout>;
  }

  return <DashboardLayout>{children}</DashboardLayout>;
}
