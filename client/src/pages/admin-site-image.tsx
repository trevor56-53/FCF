import { useState, useRef, useCallback } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import AppLayout from "@/components/AppLayout";
import ProtectedPage from "@/components/ProtectedPage";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Upload, CheckCircle, ImageIcon, X } from "lucide-react";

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
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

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

  const processFile = useCallback((file: File) => {
    const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      toast({
        title: "Invalid File Type",
        description: "Please upload a JPEG, PNG, or WebP image.",
        variant: "destructive",
      });
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: "File Too Large",
        description: "Please upload an image smaller than 5MB.",
        variant: "destructive",
      });
      return;
    }
    setSelectedFile(file);
    const reader = new FileReader();
    reader.onload = () => {
      setPreview(reader.result as string);
    };
    reader.readAsDataURL(file);
  }, [toast]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    
    const file = e.dataTransfer.files?.[0];
    if (file) {
      processFile(file);
    }
  }, [processFile]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const handleUpload = () => {
    if (selectedFile) {
      uploadMutation.mutate(selectedFile);
    }
  };

  const clearSelection = () => {
    setSelectedFile(null);
    setPreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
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
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleFileChange}
                  className="hidden"
                  data-testid="input-site-image"
                />
                
                {!preview ? (
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    className={`
                      border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-all
                      ${isDragging 
                        ? 'border-amber-500 bg-amber-500/10' 
                        : 'border-gray-600 hover:border-amber-600 hover:bg-amber-900/10'
                      }
                    `}
                    data-testid="dropzone-site-image"
                  >
                    <Upload className={`w-12 h-12 mx-auto mb-4 ${isDragging ? 'text-amber-500' : 'text-gray-500'}`} />
                    <p className="text-white font-medium mb-2">
                      {isDragging ? 'Drop your image here' : 'Drag & drop your image here'}
                    </p>
                    <p className="text-gray-400 text-sm mb-4">or click to browse</p>
                    <p className="text-gray-500 text-xs">JPEG, PNG, or WebP (max 5MB)</p>
                  </div>
                ) : (
                  <div className="relative">
                    <div className="rounded-lg overflow-hidden border border-gray-700">
                      <img src={preview} alt="Preview" className="w-full h-48 object-cover" />
                    </div>
                    <button
                      onClick={clearSelection}
                      className="absolute top-2 right-2 p-1.5 bg-black/70 hover:bg-black rounded-full text-white"
                      data-testid="button-clear-image"
                    >
                      <X className="w-4 h-4" />
                    </button>
                    <p className="text-gray-400 text-sm mt-2 text-center">{selectedFile?.name}</p>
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
