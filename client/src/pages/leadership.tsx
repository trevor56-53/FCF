
import { useState, useEffect } from "react";
import Layout from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { LeadershipSlotCard } from "@/components/LeadershipSlotCard";
import { DEFAULT_LEADERSHIP_SLOTS, Slot } from "@/data/chapterLeadershipDefaults";
import { Lock, Unlock, RefreshCw, Save, ShieldAlert, History } from "lucide-react";
import { toast } from "sonner";
import woodTexture from "@assets/generated_images/dark_rustic_wood_texture.png";

import { Link, useLocation } from "wouter";

export default function Leadership() {
  const [slots, setSlots] = useState<Slot[]>([]);
  const [_, setLocation] = useLocation();
  
  // Load data on mount
  useEffect(() => {
    const saved = localStorage.getItem("fcf_chapter_leadership");
    if (saved) {
      setSlots(JSON.parse(saved));
    } else {
      setSlots(DEFAULT_LEADERSHIP_SLOTS);
    }
  }, []);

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
        <div className="container mx-auto px-6 py-12 relative z-[10]">
          
          {/* Header */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-12 gap-6 relative z-[20]">
            <div>
              <h1 className="text-4xl md:text-5xl font-display font-bold text-white mb-2">National Leadership</h1>
              <p className="text-gray-400 font-serif">
                Current National Roster
              </p>
            </div>

            <div className="flex gap-3 relative z-[30]">
               <Link href="/history">
                <Button 
                  className="bg-[#d4b483]/10 hover:bg-[#d4b483]/20 text-[#d4b483] border border-[#d4b483]/30 pointer-events-auto"
                >
                  <History className="w-4 h-4 mr-2" /> View Archives
                </Button>
               </Link>
               <Link href="/admin">
                <Button 
                  className="bg-white/10 hover:bg-white/20 text-white border border-white/10 pointer-events-auto"
                >
                  <Lock className="w-4 h-4 mr-2" /> Admin Dashboard
                </Button>
               </Link>
            </div>
          </div>

          {/* Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {slots.map((slot) => (
              <LeadershipSlotCard
                key={slot.id}
                slot={slot}
                isEditing={false}
                onChange={() => {}} 
                onClick={() => setLocation(`/history?q=${encodeURIComponent(slot.title)}`)}
              />
            ))}
          </div>

        </div>
      </div>
    </Layout>
  );
}
