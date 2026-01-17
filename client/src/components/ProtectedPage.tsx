import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import Layout from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { LogIn, Loader2, ShieldX } from "lucide-react";
import woodTexture from "@assets/generated_images/dark_rustic_wood_texture.png";
import { canAccess, type FeatureKey, FEATURE_PERMISSIONS } from "@shared/permissions";

export interface ProtectedPageProps {
  children: ReactNode;
  title?: string;
  description?: string;
  requiredRole?: number;
  requiredFeature?: FeatureKey;
}

export default function ProtectedPage({ children, title = "Members Only", description, requiredRole, requiredFeature }: ProtectedPageProps) {
  const { user, isLoading } = useAuth();
  const [location] = useLocation();
  
  const userLevel = user?.role ?? 1;
  const effectiveRequiredRole = requiredFeature 
    ? FEATURE_PERMISSIONS[requiredFeature] 
    : requiredRole;
  const hasAccess = requiredFeature 
    ? canAccess(userLevel, requiredFeature) 
    : (!effectiveRequiredRole || userLevel >= effectiveRequiredRole);

  if (isLoading) {
    return (
      <Layout>
        <div 
          className="min-h-screen bg-background relative flex items-center justify-center"
          style={{
            backgroundImage: `linear-gradient(rgba(0,0,0,0.9), rgba(0,0,0,0.9)), url(${woodTexture})`,
            backgroundSize: 'cover',
            backgroundAttachment: 'fixed'
          }}
        >
          <div className="text-center">
            <Loader2 className="w-12 h-12 animate-spin text-primary mx-auto mb-4" />
            <p className="text-gray-400 font-serif">Loading...</p>
          </div>
        </div>
      </Layout>
    );
  }

  if (!user) {
    return (
      <Layout>
        <div 
          className="min-h-screen bg-background relative flex items-center justify-center py-20 px-4"
          style={{
            backgroundImage: `linear-gradient(rgba(0,0,0,0.9), rgba(0,0,0,0.9)), url(${woodTexture})`,
            backgroundSize: 'cover',
            backgroundAttachment: 'fixed'
          }}
        >
          <Card className="w-full max-w-md bg-[#2a1e16] border border-[#5c4033] text-white">
            <CardHeader className="text-center">
              <LogIn className="w-16 h-16 text-primary mx-auto mb-4" />
              <CardTitle className="text-2xl font-display uppercase tracking-widest">{title}</CardTitle>
            </CardHeader>
            <CardContent className="text-center space-y-4">
              <p className="text-gray-400 font-serif">
                {description || "You must be logged in to access this content. Please login or create an account to continue."}
              </p>
              <div className="flex gap-4 justify-center">
                <Link href={`/login?returnTo=${encodeURIComponent(location)}`}>
                  <Button className="bg-primary hover:bg-primary/90 text-white font-bold tracking-widest uppercase px-6" data-testid="button-login">
                    <LogIn className="w-4 h-4 mr-2" />
                    Login
                  </Button>
                </Link>
                <Link href={`/signup?returnTo=${encodeURIComponent(location)}`}>
                  <Button variant="outline" className="border-primary/50 text-primary font-bold tracking-widest uppercase px-6" data-testid="button-signup">
                    Sign Up
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </Layout>
    );
  }

  if (!hasAccess) {
    return (
      <Layout>
        <div 
          className="min-h-screen bg-background relative flex items-center justify-center py-20 px-4"
          style={{
            backgroundImage: `linear-gradient(rgba(0,0,0,0.9), rgba(0,0,0,0.9)), url(${woodTexture})`,
            backgroundSize: 'cover',
            backgroundAttachment: 'fixed'
          }}
        >
          <Card className="w-full max-w-md bg-[#2a1e16] border border-[#5c4033] text-white">
            <CardHeader className="text-center">
              <ShieldX className="w-16 h-16 text-red-500 mx-auto mb-4" />
              <CardTitle className="text-2xl font-display uppercase tracking-widest">Not Authorized</CardTitle>
            </CardHeader>
            <CardContent className="text-center space-y-4">
              <p className="text-gray-400 font-serif">
                You do not have permission to access this page. Please contact an administrator if you believe this is an error.
              </p>
              <Link href="/">
                <Button className="bg-primary hover:bg-primary/90 text-white font-bold tracking-widest uppercase px-6">
                  Return Home
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </Layout>
    );
  }

  return <>{children}</>;
}
