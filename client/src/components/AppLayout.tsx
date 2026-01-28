import { useAuth } from "@/hooks/use-auth";
import DashboardLayout from "@/components/DashboardLayout";
import Layout from "@/components/layout";
import { Loader2 } from "lucide-react";

interface AppLayoutProps {
  children: React.ReactNode;
  forcePublic?: boolean;
}

export default function AppLayout({ children, forcePublic = false }: AppLayoutProps) {
  const { user, isLoading } = useAuth();

  if (forcePublic) {
    return <Layout>{children}</Layout>;
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-amber-500" />
      </div>
    );
  }

  if (!user) {
    return <Layout>{children}</Layout>;
  }

  return <DashboardLayout>{children}</DashboardLayout>;
}
