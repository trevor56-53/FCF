import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import AppLayout from "@/components/AppLayout";
import ProtectedPage from "@/components/ProtectedPage";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Users, Shield, Calendar, Mail, Edit, Loader2, Trash2, KeyRound, Eye, MapPin, Award } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";

interface UserAccount {
  id: string;
  name: string;
  email: string;
  role: number;
  fcfRank: string | null;
  territoryId: number | null;
  districtId: number | null;
  territoryName: string | null;
  districtName: string | null;
  outpostNumber: string | null;
  status: string;
  createdAt: string;
  lastLoginAt: string | null;
}

interface Territory {
  id: number;
  name: string;
}

interface District {
  id: number;
  name: string;
  territoryId: number;
}

interface Outpost {
  id: number;
  outpostNumber: string;
  districtId: number;
}

const ROLE_NAMES: Record<number, string> = {
  1: "Guest",
  2: "Member",
  2.5: "Outpost Coordinator",
  3: "Chapter/District Leader",
  4: "Territory Leader",
  5: "Master"
};

const ROLE_COLORS: Record<number, string> = {
  1: "bg-gray-500",
  2: "bg-green-600",
  2.5: "bg-blue-500",
  3: "bg-purple-600",
  4: "bg-orange-600",
  5: "bg-red-600"
};

const ROLE_OPTIONS = [
  { value: 2, label: "Member" },
  { value: 2.5, label: "Outpost Coordinator" },
  { value: 3, label: "Chapter/District Leader" },
  { value: 4, label: "Territory Leader" },
  { value: 5, label: "Master" }
];

export default function AccountsPage() {
  const { user: currentUser } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [editingAccount, setEditingAccount] = useState<UserAccount | null>(null);
  const [editForm, setEditForm] = useState({ 
    name: "", 
    role: 2, 
    status: "active",
    territoryId: null as number | null,
    districtId: null as number | null,
    outpostNumber: ""
  });
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [deletingAccount, setDeletingAccount] = useState<UserAccount | null>(null);
  const [passwordResetAccount, setPasswordResetAccount] = useState<UserAccount | null>(null);
  const [newPassword, setNewPassword] = useState("");
  const [viewingAccount, setViewingAccount] = useState<UserAccount | null>(null);

  const isMaster = currentUser && currentUser.role >= 5;

  const { data: accounts = [], isLoading } = useQuery<UserAccount[]>({
    queryKey: ["admin", "accounts"],
    queryFn: async () => {
      const res = await fetch("/api/admin/accounts");
      if (!res.ok) throw new Error("Failed to fetch accounts");
      return res.json();
    },
  });

  const { data: territories = [] } = useQuery<Territory[]>({
    queryKey: ["auth", "territories"],
    queryFn: async () => {
      const res = await fetch("/api/auth/territories");
      if (!res.ok) throw new Error("Failed to fetch territories");
      return res.json();
    },
  });

  const { data: districts = [] } = useQuery<District[]>({
    queryKey: ["auth", "districts"],
    queryFn: async () => {
      const res = await fetch("/api/auth/districts");
      if (!res.ok) throw new Error("Failed to fetch districts");
      return res.json();
    },
  });

  const { data: outposts = [] } = useQuery<Outpost[]>({
    queryKey: ["auth", "outposts"],
    queryFn: async () => {
      const res = await fetch("/api/auth/outposts");
      if (!res.ok) throw new Error("Failed to fetch outposts");
      return res.json();
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (data: { 
      id: string; 
      name: string; 
      role: number; 
      status: string;
      territoryId?: number | null;
      districtId?: number | null;
      outpostNumber?: string | null;
    }) => {
      const res = await fetch(`/api/admin/accounts/${data.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          name: data.name, 
          role: data.role, 
          status: data.status,
          territoryId: data.territoryId,
          districtId: data.districtId,
          outpostNumber: data.outpostNumber || null
        }),
      });
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || "Failed to update account");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "accounts"] });
      setEditingAccount(null);
      setFieldErrors({});
      toast({ title: "User updated successfully", description: "The account has been updated." });
    },
    onError: (error: Error) => {
      toast({ title: "Fix the highlighted fields", description: error.message, variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (userId: string) => {
      const res = await fetch(`/api/admin/accounts/${userId}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete account");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "accounts"] });
      setDeletingAccount(null);
      toast({ title: "Account Deleted", description: "The account has been permanently deleted." });
    },
    onError: (error: Error) => {
      toast({ title: "Delete Failed", description: error.message, variant: "destructive" });
    },
  });

  const resetPasswordMutation = useMutation({
    mutationFn: async ({ userId, newPassword }: { userId: string; newPassword: string }) => {
      const res = await fetch(`/api/admin/accounts/${userId}/reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ newPassword }),
      });
      if (!res.ok) throw new Error("Failed to reset password");
      return res.json();
    },
    onSuccess: () => {
      setPasswordResetAccount(null);
      setNewPassword("");
      toast({ title: "Password Reset", description: "The password has been changed successfully." });
    },
    onError: (error: Error) => {
      toast({ title: "Reset Failed", description: error.message, variant: "destructive" });
    },
  });

  const canEditAccount = (account: UserAccount): boolean => {
    if (!currentUser) return false;
    if (account.id === currentUser.id) return false;
    if (currentUser.role <= account.role) return false;
    return true;
  };

  const getMaxAssignableRole = (): number => {
    if (!currentUser) return 1;
    if (currentUser.role >= 5) return 4; // Master can assign up to Territory Leader
    return currentUser.role - 0.5;
  };

  const openEditDialog = (account: UserAccount) => {
    setEditingAccount(account);
    setEditForm({ 
      name: account.name, 
      role: account.role, 
      status: account.status,
      territoryId: account.territoryId,
      districtId: account.districtId,
      outpostNumber: account.outpostNumber || ""
    });
    setFieldErrors({});
  };

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};
    
    // Outpost Coordinator requires outpostNumber
    if (editForm.role === 2.5 && !editForm.outpostNumber) {
      errors.outpostNumber = "Outpost Number is required for Outpost Coordinators.";
    }
    // Chapter Leader requires districtId (chapter)
    if (editForm.role === 3 && !editForm.districtId) {
      errors.districtId = "Chapter is required for Chapter Leaders.";
    }
    // Territory Leader requires territoryId
    if (editForm.role === 4 && !editForm.territoryId) {
      errors.territoryId = "Territory is required for Territory Leaders.";
    }
    
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSaveEdit = () => {
    if (!editingAccount) return;
    if (!validateForm()) {
      toast({ title: "Fix the highlighted fields", description: "Please fill in all required fields.", variant: "destructive" });
      return;
    }
    updateMutation.mutate({
      id: editingAccount.id,
      name: editForm.name,
      role: editForm.role,
      status: editForm.status,
      territoryId: editForm.territoryId,
      districtId: editForm.districtId,
      outpostNumber: editForm.outpostNumber || null
    });
  };

  const handleRoleChange = (newRole: number) => {
    setEditForm(prev => {
      const updated = { ...prev, role: newRole };
      // Clear ALL location fields when role changes, then user must select appropriate field for new role
      if (newRole < 2.5) {
        // Member or Guest - clear all location fields
        updated.territoryId = null;
        updated.districtId = null;
        updated.outpostNumber = "";
      } else if (newRole === 2.5) {
        // Outpost Coordinator - needs outpostNumber, clear district/territory
        updated.territoryId = null;
        updated.districtId = null;
      } else if (newRole === 3) {
        // Chapter Leader - needs districtId, clear outpostNumber and territory
        updated.territoryId = null;
        updated.outpostNumber = "";
      } else if (newRole === 4) {
        // Territory Leader - needs territoryId, clear district and outpost
        updated.districtId = null;
        updated.outpostNumber = "";
      } else if (newRole >= 5) {
        // Master - clear all location fields
        updated.territoryId = null;
        updated.districtId = null;
        updated.outpostNumber = "";
      }
      return updated;
    });
    // Clear errors when role changes
    setFieldErrors({});
  };

  return (
    <ProtectedPage requiredRole={2.5}>
      <AppLayout>
        <div className="container mx-auto px-6 py-12">
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-2">
              <Users className="w-8 h-8 text-amber-500" />
              <h1 className="text-3xl font-cinzel font-bold text-amber-100">Manage Accounts</h1>
            </div>
            <p className="text-stone-400">View and manage accounts under your leadership</p>
          </div>

          {isLoading ? (
            <div className="flex justify-center py-12">
              <div className="animate-spin w-8 h-8 border-4 border-amber-500 border-t-transparent rounded-full" />
            </div>
          ) : (
            <div className="grid gap-4">
              <Card className="bg-stone-900/50 border-amber-900/30">
                <CardHeader className="pb-2">
                  <CardTitle className="text-amber-100 flex items-center gap-2">
                    <Shield className="w-5 h-5" />
                    {accounts.length} Total Accounts
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm" data-testid="accounts-table">
                      <thead>
                        <tr className="border-b border-stone-700 text-stone-400">
                          <th className="text-left py-3 px-2">Name</th>
                          <th className="text-left py-3 px-2">Email</th>
                          <th className="text-left py-3 px-2">Role</th>
                          <th className="text-left py-3 px-2">Territory</th>
                          <th className="text-left py-3 px-2">Chapter</th>
                          <th className="text-left py-3 px-2">Status</th>
                          <th className="text-left py-3 px-2">Created</th>
                          <th className="text-left py-3 px-2">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {accounts.map((account) => (
                          <tr 
                            key={account.id} 
                            className="border-b border-stone-800 hover:bg-stone-800/50"
                            data-testid={`account-row-${account.id}`}
                          >
                            <td className="py-3 px-2 text-stone-100 font-medium">
                              <button 
                                className="text-left hover:text-amber-400 cursor-pointer flex items-center gap-2"
                                onClick={() => setViewingAccount(account)}
                                data-testid={`view-account-${account.id}`}
                              >
                                {account.name}
                                {account.fcfRank && (
                                  <Badge variant="outline" className="text-xs border-amber-700 text-amber-400">
                                    {account.fcfRank}
                                  </Badge>
                                )}
                              </button>
                            </td>
                            <td className="py-3 px-2 text-stone-300">
                              <div className="flex items-center gap-1">
                                <Mail className="w-3 h-3" />
                                {account.email}
                              </div>
                            </td>
                            <td className="py-3 px-2">
                              <Badge className={`${ROLE_COLORS[account.role] || "bg-gray-500"} text-white text-xs`}>
                                {ROLE_NAMES[account.role] || `Level ${account.role}`}
                              </Badge>
                            </td>
                            <td className="py-3 px-2 text-stone-300">
                              {account.territoryName || "-"}
                            </td>
                            <td className="py-3 px-2 text-stone-300">
                              {account.districtName || "-"}
                            </td>
                            <td className="py-3 px-2">
                              <Badge variant={account.status === "active" ? "default" : "secondary"} className="text-xs">
                                {account.status}
                              </Badge>
                            </td>
                            <td className="py-3 px-2 text-stone-400 text-xs">
                              <div className="flex items-center gap-1">
                                <Calendar className="w-3 h-3" />
                                {new Date(account.createdAt).toLocaleDateString()}
                              </div>
                            </td>
                            <td className="py-3 px-2">
                              <div className="flex items-center gap-1">
                                {canEditAccount(account) && (
                                  <Button
                                    size="sm"
                                    variant="ghost"
                                    className="text-amber-500 hover:text-amber-400 hover:bg-amber-900/20"
                                    onClick={() => openEditDialog(account)}
                                    data-testid={`edit-account-${account.id}`}
                                  >
                                    <Edit className="w-4 h-4" />
                                  </Button>
                                )}
                                {isMaster && (
                                  <>
                                    <Button
                                      size="sm"
                                      variant="ghost"
                                      className="text-blue-500 hover:text-blue-400 hover:bg-blue-900/20"
                                      onClick={() => setPasswordResetAccount(account)}
                                      data-testid={`reset-password-${account.id}`}
                                    >
                                      <KeyRound className="w-4 h-4" />
                                    </Button>
                                    <Button
                                      size="sm"
                                      variant="ghost"
                                      className="text-red-500 hover:text-red-400 hover:bg-red-900/20"
                                      onClick={() => setDeletingAccount(account)}
                                      data-testid={`delete-account-${account.id}`}
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </Button>
                                  </>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </div>

        <Dialog open={!!editingAccount} onOpenChange={(open) => !open && setEditingAccount(null)}>
          <DialogContent className="bg-stone-900 border-amber-900/30 text-stone-100">
            <DialogHeader>
              <DialogTitle className="text-amber-100 font-cinzel">Edit Account</DialogTitle>
            </DialogHeader>
            {editingAccount && (
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label className="text-stone-300">Name</Label>
                  <Input
                    value={editForm.name}
                    onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                    className="bg-stone-800 border-stone-700 text-stone-100"
                    data-testid="input-edit-name"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-stone-300">Email (read-only)</Label>
                  <Input
                    value={editingAccount.email}
                    disabled
                    className="bg-stone-800/50 border-stone-700 text-stone-400"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-stone-300">Role</Label>
                  <Select
                    value={editForm.role.toString()}
                    onValueChange={(v) => handleRoleChange(parseFloat(v))}
                  >
                    <SelectTrigger className="bg-stone-800 border-stone-700 text-stone-100" data-testid="select-edit-role">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-stone-800 border-stone-700">
                      {ROLE_OPTIONS.filter(r => r.value <= getMaxAssignableRole()).map((role) => (
                        <SelectItem key={role.value} value={role.value.toString()} className="text-stone-100">
                          {role.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Territory dropdown - shown for Territory Leader (role 4) */}
                {editForm.role === 4 && (
                  <div className="space-y-2">
                    <Label className="text-stone-300">Territory <span className="text-red-400">*</span></Label>
                    <Select
                      value={editForm.territoryId?.toString() || ""}
                      onValueChange={(v) => setEditForm({ ...editForm, territoryId: parseInt(v) })}
                    >
                      <SelectTrigger 
                        className={`bg-stone-800 border-stone-700 text-stone-100 ${fieldErrors.territoryId ? 'border-red-500' : ''}`} 
                        data-testid="select-edit-territory"
                      >
                        <SelectValue placeholder="Select a territory" />
                      </SelectTrigger>
                      <SelectContent className="bg-stone-800 border-stone-700">
                        {territories.map((territory) => (
                          <SelectItem key={territory.id} value={territory.id.toString()} className="text-stone-100">
                            {territory.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {fieldErrors.territoryId && (
                      <p className="text-red-400 text-sm">{fieldErrors.territoryId}</p>
                    )}
                  </div>
                )}

                {/* Chapter dropdown - shown for Chapter Leader (role 3) */}
                {editForm.role === 3 && (
                  <div className="space-y-2">
                    <Label className="text-stone-300">Chapter <span className="text-red-400">*</span></Label>
                    <Select
                      value={editForm.districtId?.toString() || ""}
                      onValueChange={(v) => setEditForm({ ...editForm, districtId: parseInt(v) })}
                    >
                      <SelectTrigger 
                        className={`bg-stone-800 border-stone-700 text-stone-100 ${fieldErrors.districtId ? 'border-red-500' : ''}`} 
                        data-testid="select-edit-chapter"
                      >
                        <SelectValue placeholder="Select a chapter" />
                      </SelectTrigger>
                      <SelectContent className="bg-stone-800 border-stone-700">
                        {districts.map((district) => (
                          <SelectItem key={district.id} value={district.id.toString()} className="text-stone-100">
                            {district.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {fieldErrors.districtId && (
                      <p className="text-red-400 text-sm">{fieldErrors.districtId}</p>
                    )}
                  </div>
                )}

                {/* Outpost Number dropdown - shown for Outpost Coordinator (role 2.5) */}
                {editForm.role === 2.5 && (
                  <div className="space-y-2">
                    <Label className="text-stone-300">Outpost Number <span className="text-red-400">*</span></Label>
                    <Select
                      value={editForm.outpostNumber || ""}
                      onValueChange={(v) => setEditForm({ ...editForm, outpostNumber: v })}
                    >
                      <SelectTrigger 
                        className={`bg-stone-800 border-stone-700 text-stone-100 ${fieldErrors.outpostNumber ? 'border-red-500' : ''}`} 
                        data-testid="select-edit-outpost"
                      >
                        <SelectValue placeholder="Select an outpost" />
                      </SelectTrigger>
                      <SelectContent className="bg-stone-800 border-stone-700">
                        {outposts.map((outpost) => (
                          <SelectItem key={outpost.id} value={outpost.outpostNumber} className="text-stone-100">
                            {outpost.outpostNumber}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {fieldErrors.outpostNumber && (
                      <p className="text-red-400 text-sm">{fieldErrors.outpostNumber}</p>
                    )}
                  </div>
                )}

                <div className="space-y-2">
                  <Label className="text-stone-300">Status</Label>
                  <Select
                    value={editForm.status}
                    onValueChange={(v) => setEditForm({ ...editForm, status: v })}
                  >
                    <SelectTrigger className="bg-stone-800 border-stone-700 text-stone-100" data-testid="select-edit-status">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-stone-800 border-stone-700">
                      <SelectItem value="active" className="text-stone-100">Active</SelectItem>
                      <SelectItem value="inactive" className="text-stone-100">Inactive</SelectItem>
                      <SelectItem value="suspended" className="text-stone-100">Suspended</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            )}
            <DialogFooter>
              <Button
                variant="ghost"
                onClick={() => setEditingAccount(null)}
                className="text-stone-400"
              >
                Cancel
              </Button>
              <Button
                onClick={handleSaveEdit}
                disabled={updateMutation.isPending}
                className="bg-amber-700 hover:bg-amber-600 text-white"
                data-testid="button-save-edit"
              >
                {updateMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Saving...
                  </>
                ) : (
                  "Save Changes"
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog open={!!deletingAccount} onOpenChange={(open) => !open && setDeletingAccount(null)}>
          <DialogContent className="bg-stone-900 border-red-900/30 text-stone-100">
            <DialogHeader>
              <DialogTitle className="text-red-400 font-cinzel">Delete Account</DialogTitle>
            </DialogHeader>
            {deletingAccount && (
              <div className="py-4">
                <p className="text-stone-300">
                  Are you sure you want to permanently delete the account for <strong>{deletingAccount.name}</strong> ({deletingAccount.email})?
                </p>
                <p className="text-red-400 text-sm mt-2">This action cannot be undone.</p>
              </div>
            )}
            <DialogFooter>
              <Button
                variant="ghost"
                onClick={() => setDeletingAccount(null)}
                className="text-stone-400"
              >
                Cancel
              </Button>
              <Button
                onClick={() => deletingAccount && deleteMutation.mutate(deletingAccount.id)}
                disabled={deleteMutation.isPending}
                className="bg-red-700 hover:bg-red-600 text-white"
                data-testid="button-confirm-delete"
              >
                {deleteMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Deleting...
                  </>
                ) : (
                  "Delete Account"
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog open={!!passwordResetAccount} onOpenChange={(open) => { if (!open) { setPasswordResetAccount(null); setNewPassword(""); } }}>
          <DialogContent className="bg-stone-900 border-blue-900/30 text-stone-100">
            <DialogHeader>
              <DialogTitle className="text-blue-400 font-cinzel">Reset Password</DialogTitle>
            </DialogHeader>
            {passwordResetAccount && (
              <div className="space-y-4 py-4">
                <p className="text-stone-300">
                  Set a new password for <strong>{passwordResetAccount.name}</strong> ({passwordResetAccount.email})
                </p>
                <div className="space-y-2">
                  <Label className="text-stone-300">New Password</Label>
                  <Input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="bg-stone-800 border-stone-700 text-stone-100"
                    data-testid="input-new-password"
                  />
                </div>
              </div>
            )}
            <DialogFooter>
              <Button
                variant="ghost"
                onClick={() => { setPasswordResetAccount(null); setNewPassword(""); }}
                className="text-stone-400"
              >
                Cancel
              </Button>
              <Button
                onClick={() => passwordResetAccount && resetPasswordMutation.mutate({ userId: passwordResetAccount.id, newPassword })}
                disabled={resetPasswordMutation.isPending || newPassword.length < 6}
                className="bg-blue-700 hover:bg-blue-600 text-white"
                data-testid="button-reset-password"
              >
                {resetPasswordMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Resetting...
                  </>
                ) : (
                  "Reset Password"
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog open={!!viewingAccount} onOpenChange={(open) => !open && setViewingAccount(null)}>
          <DialogContent className="bg-stone-900 border-amber-900/30 text-stone-100 max-w-lg">
            <DialogHeader>
              <DialogTitle className="text-amber-100 font-cinzel flex items-center gap-2">
                <Eye className="w-5 h-5" />
                Account Profile
              </DialogTitle>
            </DialogHeader>
            {viewingAccount && (
              <div className="space-y-4 py-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-xl font-semibold text-amber-100">{viewingAccount.name}</h3>
                  {viewingAccount.fcfRank && (
                    <Badge className="bg-amber-700 text-white">
                      <Award className="w-3 h-3 mr-1" />
                      {viewingAccount.fcfRank}
                    </Badge>
                  )}
                </div>
                
                <div className="grid gap-3 text-sm">
                  <div className="flex items-center gap-2 text-stone-300">
                    <Mail className="w-4 h-4 text-amber-500" />
                    <span className="text-stone-500">Email:</span>
                    <span>{viewingAccount.email}</span>
                  </div>
                  
                  <div className="flex items-center gap-2 text-stone-300">
                    <Shield className="w-4 h-4 text-amber-500" />
                    <span className="text-stone-500">Role:</span>
                    <Badge className={`${ROLE_COLORS[viewingAccount.role] || "bg-gray-500"} text-white text-xs`}>
                      {ROLE_NAMES[viewingAccount.role] || `Level ${viewingAccount.role}`}
                    </Badge>
                  </div>
                  
                  <div className="flex items-center gap-2 text-stone-300">
                    <MapPin className="w-4 h-4 text-amber-500" />
                    <span className="text-stone-500">Territory:</span>
                    <span>{viewingAccount.territoryName || "-"}</span>
                  </div>
                  
                  <div className="flex items-center gap-2 text-stone-300">
                    <Users className="w-4 h-4 text-amber-500" />
                    <span className="text-stone-500">Chapter:</span>
                    <span>{viewingAccount.districtName || "-"}</span>
                  </div>
                  
                  {viewingAccount.outpostNumber && (
                    <div className="flex items-center gap-2 text-stone-300">
                      <Shield className="w-4 h-4 text-amber-500" />
                      <span className="text-stone-500">Outpost:</span>
                      <span>{viewingAccount.outpostNumber}</span>
                    </div>
                  )}
                  
                  <div className="flex items-center gap-2 text-stone-300">
                    <Calendar className="w-4 h-4 text-amber-500" />
                    <span className="text-stone-500">Member Since:</span>
                    <span>{new Date(viewingAccount.createdAt).toLocaleDateString()}</span>
                  </div>
                  
                  <div className="flex items-center gap-2 text-stone-300">
                    <Calendar className="w-4 h-4 text-amber-500" />
                    <span className="text-stone-500">Last Login:</span>
                    <span>{viewingAccount.lastLoginAt ? new Date(viewingAccount.lastLoginAt).toLocaleDateString() : "Never"}</span>
                  </div>
                  
                  <div className="flex items-center gap-2 text-stone-300">
                    <Shield className="w-4 h-4 text-amber-500" />
                    <span className="text-stone-500">Status:</span>
                    <Badge variant={viewingAccount.status === "active" ? "default" : "secondary"} className="text-xs">
                      {viewingAccount.status}
                    </Badge>
                  </div>
                </div>
              </div>
            )}
            <DialogFooter>
              <Button
                variant="ghost"
                onClick={() => setViewingAccount(null)}
                className="text-stone-400"
              >
                Close
              </Button>
              {viewingAccount && canEditAccount(viewingAccount) && (
                <Button
                  onClick={() => { openEditDialog(viewingAccount); setViewingAccount(null); }}
                  className="bg-amber-700 hover:bg-amber-600 text-white"
                >
                  <Edit className="w-4 h-4 mr-2" />
                  Edit Account
                </Button>
              )}
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </AppLayout>
    </ProtectedPage>
  );
}
