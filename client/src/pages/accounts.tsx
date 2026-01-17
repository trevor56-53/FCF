import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Layout from "@/components/layout";
import ProtectedPage from "@/components/ProtectedPage";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Users, Shield, Calendar, Mail, Edit, Loader2 } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";

interface UserAccount {
  id: string;
  name: string;
  email: string;
  role: number;
  territoryId: number | null;
  districtId: number | null;
  territoryName: string | null;
  districtName: string | null;
  outpostNumber: string | null;
  status: string;
  createdAt: string;
  lastLoginAt: string | null;
}

const ROLE_NAMES: Record<number, string> = {
  1: "Guest",
  2: "Member",
  2.5: "Outpost Coordinator",
  3: "District Leader",
  4: "Territory Leader",
  5: "Super Admin"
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
  { value: 3, label: "District Leader" },
  { value: 4, label: "Territory Leader" },
  { value: 5, label: "Super Admin" }
];

export default function AccountsPage() {
  const { user: currentUser } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [editingAccount, setEditingAccount] = useState<UserAccount | null>(null);
  const [editForm, setEditForm] = useState({ name: "", role: 2, status: "active" });

  const { data: accounts = [], isLoading } = useQuery<UserAccount[]>({
    queryKey: ["admin", "accounts"],
    queryFn: async () => {
      const res = await fetch("/api/admin/accounts");
      if (!res.ok) throw new Error("Failed to fetch accounts");
      return res.json();
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (data: { id: string; name: string; role: number; status: string }) => {
      const res = await fetch(`/api/admin/accounts/${data.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: data.name, role: data.role, status: data.status }),
      });
      if (!res.ok) throw new Error("Failed to update account");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "accounts"] });
      setEditingAccount(null);
      toast({ title: "Account Updated", description: "The account has been updated successfully." });
    },
    onError: (error: Error) => {
      toast({ title: "Update Failed", description: error.message, variant: "destructive" });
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
    return currentUser.role - 0.5;
  };

  const openEditDialog = (account: UserAccount) => {
    setEditingAccount(account);
    setEditForm({ name: account.name, role: account.role, status: account.status });
  };

  const handleSaveEdit = () => {
    if (!editingAccount) return;
    updateMutation.mutate({
      id: editingAccount.id,
      name: editForm.name,
      role: editForm.role,
      status: editForm.status,
    });
  };

  return (
    <ProtectedPage requiredRole={2.5}>
      <Layout>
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
                              {account.name}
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
                    onValueChange={(v) => setEditForm({ ...editForm, role: parseFloat(v) })}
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
      </Layout>
    </ProtectedPage>
  );
}
