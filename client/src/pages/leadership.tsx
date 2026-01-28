import AppLayout from "@/components/AppLayout";
import ProtectedPage from "@/components/ProtectedPage";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { LeadershipSlotCard } from "@/components/LeadershipSlotCard";
import { DEFAULT_LEADERSHIP_SLOTS, Slot } from "@/data/chapterLeadershipDefaults";
import { Lock, History } from "lucide-react";
import woodTexture from "@assets/generated_images/dark_rustic_wood_texture.png";
import { Link, useLocation } from "wouter";

export default function Leadership() {
  const [_, setLocation] = useLocation();
  
  const { data: leadershipData } = useQuery({
    queryKey: ["/api/leadership"],
    queryFn: async () => {
      const res = await fetch("/api/leadership");
      if (!res.ok) return [];
      return res.json();
    }
  });

  const slots: Slot[] = leadershipData && leadershipData.length > 0
    ? leadershipData.map((s: any) => ({
        id: s.slotId,
        title: s.title,
        personName: s.personName,
        nickname: s.nickname,
        notes: s.notes
      }))
    : DEFAULT_LEADERSHIP_SLOTS;

  return (
    <ProtectedPage title="Leadership Access" description="Login to view the national leadership roster.">
    <AppLayout>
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
    </AppLayout>
    </ProtectedPage>
  );
}
