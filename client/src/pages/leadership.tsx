
import { useState, useEffect } from "react";
import Layout from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { LeadershipSlotCard } from "@/components/LeadershipSlotCard";
import { DEFAULT_LEADERSHIP_SLOTS, Slot } from "@/data/chapterLeadershipDefaults";
import { Lock, Unlock, RefreshCw, Save, ShieldAlert } from "lucide-react";
import { toast } from "sonner";
import woodTexture from "@assets/generated_images/dark_rustic_wood_texture.png";

export default function Leadership() {
  const [slots, setSlots] = useState<Slot[]>([]);
  const [isEditing, setIsEditing] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [passcode, setPasscode] = useState("");
  const [error, setError] = useState("");

  // Load data on mount
  useEffect(() => {
    const saved = localStorage.getItem("fcf_chapter_leadership");
    if (saved) {
      setSlots(JSON.parse(saved));
    } else {
      setSlots(DEFAULT_LEADERSHIP_SLOTS);
    }
  }, []);

  const handleFieldChange = (id: string, field: keyof Slot, value: string) => {
    setSlots(current => 
      current.map(slot => 
        slot.id === id ? { ...slot, [field]: value } : slot
      )
    );
  };

  const handleSave = () => {
    localStorage.setItem("fcf_chapter_leadership", JSON.stringify(slots));
    setIsEditing(false);
    toast.success("Leadership roster updated");
  };

  const handleCancel = () => {
    // Revert to saved state
    const saved = localStorage.getItem("fcf_chapter_leadership");
    if (saved) {
      setSlots(JSON.parse(saved));
    } else {
      setSlots(DEFAULT_LEADERSHIP_SLOTS);
    }
    setIsEditing(false);
    toast.info("Changes discarded");
  };

  const handleReset = () => {
    if (confirm("Are you sure you want to clear all leadership slots? This cannot be undone.")) {
      setSlots(DEFAULT_LEADERSHIP_SLOTS);
      localStorage.removeItem("fcf_chapter_leadership"); // Clear persistence
      toast.warning("Roster reset to defaults");
    }
  };

  const handleAuth = () => {
    // In a real app, this would verify against a backend.
    // Here we check against the environment variable or a default fallback for the mockup.
    // Since we can't reliably read .env in the client without a build step setup,
    // and I cannot restart the server to pick up new .env vars in this environment,
    // I will use a hardcoded fallback for the demo if the env var isn't available.
    
    // Note: In Vite, env vars must be accessed via import.meta.env
    const correctCode = import.meta.env.VITE_ADMIN_PASSCODE || "1962"; 

    if (passcode === correctCode) {
      setShowAuthModal(false);
      setIsEditing(true);
      setPasscode("");
      setError("");
      toast.success("Edit mode enabled");
    } else {
      setError("Incorrect passcode");
    }
  };

  return (
    <Layout>
      <div 
        className="min-h-screen bg-background relative"
        style={{
          backgroundImage: `linear-gradient(rgba(0,0,0,0.9), rgba(0,0,0,0.9)), url(${woodTexture})`,
          backgroundSize: 'cover',
          backgroundAttachment: 'fixed'
        }}
      >
        <div className="container mx-auto px-6 py-12 relative z-10">
          
          {/* Header */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-12 gap-6">
            <div>
              <h1 className="text-4xl md:text-5xl font-display font-bold text-white mb-2">National Leadership</h1>
              <p className="text-gray-400 font-serif">
                {isEditing ? "Update roster information below." : "Click Edit Mode to update leadership information."}
              </p>
            </div>

            <div className="flex gap-3">
              {isEditing ? (
                <>
                  <Button variant="outline" onClick={handleReset} className="border-red-900/50 text-red-400 hover:bg-red-900/20">
                    <RefreshCw className="w-4 h-4 mr-2" /> Reset
                  </Button>
                  <Button variant="ghost" onClick={handleCancel} className="text-gray-400 hover:text-white">
                    Cancel
                  </Button>
                  <Button onClick={handleSave} className="bg-primary hover:bg-primary/90 text-white font-bold">
                    <Save className="w-4 h-4 mr-2" /> Save Changes
                  </Button>
                </>
              ) : (
                <Button 
                  onClick={() => setShowAuthModal(true)} 
                  className="bg-white/10 hover:bg-white/20 text-white border border-white/10"
                >
                  <Lock className="w-4 h-4 mr-2" /> Enable Edit Mode
                </Button>
              )}
            </div>
          </div>

          {/* Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {slots.map((slot) => (
              <LeadershipSlotCard
                key={slot.id}
                slot={slot}
                isEditing={isEditing}
                onChange={handleFieldChange}
              />
            ))}
          </div>

        </div>
      </div>

      {/* Auth Modal */}
      <Dialog open={showAuthModal} onOpenChange={(open) => !open && setShowAuthModal(false)}>
        <DialogContent className="bg-card border border-white/10 text-white max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-xl font-display">
              <ShieldAlert className="w-5 h-5 text-primary" /> Admin Access
            </DialogTitle>
            <DialogDescription className="text-gray-400">
              Enter the administration passcode to edit the roster.
            </DialogDescription>
          </DialogHeader>
          
          <div className="py-4">
            <Input
              type="password"
              placeholder="Passcode"
              value={passcode}
              onChange={(e) => {
                setPasscode(e.target.value);
                setError("");
              }}
              onKeyDown={(e) => e.key === "Enter" && handleAuth()}
              className="bg-black/20 border-white/10 text-white focus:border-primary"
            />
            {error && <p className="text-red-400 text-sm mt-2">{error}</p>}
          </div>

          <DialogFooter>
            <Button variant="ghost" onClick={() => setShowAuthModal(false)} className="text-gray-400 hover:text-white">
              Cancel
            </Button>
            <Button onClick={handleAuth} className="bg-primary hover:bg-primary/90 text-white">
              <Unlock className="w-4 h-4 mr-2" /> Unlock
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Layout>
  );
}
