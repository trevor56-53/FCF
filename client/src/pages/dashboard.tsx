import { useState } from "react";
import { useLocation } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth, getRoleLabel } from "@/hooks/use-auth";
import DashboardLayout from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, User, Shield, LogOut, Settings, Users, FileText, Calendar, MapPin as MapIcon, ClipboardList, Wallet, Heart, Key, Eye, EyeOff, Pencil, Save, X } from "lucide-react";
import { AchievementsProgress } from "@/components/AchievementsProgress";
import { toast } from "sonner";

const isDevelopment = import.meta.env.DEV;

export default function Dashboard() {
  const [, navigate] = useLocation();
  const queryClient = useQueryClient();
  const { user, isLoading, logout, isLoggingOut } = useAuth();
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  const [editingProfile, setEditingProfile] = useState(false);
  const [editName, setEditName] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);

  const handleStartEditing = () => {
    if (user) {
      setEditName(user.name);
      setEditEmail(user.email);
      setEditingProfile(true);
    }
  };

  const handleSaveProfile = async () => {
    if (!editName.trim()) {
      toast.error("Name cannot be empty");
      return;
    }
    if (!editEmail.trim() || !editEmail.includes("@")) {
      toast.error("Please enter a valid email address");
      return;
    }

    setSavingProfile(true);
    try {
      const res = await fetch("/api/auth/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ name: editName.trim(), email: editEmail.trim() })
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to update profile");
      }

      queryClient.setQueryData(["auth", "me"], { user: data.user });
      toast.success("Profile updated successfully!");
      setEditingProfile(false);
    } catch (error: any) {
      toast.error(error.message || "Failed to update profile");
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (newPassword !== confirmPassword) {
      toast.error("New passwords don't match");
      return;
    }
    
    if (newPassword.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }
    
    setChangingPassword(true);
    try {
      const res = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ currentPassword, newPassword })
      });
      
      const data = await res.json();
      
      if (!res.ok) {
        throw new Error(data.error || "Failed to change password");
      }
      
      toast.success("Password changed successfully!");
      setShowPasswordForm(false);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (error: any) {
      toast.error(error.message || "Failed to change password");
    } finally {
      setChangingPassword(false);
    }
  };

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
              {editingProfile ? (
                <div className="space-y-3">
                  <div className="space-y-1">
                    <Label className="text-stone-400 text-xs">Name</Label>
                    <Input
                      className="bg-stone-800 border-stone-600 text-white"
                      value={editName}
                      onChange={e => setEditName(e.target.value)}
                      data-testid="input-edit-name"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-stone-400 text-xs">Email</Label>
                    <Input
                      type="email"
                      className="bg-stone-800 border-stone-600 text-white"
                      value={editEmail}
                      onChange={e => setEditEmail(e.target.value)}
                      data-testid="input-edit-email"
                    />
                  </div>
                  <div className="flex gap-2 mt-2">
                    <Button
                      className="flex-1 bg-amber-700 hover:bg-amber-600 text-white"
                      onClick={handleSaveProfile}
                      disabled={savingProfile}
                      data-testid="button-save-profile"
                    >
                      {savingProfile ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
                      Save
                    </Button>
                    <Button
                      variant="outline"
                      className="border-stone-600 text-stone-300 hover:bg-stone-800"
                      onClick={() => setEditingProfile(false)}
                      disabled={savingProfile}
                      data-testid="button-cancel-edit"
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="space-y-2 text-sm text-stone-300">
                    <p><span className="text-stone-500">Name:</span> {user.name}</p>
                    <p><span className="text-stone-500">Email:</span> {user.email}</p>
                    <p><span className="text-stone-500">Member since:</span> {new Date(user.createdAt).toLocaleDateString()}</p>
                  </div>
                  <Button
                    variant="outline"
                    className="w-full mt-4 border-amber-700 text-amber-200 hover:bg-amber-900/30"
                    onClick={handleStartEditing}
                    data-testid="button-edit-profile"
                  >
                    <Pencil className="w-4 h-4 mr-2" />
                    Edit Profile
                  </Button>
                </>
              )}
              <Button
                variant="outline"
                className="w-full mt-3 border-amber-700 text-amber-200 hover:bg-amber-900/30"
                onClick={() => setShowPasswordForm(!showPasswordForm)}
                data-testid="button-change-password"
              >
                <Key className="w-4 h-4 mr-2" />
                Change Password
              </Button>
              
              {showPasswordForm && (
                <form onSubmit={handleChangePassword} className="mt-4 space-y-3">
                  <div className="space-y-1">
                    <Label className="text-stone-400 text-xs">Current Password</Label>
                    <div className="relative">
                      <Input
                        type={showCurrentPassword ? "text" : "password"}
                        required
                        className="bg-stone-800 border-stone-600 text-white pr-10"
                        value={currentPassword}
                        onChange={e => setCurrentPassword(e.target.value)}
                        data-testid="input-current-password"
                      />
                      <button
                        type="button"
                        className="absolute right-2 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-200"
                        onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                      >
                        {showCurrentPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-stone-400 text-xs">New Password</Label>
                    <div className="relative">
                      <Input
                        type={showNewPassword ? "text" : "password"}
                        required
                        className="bg-stone-800 border-stone-600 text-white pr-10"
                        value={newPassword}
                        onChange={e => setNewPassword(e.target.value)}
                        data-testid="input-new-password"
                      />
                      <button
                        type="button"
                        className="absolute right-2 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-200"
                        onClick={() => setShowNewPassword(!showNewPassword)}
                      >
                        {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-stone-400 text-xs">Confirm New Password</Label>
                    <Input
                      type={showNewPassword ? "text" : "password"}
                      required
                      className="bg-stone-800 border-stone-600 text-white"
                      value={confirmPassword}
                      onChange={e => setConfirmPassword(e.target.value)}
                      data-testid="input-confirm-password"
                    />
                  </div>
                  <Button
                    type="submit"
                    className="w-full bg-amber-700 hover:bg-amber-600 text-white"
                    disabled={changingPassword}
                    data-testid="button-submit-password"
                  >
                    {changingPassword ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                    Save New Password
                  </Button>
                </form>
              )}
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
