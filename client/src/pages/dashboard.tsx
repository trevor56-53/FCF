import { useLocation } from "wouter";
import { useAuth, getRoleLabel } from "@/hooks/use-auth";
import DashboardLayout from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, User, Shield, LogOut, Settings, Users, FileText, Calendar, MapPin as MapIcon, ClipboardList, Wallet, Heart } from "lucide-react";
import { AchievementsProgress } from "@/components/AchievementsProgress";

const isDevelopment = import.meta.env.DEV;

export default function Dashboard() {
  const [, navigate] = useLocation();
  const { user, isLoading, logout, isLoggingOut } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-amber-500" />
      </div>
    );
  }

  if (!user) {
    navigate("/login");
    return null;
  }

  const isAdmin = user.role >= 3;
  const isSuperAdmin = user.role >= 5;

  return (
    <DashboardLayout>
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="font-cinzel text-3xl text-amber-100 mb-2">
            Welcome, {user.name}
          </h1>
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="bg-amber-900/50 text-amber-200">
              {getRoleLabel(user.role)}
            </Badge>
            {user.outpostNumber && (
              <Badge variant="outline" className="border-stone-600 text-stone-300">
                Outpost {user.outpostNumber}
              </Badge>
            )}
          </div>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          <AchievementsProgress />

          <Card className="border-amber-900/30 bg-gradient-to-b from-stone-900/90 to-stone-950/90">
            <CardHeader>
              <div className="w-12 h-12 bg-amber-900/30 rounded-lg flex items-center justify-center mb-2">
                <User className="w-6 h-6 text-amber-500" />
              </div>
              <CardTitle className="text-amber-100">My Profile</CardTitle>
              <CardDescription className="text-stone-400">
                View and manage your account details
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 text-sm text-stone-300">
                <p><span className="text-stone-500">Email:</span> {user.email}</p>
                <p><span className="text-stone-500">Member since:</span> {new Date(user.createdAt).toLocaleDateString()}</p>
              </div>
            </CardContent>
          </Card>

          <Card className="border-amber-900/30 bg-gradient-to-b from-stone-900/90 to-stone-950/90">
            <CardHeader>
              <div className="w-12 h-12 bg-amber-900/30 rounded-lg flex items-center justify-center mb-2">
                <MapIcon className="w-6 h-6 text-amber-500" />
              </div>
              <CardTitle className="text-amber-100">Skills</CardTitle>
              <CardDescription className="text-stone-400">
                Track your advancement on the trails
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button
                variant="outline"
                className="w-full border-amber-700 text-amber-200 hover:bg-amber-900/30"
                onClick={() => navigate("/resources")}
                data-testid="button-view-trails"
              >
                View Skills
              </Button>
            </CardContent>
          </Card>

          <Card className="border-amber-900/30 bg-gradient-to-b from-stone-900/90 to-stone-950/90">
            <CardHeader>
              <div className="w-12 h-12 bg-amber-900/30 rounded-lg flex items-center justify-center mb-2">
                <ClipboardList className="w-6 h-6 text-amber-500" />
              </div>
              <CardTitle className="text-amber-100">Service Tracker</CardTitle>
              <CardDescription className="text-stone-400">
                Log your service hours and track Trappers Brigade status
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button
                variant="outline"
                className="w-full border-amber-700 text-amber-200 hover:bg-amber-900/30"
                onClick={() => navigate("/service-tracker")}
                data-testid="button-view-service"
              >
                View Service Log
              </Button>
            </CardContent>
          </Card>

          <Card className="border-amber-900/30 bg-gradient-to-b from-stone-900/90 to-stone-950/90">
            <CardHeader>
              <div className="w-12 h-12 bg-amber-900/30 rounded-lg flex items-center justify-center mb-2">
                <Calendar className="w-6 h-6 text-amber-500" />
              </div>
              <CardTitle className="text-amber-100">Upcoming Events</CardTitle>
              <CardDescription className="text-stone-400">
                View and register for FCF events
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button
                variant="outline"
                className="w-full border-amber-700 text-amber-200 hover:bg-amber-900/30"
                onClick={() => navigate("/events")}
                data-testid="button-view-events"
              >
                View Events
              </Button>
            </CardContent>
          </Card>

          <Card className="border-amber-900/30 bg-gradient-to-b from-stone-900/90 to-stone-950/90">
            <CardHeader>
              <div className="w-12 h-12 bg-amber-900/30 rounded-lg flex items-center justify-center mb-2">
                <Wallet className="w-6 h-6 text-amber-500" />
              </div>
              <CardTitle className="text-amber-100">Credentials Wallet</CardTitle>
              <CardDescription className="text-stone-400">
                Store certificates, licenses, and training records
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button
                variant="outline"
                className="w-full border-amber-700 text-amber-200 hover:bg-amber-900/30"
                onClick={() => navigate("/credentials")}
                data-testid="button-view-credentials"
              >
                View Credentials
              </Button>
            </CardContent>
          </Card>

          {isDevelopment && (
            <Card className="border-amber-900/30 bg-gradient-to-b from-stone-900/90 to-stone-950/90">
              <CardHeader>
                <div className="w-12 h-12 bg-amber-900/30 rounded-lg flex items-center justify-center mb-2">
                  <Heart className="w-6 h-6 text-amber-500" />
                </div>
                <CardTitle className="text-amber-100">Mentorship</CardTitle>
                <CardDescription className="text-stone-400">
                  Find a mentor or help guide newer members
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button
                  variant="outline"
                  className="w-full border-amber-700 text-amber-200 hover:bg-amber-900/30"
                  onClick={() => navigate("/mentorship")}
                  data-testid="button-view-mentorship"
                >
                  Mentorship Program
                </Button>
              </CardContent>
            </Card>
          )}

          {isSuperAdmin && (
            <Card className="border-blue-900/30 bg-gradient-to-b from-stone-900/90 to-stone-950/90">
              <CardHeader>
                <div className="w-12 h-12 bg-blue-900/30 rounded-lg flex items-center justify-center mb-2">
                  <Users className="w-6 h-6 text-blue-400" />
                </div>
                <CardTitle className="text-blue-100">Manage Users</CardTitle>
                <CardDescription className="text-stone-400">
                  View and manage user accounts in your scope
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button
                  variant="outline"
                  className="w-full border-blue-700 text-blue-200 hover:bg-blue-900/30"
                  onClick={() => navigate("/accounts")}
                  data-testid="button-manage-users"
                >
                  User Management
                </Button>
              </CardContent>
            </Card>
          )}

          {isAdmin && (
            <>
              <Card className="border-blue-900/30 bg-gradient-to-b from-stone-900/90 to-stone-950/90">
                <CardHeader>
                  <div className="w-12 h-12 bg-blue-900/30 rounded-lg flex items-center justify-center mb-2">
                    <FileText className="w-6 h-6 text-blue-400" />
                  </div>
                  <CardTitle className="text-blue-100">Requests</CardTitle>
                  <CardDescription className="text-stone-400">
                    View all submitted requests
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Button
                    variant="outline"
                    className="w-full border-blue-700 text-blue-200 hover:bg-blue-900/30"
                    onClick={() => navigate("/requests")}
                    data-testid="button-change-requests"
                  >
                    View Requests
                  </Button>
                </CardContent>
              </Card>
            </>
          )}

          {isSuperAdmin && (
            <>
              <Card className="border-purple-900/30 bg-gradient-to-b from-stone-900/90 to-stone-950/90">
                <CardHeader>
                  <div className="w-12 h-12 bg-purple-900/30 rounded-lg flex items-center justify-center mb-2">
                    <Shield className="w-6 h-6 text-purple-400" />
                  </div>
                  <CardTitle className="text-purple-100">Master Admin</CardTitle>
                  <CardDescription className="text-stone-400">
                    Full system administration access
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Button
                    variant="outline"
                    className="w-full border-purple-700 text-purple-200 hover:bg-purple-900/30"
                    onClick={() => navigate("/admin")}
                    data-testid="button-super-admin"
                  >
                    Admin Dashboard
                  </Button>
                </CardContent>
              </Card>

              {isDevelopment && (
                <Card className="border-purple-900/30 bg-gradient-to-b from-stone-900/90 to-stone-950/90">
                  <CardHeader>
                    <div className="w-12 h-12 bg-purple-900/30 rounded-lg flex items-center justify-center mb-2">
                      <Heart className="w-6 h-6 text-purple-400" />
                    </div>
                    <CardTitle className="text-purple-100">Mentorship Admin</CardTitle>
                    <CardDescription className="text-stone-400">
                      Approve mentors and moderate conversations
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Button
                      variant="outline"
                      className="w-full border-purple-700 text-purple-200 hover:bg-purple-900/30"
                      onClick={() => navigate("/mentorship-admin")}
                      data-testid="button-mentorship-admin"
                    >
                      Mentorship Admin
                    </Button>
                  </CardContent>
                </Card>
              )}
            </>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
