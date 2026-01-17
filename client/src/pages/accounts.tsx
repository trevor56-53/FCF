import { useQuery } from "@tanstack/react-query";
import Layout from "@/components/layout";
import ProtectedPage from "@/components/ProtectedPage";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Users, Shield, Calendar, Mail } from "lucide-react";

interface UserAccount {
  id: string;
  name: string;
  email: string;
  role: number;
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

export default function AccountsPage() {
  const { data: accounts = [], isLoading } = useQuery<UserAccount[]>({
    queryKey: ["admin", "accounts"],
    queryFn: async () => {
      const res = await fetch("/api/admin/accounts");
      if (!res.ok) throw new Error("Failed to fetch accounts");
      return res.json();
    },
  });

  return (
    <ProtectedPage requiredRole={5}>
      <Layout>
        <div className="container mx-auto px-6 py-12">
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-2">
              <Users className="w-8 h-8 text-amber-500" />
              <h1 className="text-3xl font-cinzel font-bold text-amber-100">All Accounts</h1>
            </div>
            <p className="text-stone-400">View and manage all registered accounts</p>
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
      </Layout>
    </ProtectedPage>
  );
}
