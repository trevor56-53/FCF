import { useState, useRef, useCallback, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import AppLayout from "@/components/AppLayout";
import ProtectedPage from "@/components/ProtectedPage";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { Camera, CreditCard, Award, Trash2, Eye, Calendar, Loader2, RotateCcw, Check, X, ChevronRight } from "lucide-react";
import type { Credential } from "@shared/schema";

type CaptureMode = 'card' | 'certificate';
type CaptureStep = 'choose' | 'front' | 'back' | 'analyzing' | 'confirm';

interface ExtractedData {
  name?: string;
  memberName?: string;
  recipientName?: string;
  memberId?: string;
  organization?: string;
  issueDate?: string;
  expirationDate?: string;
  level?: string;
  achievement?: string;
  additionalInfo?: string;
  rawText?: string;
}

function CameraCapture({ 
  onCapture, 
  onCancel,
  label 
}: { 
  onCapture: (imageData: string) => void; 
  onCancel: () => void;
  label: string;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isReady, setIsReady] = useState(false);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
  }, []);

  const capturePhoto = useCallback(() => {
    if (!videoRef.current || !canvasRef.current) return;
    
    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    ctx.drawImage(video, 0, 0);
    const imageData = canvas.toDataURL('image/jpeg', 0.9);
    
    stopCamera();
    onCapture(imageData);
  }, [stopCamera, onCapture]);

  useEffect(() => {
    const startCamera = async () => {
      try {
        const mediaStream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment', width: { ideal: 1920 }, height: { ideal: 1080 } }
        });
        streamRef.current = mediaStream;
        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
          videoRef.current.onloadedmetadata = () => setIsReady(true);
        }
      } catch (err) {
        setError("Unable to access camera. Please ensure camera permissions are granted.");
      }
    };

    startCamera();
    
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
        streamRef.current = null;
      }
    };
  }, []);

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-80 bg-gray-900 rounded-lg text-white p-4">
        <Camera className="w-12 h-12 mb-4 opacity-50" />
        <p className="text-center mb-4">{error}</p>
        <Button variant="secondary" onClick={onCancel}>Go Back</Button>
      </div>
    );
  }

  return (
    <div className="relative">
      <div className="relative bg-black rounded-lg overflow-hidden">
        <video 
          ref={videoRef} 
          autoPlay 
          playsInline 
          muted
          className="w-full h-auto"
          data-testid="camera-video"
        />
        <canvas ref={canvasRef} className="hidden" />
        
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-4 left-0 right-0 text-center">
            <span className="bg-black/60 text-white px-4 py-2 rounded-full text-sm font-medium">
              {label}
            </span>
          </div>
          
          <div className="absolute inset-8 border-2 border-white/40 rounded-xl">
            <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-white rounded-tl-lg" />
            <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-white rounded-tr-lg" />
            <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-white rounded-bl-lg" />
            <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-white rounded-br-lg" />
          </div>
        </div>
      </div>
      
      <div className="flex justify-center gap-4 mt-4">
        <Button 
          variant="outline" 
          onClick={() => { stopCamera(); onCancel(); }}
          data-testid="button-cancel-capture"
        >
          <X className="w-4 h-4 mr-2" />
          Cancel
        </Button>
        <Button 
          onClick={capturePhoto} 
          disabled={!isReady}
          className="bg-amber-600 hover:bg-amber-700"
          data-testid="button-take-photo"
        >
          <Camera className="w-4 h-4 mr-2" />
          Take Photo
        </Button>
      </div>
    </div>
  );
}

function PhotoPreview({ 
  imageData, 
  label,
  onRetake,
  onConfirm 
}: { 
  imageData: string; 
  label: string;
  onRetake: () => void;
  onConfirm: () => void;
}) {
  return (
    <div>
      <div className="relative rounded-lg overflow-hidden">
        <img src={imageData} alt={label} className="w-full h-auto" />
        <div className="absolute top-4 left-0 right-0 text-center">
          <span className="bg-black/60 text-white px-4 py-2 rounded-full text-sm font-medium">
            {label}
          </span>
        </div>
      </div>
      <div className="flex justify-center gap-4 mt-4">
        <Button variant="outline" onClick={onRetake} data-testid="button-retake">
          <RotateCcw className="w-4 h-4 mr-2" />
          Retake
        </Button>
        <Button onClick={onConfirm} className="bg-amber-600 hover:bg-amber-700" data-testid="button-confirm-photo">
          <Check className="w-4 h-4 mr-2" />
          Looks Good
        </Button>
      </div>
    </div>
  );
}

function AddCredentialFlow({ open, onOpenChange, onSuccess }: { 
  open: boolean; 
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}) {
  const { toast } = useToast();
  const [step, setStep] = useState<CaptureStep>('choose');
  const [mode, setMode] = useState<CaptureMode>('card');
  const [frontImage, setFrontImage] = useState<string | null>(null);
  const [backImage, setBackImage] = useState<string | null>(null);
  const [previewingFront, setPreviewingFront] = useState(false);
  const [previewingBack, setPreviewingBack] = useState(false);
  const [extractedData, setExtractedData] = useState<ExtractedData | null>(null);
  const [suggestedName, setSuggestedName] = useState<string>("");
  const [saving, setSaving] = useState(false);

  const reset = () => {
    setStep('choose');
    setMode('card');
    setFrontImage(null);
    setBackImage(null);
    setPreviewingFront(false);
    setPreviewingBack(false);
    setExtractedData(null);
    setSuggestedName("");
  };

  const handleDialogChange = (isOpen: boolean) => {
    if (!isOpen) {
      reset();
      onOpenChange(false);
    }
  };

  const startCapture = (captureMode: CaptureMode) => {
    setMode(captureMode);
    setStep('front');
  };

  const handleFrontCapture = (imageData: string) => {
    setFrontImage(imageData);
    setPreviewingFront(true);
  };

  const handleFrontConfirm = () => {
    setPreviewingFront(false);
    if (mode === 'card') {
      setStep('back');
    } else {
      analyzeImages();
    }
  };

  const handleBackCapture = (imageData: string) => {
    setBackImage(imageData);
    setPreviewingBack(true);
  };

  const handleBackConfirm = () => {
    setPreviewingBack(false);
    analyzeImages();
  };

  const analyzeImages = async () => {
    setStep('analyzing');
    
    try {
      const res = await fetch('/api/credentials/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          frontImage,
          backImage: mode === 'card' ? backImage : undefined,
          type: mode
        })
      });

      if (!res.ok) throw new Error('Failed to analyze image');
      
      const data = await res.json();
      setExtractedData(data.extractedData);
      setSuggestedName(data.suggestedName);
      setStep('confirm');
    } catch (error) {
      console.error('Analysis error:', error);
      toast({ 
        title: "Couldn't read the image", 
        description: "Please make sure the photo is clear and try again.",
        variant: "destructive" 
      });
      setStep('front');
      setFrontImage(null);
      setBackImage(null);
    }
  };

  const saveCredential = async () => {
    setSaving(true);
    
    try {
      const frontBlob = await fetch(frontImage!).then(r => r.blob());
      
      const urlRes = await fetch("/api/uploads/request-url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: `${suggestedName || 'credential'}-front.jpg`,
          size: frontBlob.size,
          contentType: "image/jpeg",
        }),
      });

      if (!urlRes.ok) throw new Error("Failed to get upload URL");
      const { uploadURL, objectPath } = await urlRes.json();

      const uploadRes = await fetch(uploadURL, {
        method: "PUT",
        body: frontBlob,
        headers: { "Content-Type": "image/jpeg" },
      });

      if (!uploadRes.ok) throw new Error("Failed to upload image");

      let backObjectPath = null;
      if (backImage) {
        const backBlob = await fetch(backImage).then(r => r.blob());
        const backUrlRes = await fetch("/api/uploads/request-url", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: `${suggestedName || 'credential'}-back.jpg`,
            size: backBlob.size,
            contentType: "image/jpeg",
          }),
        });
        if (backUrlRes.ok) {
          const { uploadURL: backUploadURL, objectPath: backPath } = await backUrlRes.json();
          await fetch(backUploadURL, {
            method: "PUT",
            body: backBlob,
            headers: { "Content-Type": "image/jpeg" },
          });
          backObjectPath = backPath;
        }
      }

      const credRes = await fetch("/api/credentials", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: suggestedName || 'Unknown Credential',
          type: mode,
          fileUrl: objectPath,
          frontPhotoUrl: objectPath,
          backPhotoUrl: backObjectPath,
          issueDate: extractedData?.issueDate || null,
          expirationDate: extractedData?.expirationDate || null,
          extractedData: extractedData,
          notes: extractedData?.additionalInfo || null,
        }),
      });

      if (!credRes.ok) throw new Error("Failed to save credential");

      toast({ title: "Credential saved!" });
      reset();
      onOpenChange(false);
      onSuccess();
    } catch (error) {
      console.error(error);
      toast({ title: "Failed to save", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleDialogChange}>
      <DialogContent className="max-w-lg sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>
            {step === 'choose' && 'Add Credential'}
            {step === 'front' && (mode === 'card' ? 'Capture Front of Card' : 'Capture Certificate')}
            {step === 'back' && 'Capture Back of Card'}
            {step === 'analyzing' && 'Reading Your Credential...'}
            {step === 'confirm' && 'Review Information'}
          </DialogTitle>
        </DialogHeader>

        {step === 'choose' && (
          <div className="grid gap-4 py-4">
            <Button
              variant="outline"
              className="h-auto py-6 flex flex-col items-center gap-3"
              onClick={() => startCapture('card')}
              data-testid="button-add-card"
            >
              <div className="w-16 h-10 bg-amber-100 rounded-lg flex items-center justify-center">
                <CreditCard className="w-8 h-8 text-amber-700" />
              </div>
              <div className="text-center">
                <div className="font-semibold">ID or Membership Card</div>
                <div className="text-sm text-muted-foreground">Take photos of front & back</div>
              </div>
              <ChevronRight className="absolute right-4 w-5 h-5 text-muted-foreground" />
            </Button>
            
            <Button
              variant="outline"
              className="h-auto py-6 flex flex-col items-center gap-3"
              onClick={() => startCapture('certificate')}
              data-testid="button-add-certificate"
            >
              <div className="w-16 h-10 bg-amber-100 rounded-lg flex items-center justify-center">
                <Award className="w-8 h-8 text-amber-700" />
              </div>
              <div className="text-center">
                <div className="font-semibold">Certificate or Award</div>
                <div className="text-sm text-muted-foreground">Take one photo</div>
              </div>
              <ChevronRight className="absolute right-4 w-5 h-5 text-muted-foreground" />
            </Button>
          </div>
        )}

        {step === 'front' && !previewingFront && (
          <CameraCapture 
            onCapture={handleFrontCapture}
            onCancel={() => setStep('choose')}
            label={mode === 'card' ? "Position front of card in frame" : "Position certificate in frame"}
          />
        )}

        {step === 'front' && previewingFront && frontImage && (
          <PhotoPreview 
            imageData={frontImage}
            label={mode === 'card' ? "Front of Card" : "Certificate"}
            onRetake={() => { setFrontImage(null); setPreviewingFront(false); }}
            onConfirm={handleFrontConfirm}
          />
        )}

        {step === 'back' && !previewingBack && (
          <CameraCapture 
            onCapture={handleBackCapture}
            onCancel={() => { setStep('front'); setPreviewingFront(true); }}
            label="Position back of card in frame"
          />
        )}

        {step === 'back' && previewingBack && backImage && (
          <PhotoPreview 
            imageData={backImage}
            label="Back of Card"
            onRetake={() => { setBackImage(null); setPreviewingBack(false); }}
            onConfirm={handleBackConfirm}
          />
        )}

        {step === 'analyzing' && (
          <div className="flex flex-col items-center justify-center py-12">
            <Loader2 className="w-12 h-12 text-amber-600 animate-spin mb-4" />
            <p className="text-muted-foreground">AI is reading your credential...</p>
          </div>
        )}

        {step === 'confirm' && extractedData && (
          <div className="space-y-4">
            <div className="flex gap-4">
              {frontImage && (
                <div className="flex-1">
                  <img 
                    src={frontImage} 
                    alt="Front" 
                    className="w-full h-32 object-cover rounded-lg border"
                  />
                  <p className="text-xs text-center mt-1 text-muted-foreground">Front</p>
                </div>
              )}
              {backImage && (
                <div className="flex-1">
                  <img 
                    src={backImage} 
                    alt="Back" 
                    className="w-full h-32 object-cover rounded-lg border"
                  />
                  <p className="text-xs text-center mt-1 text-muted-foreground">Back</p>
                </div>
              )}
            </div>

            <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
              <h4 className="font-semibold text-amber-900 mb-2">{suggestedName}</h4>
              <dl className="grid grid-cols-2 gap-2 text-sm">
                {extractedData.memberName && (
                  <>
                    <dt className="text-muted-foreground">Name:</dt>
                    <dd>{extractedData.memberName}</dd>
                  </>
                )}
                {extractedData.recipientName && (
                  <>
                    <dt className="text-muted-foreground">Recipient:</dt>
                    <dd>{extractedData.recipientName}</dd>
                  </>
                )}
                {extractedData.memberId && (
                  <>
                    <dt className="text-muted-foreground">Member ID:</dt>
                    <dd>{extractedData.memberId}</dd>
                  </>
                )}
                {extractedData.organization && (
                  <>
                    <dt className="text-muted-foreground">Organization:</dt>
                    <dd>{extractedData.organization}</dd>
                  </>
                )}
                {extractedData.level && (
                  <>
                    <dt className="text-muted-foreground">Level:</dt>
                    <dd>{extractedData.level}</dd>
                  </>
                )}
                {extractedData.achievement && (
                  <>
                    <dt className="text-muted-foreground">Achievement:</dt>
                    <dd>{extractedData.achievement}</dd>
                  </>
                )}
                {extractedData.issueDate && (
                  <>
                    <dt className="text-muted-foreground">Issued:</dt>
                    <dd>{extractedData.issueDate}</dd>
                  </>
                )}
                {extractedData.expirationDate && (
                  <>
                    <dt className="text-muted-foreground">Expires:</dt>
                    <dd>{extractedData.expirationDate}</dd>
                  </>
                )}
              </dl>
            </div>

            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={reset} data-testid="button-start-over">
                Start Over
              </Button>
              <Button 
                onClick={saveCredential} 
                disabled={saving}
                className="bg-amber-600 hover:bg-amber-700"
                data-testid="button-save-credential"
              >
                {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Check className="w-4 h-4 mr-2" />}
                Save to Wallet
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

function CredentialCard({ credential, onDelete }: { credential: Credential; onDelete: () => void }) {
  const { toast } = useToast();
  const [deleting, setDeleting] = useState(false);
  const [showDetails, setShowDetails] = useState(false);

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

  const extractedData = credential.extractedData as ExtractedData | null;
  const Icon = credential.type === 'card' ? CreditCard : Award;

  return (
    <>
      <Card 
        className={`relative cursor-pointer transition-all hover:shadow-lg ${
          isExpired ? 'border-red-300 bg-red-50' : 
          isExpiringSoon ? 'border-yellow-300 bg-yellow-50' : 
          'hover:border-amber-300'
        }`} 
        onClick={() => setShowDetails(true)}
        data-testid={`card-credential-${credential.id}`}
      >
        {credential.frontPhotoUrl ? (
          <div className="relative h-40 overflow-hidden rounded-t-lg">
            <img 
              src={credential.frontPhotoUrl} 
              alt={credential.name}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
            <div className="absolute bottom-2 left-3 right-3">
              <h3 className="text-white font-semibold truncate">{credential.name}</h3>
              <p className="text-white/80 text-sm flex items-center gap-1">
                <Icon className="w-3 h-3" />
                {credential.type === 'card' ? 'Card' : 'Certificate'}
              </p>
            </div>
          </div>
        ) : (
          <CardHeader className="pb-2">
            <div className="flex items-center gap-2">
              <Icon className="w-5 h-5 text-amber-700" />
              <CardTitle className="text-lg">{credential.name}</CardTitle>
            </div>
            <CardDescription>{credential.type === 'card' ? 'Card' : 'Certificate'}</CardDescription>
          </CardHeader>
        )}
        <CardContent className={credential.frontPhotoUrl ? 'py-3' : ''}>
          <div className="flex items-center justify-between">
            {credential.expirationDate ? (
              <span className={`text-sm flex items-center gap-1 ${
                isExpired ? 'text-red-600' : isExpiringSoon ? 'text-yellow-700' : 'text-muted-foreground'
              }`}>
                <Calendar className="w-3 h-3" />
                {isExpired ? 'Expired' : 'Exp'} {new Date(credential.expirationDate).toLocaleDateString()}
              </span>
            ) : (
              <span className="text-sm text-muted-foreground">No expiration</span>
            )}
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-red-600 hover:text-red-700"
              onClick={(e) => { e.stopPropagation(); handleDelete(); }}
              disabled={deleting}
              data-testid={`button-delete-${credential.id}`}
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        </CardContent>
      </Card>

      <Dialog open={showDetails} onOpenChange={setShowDetails}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{credential.name}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="flex gap-4">
              {credential.frontPhotoUrl && (
                <div className="flex-1">
                  <img 
                    src={credential.frontPhotoUrl} 
                    alt="Front" 
                    className="w-full rounded-lg border"
                  />
                  <p className="text-xs text-center mt-1 text-muted-foreground">Front</p>
                </div>
              )}
              {credential.backPhotoUrl && (
                <div className="flex-1">
                  <img 
                    src={credential.backPhotoUrl} 
                    alt="Back" 
                    className="w-full rounded-lg border"
                  />
                  <p className="text-xs text-center mt-1 text-muted-foreground">Back</p>
                </div>
              )}
            </div>

            {extractedData && (
              <div className="bg-gray-50 rounded-lg p-4">
                <h4 className="font-medium mb-2">Extracted Information</h4>
                <dl className="grid grid-cols-2 gap-2 text-sm">
                  {extractedData.memberName && (
                    <>
                      <dt className="text-muted-foreground">Name:</dt>
                      <dd>{extractedData.memberName}</dd>
                    </>
                  )}
                  {extractedData.recipientName && (
                    <>
                      <dt className="text-muted-foreground">Recipient:</dt>
                      <dd>{extractedData.recipientName}</dd>
                    </>
                  )}
                  {extractedData.memberId && (
                    <>
                      <dt className="text-muted-foreground">Member ID:</dt>
                      <dd>{extractedData.memberId}</dd>
                    </>
                  )}
                  {extractedData.organization && (
                    <>
                      <dt className="text-muted-foreground">Organization:</dt>
                      <dd>{extractedData.organization}</dd>
                    </>
                  )}
                  {extractedData.level && (
                    <>
                      <dt className="text-muted-foreground">Level:</dt>
                      <dd>{extractedData.level}</dd>
                    </>
                  )}
                  {extractedData.achievement && (
                    <>
                      <dt className="text-muted-foreground">Achievement:</dt>
                      <dd>{extractedData.achievement}</dd>
                    </>
                  )}
                </dl>
              </div>
            )}

            {credential.notes && (
              <div>
                <h4 className="font-medium mb-1">Notes</h4>
                <p className="text-sm text-muted-foreground">{credential.notes}</p>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

function CredentialsContent() {
  const queryClient = useQueryClient();
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  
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

  const cardCredentials = credentials.filter(c => c.type === 'card');
  const certificateCredentials = credentials.filter(c => c.type === 'certificate');
  const otherCredentials = credentials.filter(c => c.type !== 'card' && c.type !== 'certificate');

  return (
    <AppLayout>
      <div className="min-h-screen bg-gradient-to-b from-amber-50 to-white">
        <div className="container mx-auto px-4 py-8">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
            <div>
              <h1 className="text-3xl font-bold text-amber-900">Credentials Wallet</h1>
              <p className="text-muted-foreground mt-1">
                Snap a photo of your cards and certificates - AI reads them automatically
              </p>
            </div>
            <Button 
              onClick={() => setAddDialogOpen(true)}
              className="bg-amber-600 hover:bg-amber-700"
              data-testid="button-add-credential"
            >
              <Camera className="w-4 h-4 mr-2" />
              Add Credential
            </Button>
          </div>

          {isLoading ? (
            <div className="text-center py-12">
              <Loader2 className="w-8 h-8 animate-spin mx-auto text-amber-600" />
              <p className="mt-4 text-muted-foreground">Loading credentials...</p>
            </div>
          ) : credentials.length === 0 ? (
            <Card className="text-center py-12">
              <CardContent>
                <div className="w-20 h-20 mx-auto mb-4 bg-amber-100 rounded-full flex items-center justify-center">
                  <Camera className="w-10 h-10 text-amber-600" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Your Wallet is Empty</h3>
                <p className="text-muted-foreground mb-6">
                  Take photos of your membership cards and certificates. <br />
                  AI will automatically read and organize them.
                </p>
                <Button 
                  onClick={() => setAddDialogOpen(true)}
                  className="bg-amber-600 hover:bg-amber-700"
                >
                  <Camera className="w-4 h-4 mr-2" />
                  Add Your First Credential
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-8">
              {cardCredentials.length > 0 && (
                <div>
                  <h2 className="text-xl font-semibold text-amber-800 mb-4 flex items-center gap-2">
                    <CreditCard className="w-5 h-5" />
                    Cards
                    <span className="text-sm font-normal text-muted-foreground">
                      ({cardCredentials.length})
                    </span>
                  </h2>
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {cardCredentials.map((credential) => (
                      <CredentialCard
                        key={credential.id}
                        credential={credential}
                        onDelete={handleRefresh}
                      />
                    ))}
                  </div>
                </div>
              )}

              {certificateCredentials.length > 0 && (
                <div>
                  <h2 className="text-xl font-semibold text-amber-800 mb-4 flex items-center gap-2">
                    <Award className="w-5 h-5" />
                    Certificates & Awards
                    <span className="text-sm font-normal text-muted-foreground">
                      ({certificateCredentials.length})
                    </span>
                  </h2>
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {certificateCredentials.map((credential) => (
                      <CredentialCard
                        key={credential.id}
                        credential={credential}
                        onDelete={handleRefresh}
                      />
                    ))}
                  </div>
                </div>
              )}

              {otherCredentials.length > 0 && (
                <div>
                  <h2 className="text-xl font-semibold text-amber-800 mb-4 flex items-center gap-2">
                    Other Documents
                    <span className="text-sm font-normal text-muted-foreground">
                      ({otherCredentials.length})
                    </span>
                  </h2>
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {otherCredentials.map((credential) => (
                      <CredentialCard
                        key={credential.id}
                        credential={credential}
                        onDelete={handleRefresh}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <AddCredentialFlow 
        open={addDialogOpen} 
        onOpenChange={setAddDialogOpen}
        onSuccess={handleRefresh}
      />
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
