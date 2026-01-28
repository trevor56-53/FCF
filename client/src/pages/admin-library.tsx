import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import AppLayout from "@/components/AppLayout";
import ProtectedPage from "@/components/ProtectedPage";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Upload, CheckCircle, XCircle, AlertCircle, FileText, RefreshCw, ExternalLink } from "lucide-react";

type LibraryDocument = {
  id: number;
  docKey: string;
  title: string;
  category: string;
  filename: string;
  sourceUrl: string | null;
  localPath: string | null;
  accessLevel: string;
  isLocal: boolean;
  isBroken: boolean;
  lastError: string | null;
  fileSize: number | null;
  syncedAt: string | null;
};

export default function AdminLibrary() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [uploadForm, setUploadForm] = useState({
    docKey: "",
    title: "",
    category: "misc",
    accessLevel: "public",
    sourceUrl: ""
  });
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const { data: documents, isLoading } = useQuery<LibraryDocument[]>({
    queryKey: ["/api/admin/library"],
    queryFn: async () => {
      const res = await fetch("/api/admin/library", { credentials: "include" });
      if (!res.ok) return [];
      return res.json();
    }
  });

  const seedMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/admin/library/seed", {
        method: "POST",
        credentials: "include"
      });
      if (!res.ok) throw new Error("Seed failed");
      return res.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/library"] });
      toast({ title: "Database Seeded", description: `${data.seeded} documents added to tracking` });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to seed database", variant: "destructive" });
    }
  });

  const uploadMutation = useMutation({
    mutationFn: async (formData: FormData) => {
      const res = await fetch("/api/admin/library/upload", {
        method: "POST",
        body: formData,
        credentials: "include"
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || "Upload failed");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/library"] });
      setSelectedFile(null);
      setUploadForm({ docKey: "", title: "", category: "misc", accessLevel: "public", sourceUrl: "" });
      toast({ title: "Upload Complete", description: "Document has been uploaded and is now available locally" });
    },
    onError: (error: Error) => {
      toast({ title: "Upload Failed", description: error.message, variant: "destructive" });
    }
  });

  const handleUpload = () => {
    if (!selectedFile || !uploadForm.docKey || !uploadForm.title) {
      toast({ title: "Error", description: "Please fill in all required fields", variant: "destructive" });
      return;
    }

    const formData = new FormData();
    formData.append("file", selectedFile);
    formData.append("docKey", uploadForm.docKey);
    formData.append("title", uploadForm.title);
    formData.append("category", uploadForm.category);
    formData.append("accessLevel", uploadForm.accessLevel);
    formData.append("sourceUrl", uploadForm.sourceUrl);
    
    uploadMutation.mutate(formData);
  };

  const brokenDocs = documents?.filter(d => d.isBroken) || [];
  const localDocs = documents?.filter(d => d.isLocal) || [];
  const externalDocs = documents?.filter(d => !d.isLocal && !d.isBroken) || [];

  return (
    <ProtectedPage requiredRole={5}>
      <AppLayout>
        <div className="container mx-auto px-6 py-12">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-display font-bold text-white">Library Health</h1>
              <p className="text-gray-400 mt-1">Manage FCF document library and sync status</p>
            </div>
            <Button
              onClick={() => seedMutation.mutate()}
              disabled={seedMutation.isPending}
              variant="outline"
              className="border-amber-700 text-amber-400 hover:bg-amber-900/20"
              data-testid="button-seed-database"
            >
              <RefreshCw className={`w-4 h-4 mr-2 ${seedMutation.isPending ? "animate-spin" : ""}`} />
              Initialize/Refresh Database
            </Button>
          </div>

          <div className="grid md:grid-cols-3 gap-6 mb-8">
            <Card className="bg-green-900/20 border-green-700/30">
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <CheckCircle className="w-8 h-8 text-green-500" />
                  <div>
                    <div className="text-2xl font-bold text-green-400">{localDocs.length}</div>
                    <div className="text-sm text-green-300/70">Local Files</div>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card className="bg-yellow-900/20 border-yellow-700/30">
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <ExternalLink className="w-8 h-8 text-yellow-500" />
                  <div>
                    <div className="text-2xl font-bold text-yellow-400">{externalDocs.length}</div>
                    <div className="text-sm text-yellow-300/70">External Only</div>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card className="bg-red-900/20 border-red-700/30">
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <XCircle className="w-8 h-8 text-red-500" />
                  <div>
                    <div className="text-2xl font-bold text-red-400">{brokenDocs.length}</div>
                    <div className="text-sm text-red-300/70">Needs Upload</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            <Card className="bg-[#1a1410] border-amber-900/30">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <Upload className="w-5 h-5" />
                  Upload Document
                </CardTitle>
                <CardDescription>
                  Manually upload a PDF to make it available locally. Download the PDF from nationalfcf.com using your browser, then upload it here.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-gray-300">Document Key</Label>
                    <Input
                      placeholder="e.g., d17"
                      value={uploadForm.docKey}
                      onChange={(e) => setUploadForm({ ...uploadForm, docKey: e.target.value })}
                      className="mt-1 bg-black/30 border-gray-700 text-white"
                      data-testid="input-doc-key"
                    />
                  </div>
                  <div>
                    <Label className="text-gray-300">Category</Label>
                    <Select value={uploadForm.category} onValueChange={(v) => setUploadForm({ ...uploadForm, category: v })}>
                      <SelectTrigger className="mt-1 bg-black/30 border-gray-700 text-white">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="applications">Applications</SelectItem>
                        <SelectItem value="junior-field-advisor">Junior Field Advisor</SelectItem>
                        <SelectItem value="outfit-judging">Outfit Judging</SelectItem>
                        <SelectItem value="misc">Miscellaneous</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div>
                  <Label className="text-gray-300">Title</Label>
                  <Input
                    placeholder="Document title"
                    value={uploadForm.title}
                    onChange={(e) => setUploadForm({ ...uploadForm, title: e.target.value })}
                    className="mt-1 bg-black/30 border-gray-700 text-white"
                    data-testid="input-doc-title"
                  />
                </div>
                <div>
                  <Label className="text-gray-300">Access Level</Label>
                  <Select value={uploadForm.accessLevel} onValueChange={(v) => setUploadForm({ ...uploadForm, accessLevel: v })}>
                    <SelectTrigger className="mt-1 bg-black/30 border-gray-700 text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="public">Public</SelectItem>
                      <SelectItem value="member">Members Only</SelectItem>
                      <SelectItem value="restricted_high">Leadership Only</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-gray-300">Source URL (optional)</Label>
                  <Input
                    placeholder="https://nationalfcf.com/..."
                    value={uploadForm.sourceUrl}
                    onChange={(e) => setUploadForm({ ...uploadForm, sourceUrl: e.target.value })}
                    className="mt-1 bg-black/30 border-gray-700 text-white"
                    data-testid="input-source-url"
                  />
                </div>
                <div>
                  <Label className="text-gray-300">PDF File</Label>
                  <Input
                    type="file"
                    accept="application/pdf"
                    onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                    className="mt-1 bg-black/30 border-gray-700 text-white"
                    data-testid="input-pdf-file"
                  />
                </div>
                <Button
                  onClick={handleUpload}
                  disabled={!selectedFile || uploadMutation.isPending}
                  className="w-full bg-amber-700 hover:bg-amber-600"
                  data-testid="button-upload-doc"
                >
                  {uploadMutation.isPending ? "Uploading..." : "Upload PDF"}
                </Button>
              </CardContent>
            </Card>

            <Card className="bg-[#1a1410] border-amber-900/30">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <AlertCircle className="w-5 h-5 text-red-500" />
                  Documents Needing Upload
                </CardTitle>
                <CardDescription>
                  These documents need to be downloaded from their source and uploaded manually.
                </CardDescription>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <div className="text-gray-500">Loading...</div>
                ) : brokenDocs.length === 0 ? (
                  <div className="text-green-400 flex items-center gap-2">
                    <CheckCircle className="w-4 h-4" />
                    All documents are available locally!
                  </div>
                ) : (
                  <div className="space-y-3 max-h-96 overflow-y-auto">
                    {brokenDocs.map((doc) => (
                      <div key={doc.id} className="p-3 bg-black/20 rounded-lg border border-red-900/30">
                        <div className="flex items-start gap-3">
                          <FileText className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                          <div className="flex-grow min-w-0">
                            <div className="text-white font-medium text-sm truncate">{doc.title}</div>
                            <div className="text-gray-500 text-xs">Key: {doc.docKey} | {doc.category}</div>
                            {doc.lastError && (
                              <div className="text-red-400 text-xs mt-1">{doc.lastError}</div>
                            )}
                            {doc.sourceUrl && (
                              <a
                                href={doc.sourceUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-blue-400 text-xs hover:underline mt-1 inline-flex items-center gap-1"
                              >
                                <ExternalLink className="w-3 h-3" />
                                Download from source
                              </a>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {localDocs.length > 0 && (
            <Card className="bg-[#1a1410] border-amber-900/30 mt-8">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <CheckCircle className="w-5 h-5 text-green-500" />
                  Available Local Documents
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {localDocs.map((doc) => (
                    <div key={doc.id} className="p-3 bg-green-900/10 rounded-lg border border-green-900/30">
                      <div className="flex items-start gap-2">
                        <FileText className="w-4 h-4 text-green-400 flex-shrink-0 mt-0.5" />
                        <div className="min-w-0">
                          <div className="text-white text-sm font-medium truncate">{doc.title}</div>
                          <div className="text-gray-500 text-xs">
                            {doc.fileSize ? `${Math.round(doc.fileSize / 1024)}KB` : "Unknown size"} | {doc.accessLevel}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </AppLayout>
    </ProtectedPage>
  );
}
