import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import AppLayout from "@/components/AppLayout";
import ProtectedPage from "@/components/ProtectedPage";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Upload, CheckCircle, ImageIcon } from "lucide-react";

type SiteSettings = {
  id: number;
  email: string;
  phone: string;
  address: string;
  motto: string;
  mottoTranslation: string;
  siteHeroImagePath: string | null;
  siteHeroImageVersion: number | null;
};

export default function AdminSiteImage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  const { data: settings, isLoading } = useQuery<SiteSettings>({
    queryKey: ["/api/settings"],
  });

  const uploadMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append("image", file);
      
      const res = await fetch("/api/admin/site-image", {
        method: "POST",
        body: formData,
        credentials: "include",
      });
      
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || "Upload failed");
      }
      
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/settings"] });
      setSelectedFile(null);
      setPreview(null);
      toast({
        title: "Image Updated",
        description: "The site hero image has been updated successfully. It is now live on the public website.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Upload Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      const reader = new FileReader();
      reader.onload = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUpload = () => {
    if (selectedFile) {
      uploadMutation.mutate(selectedFile);
    }
  };

  const currentImageUrl = settings?.siteHeroImagePath
    ? `${settings.siteHeroImagePath}?v=${settings.siteHeroImageVersion || 0}`
    : null;

  return (
    <ProtectedPage requiredRole={5}>
      <AppLayout>
        <div className="container mx-auto px-6 py-12">
          <h1 className="text-3xl font-display font-bold text-white mb-8">Site Image Management</h1>
          
          <div className="grid md:grid-cols-2 gap-8">
            <Card className="bg-[#1a1410] border-amber-900/30">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <Upload className="w-5 h-5" />
                  Upload New Hero Image
                </CardTitle>
                <CardDescription>
                  Upload a new image to replace the site hero image. Accepted formats: JPEG, PNG, WebP. Max size: 5MB.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="image" className="text-gray-300">Select Image</Label>
                  <Input
                    id="image"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleFileChange}
                    className="mt-2 bg-black/30 border-gray-700 text-white"
                    data-testid="input-site-image"
                  />
                </div>
                
                {preview && (
                  <div className="mt-4">
                    <Label className="text-gray-300">Preview</Label>
                    <div className="mt-2 rounded-lg overflow-hidden border border-gray-700">
                      <img src={preview} alt="Preview" className="w-full h-48 object-cover" />
                    </div>
                  </div>
                )}
                
                <Button
                  onClick={handleUpload}
                  disabled={!selectedFile || uploadMutation.isPending}
                  className="w-full bg-amber-700 hover:bg-amber-600"
                  data-testid="button-upload-image"
                >
                  {uploadMutation.isPending ? (
                    "Uploading..."
                  ) : (
                    <>
                      <Upload className="w-4 h-4 mr-2" />
                      Upload and Replace
                    </>
                  )}
                </Button>
                
                {uploadMutation.isSuccess && (
                  <div className="flex items-center gap-2 text-green-500 mt-2">
                    <CheckCircle className="w-4 h-4" />
                    <span>Image updated successfully!</span>
                  </div>
                )}
              </CardContent>
            </Card>
            
            <Card className="bg-[#1a1410] border-amber-900/30">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <ImageIcon className="w-5 h-5" />
                  Current Hero Image
                </CardTitle>
                <CardDescription>
                  This is the image currently displayed on the public website.
                </CardDescription>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <div className="h-48 bg-gray-800 rounded-lg animate-pulse" />
                ) : currentImageUrl ? (
                  <div className="rounded-lg overflow-hidden border border-gray-700">
                    <img
                      src={currentImageUrl}
                      alt="Current hero"
                      className="w-full h-48 object-cover"
                      data-testid="img-current-hero"
                    />
                    <div className="p-2 bg-black/50 text-xs text-gray-400">
                      Version: {settings?.siteHeroImageVersion || "Not set"}
                    </div>
                  </div>
                ) : (
                  <div className="h-48 bg-gray-800 rounded-lg flex items-center justify-center text-gray-500">
                    No image uploaded yet
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </AppLayout>
    </ProtectedPage>
  );
}
