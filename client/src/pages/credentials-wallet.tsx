import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import AppLayout from "@/components/AppLayout";
import ProtectedPage from "@/components/ProtectedPage";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { Plus, FileText, Award, IdCard, Trash2, Edit, Download, Calendar, X } from "lucide-react";
import type { Credential } from "@shared/schema";

const CREDENTIAL_TYPES = [
  { value: "certificate", label: "Certificate", icon: Award },
  { value: "license", label: "License", icon: IdCard },
  { value: "training", label: "Training Record", icon: FileText },
  { value: "membership", label: "Membership Card", icon: IdCard },
  { value: "award", label: "Award", icon: Award },
  { value: "other", label: "Other Document", icon: FileText },
];

function getTypeIcon(type: string) {
  const found = CREDENTIAL_TYPES.find(t => t.value === type);
  return found?.icon || FileText;
}

function getTypeLabel(type: string) {
  const found = CREDENTIAL_TYPES.find(t => t.value === type);
  return found?.label || type;
}

function AddCredentialDialog({ onSuccess }: { onSuccess: () => void }) {
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [form, setForm] = useState({
    name: "",
    type: "certificate",
    issueDate: "",
    expirationDate: "",
    notes: "",
  });
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) {
      toast({ title: "Please select a file", variant: "destructive" });
      return;
    }

    setUploading(true);
    try {
      const urlRes = await fetch("/api/uploads/request-url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: selectedFile.name,
          size: selectedFile.size,
          contentType: selectedFile.type || "application/octet-stream",
        }),
      });

      if (!urlRes.ok) throw new Error("Failed to get upload URL");
      const { uploadURL, objectPath } = await urlRes.json();

      const uploadRes = await fetch(uploadURL, {
        method: "PUT",
        body: selectedFile,
        headers: { "Content-Type": selectedFile.type || "application/octet-stream" },
      });

      if (!uploadRes.ok) throw new Error("Failed to upload file");

      const credRes = await fetch("/api/credentials", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          fileUrl: objectPath,
          fileSize: selectedFile.size,
          mimeType: selectedFile.type,
        }),
      });

      if (!credRes.ok) throw new Error("Failed to save credential");

      toast({ title: "Credential added successfully" });
      setOpen(false);
      setForm({ name: "", type: "certificate", issueDate: "", expirationDate: "", notes: "" });
      setSelectedFile(null);
      onSuccess();
    } catch (error) {
      console.error(error);
      toast({ title: "Failed to add credential", variant: "destructive" });
    } finally {
      setUploading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button data-testid="button-add-credential">
          <Plus className="w-4 h-4 mr-2" />
          Add Credential
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Add New Credential</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="name">Document Name *</Label>
            <Input
              id="name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g., First Aid Certification"
              required
              data-testid="input-credential-name"
            />
          </div>

          <div>
            <Label htmlFor="type">Type *</Label>
            <Select value={form.type} onValueChange={(v) => setForm({ ...form, type: v })}>
              <SelectTrigger data-testid="select-credential-type">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {CREDENTIAL_TYPES.map((t) => (
                  <SelectItem key={t.value} value={t.value}>
                    {t.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="file">File *</Label>
            <Input
              id="file"
              type="file"
              accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
              onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
              required
              data-testid="input-credential-file"
            />
            <p className="text-xs text-muted-foreground mt-1">
              PDF, images, or documents up to 10MB
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="issueDate">Issue Date</Label>
              <Input
                id="issueDate"
                type="date"
                value={form.issueDate}
                onChange={(e) => setForm({ ...form, issueDate: e.target.value })}
                data-testid="input-issue-date"
              />
            </div>
            <div>
              <Label htmlFor="expirationDate">Expiration Date</Label>
              <Input
                id="expirationDate"
                type="date"
                value={form.expirationDate}
                onChange={(e) => setForm({ ...form, expirationDate: e.target.value })}
                data-testid="input-expiration-date"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="notes">Notes</Label>
            <Textarea
              id="notes"
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Optional notes about this credential..."
              rows={2}
              data-testid="input-credential-notes"
            />
          </div>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={uploading} data-testid="button-save-credential">
              {uploading ? "Uploading..." : "Save Credential"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function CredentialCard({ credential, onDelete }: { credential: Credential; onDelete: () => void }) {
  const { toast } = useToast();
  const [deleting, setDeleting] = useState(false);
  const Icon = getTypeIcon(credential.type);

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this credential?")) return;
    
    setDeleting(true);
    try {
      const res = await fetch(`/api/credentials/${credential.id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete");
      toast({ title: "Credential deleted" });
      onDelete();
    } catch (error) {
      toast({ title: "Failed to delete credential", variant: "destructive" });
    } finally {
      setDeleting(false);
    }
  };

  const isExpired = credential.expirationDate && new Date(credential.expirationDate) < new Date();
  const isExpiringSoon = credential.expirationDate && !isExpired && 
    new Date(credential.expirationDate) < new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

  return (
    <Card className={`relative ${isExpired ? 'border-red-300 bg-red-50' : isExpiringSoon ? 'border-yellow-300 bg-yellow-50' : ''}`} data-testid={`card-credential-${credential.id}`}>
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2">
            <Icon className="w-5 h-5 text-amber-700" />
            <CardTitle className="text-lg">{credential.name}</CardTitle>
          </div>
          <div className="flex gap-1">
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              asChild
            >
              <a href={credential.fileUrl} target="_blank" rel="noopener noreferrer" data-testid={`button-download-${credential.id}`}>
                <Download className="w-4 h-4" />
              </a>
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-red-600 hover:text-red-700"
              onClick={handleDelete}
              disabled={deleting}
              data-testid={`button-delete-${credential.id}`}
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        </div>
        <CardDescription>{getTypeLabel(credential.type)}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="text-sm space-y-1">
          {credential.issueDate && (
            <div className="flex items-center gap-2 text-muted-foreground">
              <Calendar className="w-3 h-3" />
              <span>Issued: {new Date(credential.issueDate).toLocaleDateString()}</span>
            </div>
          )}
          {credential.expirationDate && (
            <div className={`flex items-center gap-2 ${isExpired ? 'text-red-600 font-medium' : isExpiringSoon ? 'text-yellow-700 font-medium' : 'text-muted-foreground'}`}>
              <Calendar className="w-3 h-3" />
              <span>
                {isExpired ? 'Expired: ' : 'Expires: '}
                {new Date(credential.expirationDate).toLocaleDateString()}
              </span>
            </div>
          )}
          {credential.notes && (
            <p className="text-muted-foreground mt-2">{credential.notes}</p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

function CredentialsContent() {
  const queryClient = useQueryClient();
  const { data: credentials = [], isLoading } = useQuery<Credential[]>({
    queryKey: ["/api/credentials"],
    queryFn: async () => {
      const res = await fetch("/api/credentials");
      if (!res.ok) throw new Error("Failed to fetch credentials");
      return res.json();
    },
  });

  const handleRefresh = () => {
    queryClient.invalidateQueries({ queryKey: ["/api/credentials"] });
  };

  const groupedCredentials = CREDENTIAL_TYPES.reduce((acc, type) => {
    const items = credentials.filter(c => c.type === type.value);
    if (items.length > 0) {
      acc[type.value] = items;
    }
    return acc;
  }, {} as Record<string, Credential[]>);

  return (
    <AppLayout>
      <div className="min-h-screen bg-gradient-to-b from-amber-50 to-white">
        <div className="container mx-auto px-4 py-8">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
            <div>
              <h1 className="text-3xl font-bold text-amber-900">Credentials Wallet</h1>
              <p className="text-muted-foreground mt-1">
                Store and manage your certificates, licenses, and training records
              </p>
            </div>
            <AddCredentialDialog onSuccess={handleRefresh} />
          </div>

          {isLoading ? (
            <div className="text-center py-12">
              <div className="animate-spin w-8 h-8 border-4 border-amber-600 border-t-transparent rounded-full mx-auto" />
              <p className="mt-4 text-muted-foreground">Loading credentials...</p>
            </div>
          ) : credentials.length === 0 ? (
            <Card className="text-center py-12">
              <CardContent>
                <FileText className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-xl font-semibold mb-2">No Credentials Yet</h3>
                <p className="text-muted-foreground mb-4">
                  Start building your credentials wallet by adding your first document.
                </p>
                <AddCredentialDialog onSuccess={handleRefresh} />
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-8">
              {Object.entries(groupedCredentials).map(([type, items]) => (
                <div key={type}>
                  <h2 className="text-xl font-semibold text-amber-800 mb-4 flex items-center gap-2">
                    {(() => {
                      const TypeIcon = getTypeIcon(type);
                      return <TypeIcon className="w-5 h-5" />;
                    })()}
                    {getTypeLabel(type)}s
                    <span className="text-sm font-normal text-muted-foreground">
                      ({items.length})
                    </span>
                  </h2>
                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {items.map((credential) => (
                      <CredentialCard
                        key={credential.id}
                        credential={credential}
                        onDelete={handleRefresh}
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}

export default function CredentialsWallet() {
  return (
    <ProtectedPage requiredRole={2}>
      <CredentialsContent />
    </ProtectedPage>
  );
}
