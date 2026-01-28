import { useState, useRef, useEffect } from "react";
import AppLayout from "@/components/AppLayout";
import ProtectedPage from "@/components/ProtectedPage";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { History, Search, BookOpen, ChevronRight } from "lucide-react";
import { Input } from "@/components/ui/input";
import woodTexture from "@assets/generated_images/dark_rustic_wood_texture.png";

interface HistoryItem {
  id: string;
  category: "National" | "Territory" | "Chapter";
  role: string;
  name: string;
  fcfName: string;
  years: string;
  territory?: string;
  details?: string;
}

const HISTORY_DATA: HistoryItem[] = [
  { id: "nc1", category: "National", role: "National Chairman", name: "Rev. Johnnie Barnes", fcfName: "Strong Heart", years: "1966–1989" },
  { id: "nc2", category: "National", role: "National Chairman", name: "Rev. Ken Hunt", fcfName: "Hunter's Horn", years: "1989–1999" },
  { id: "nc3", category: "National", role: "National Chairman", name: "Rev. Richard Mariott", fcfName: "Razorback", years: "1999–2007" },
  { id: "nc4", category: "National", role: "National Chairman", name: "Rev. Doug Marsh", fcfName: "Discerning Eagle", years: "2007–2014" },
  { id: "nc5", category: "National", role: "National Chairman", name: "Rev. Karl Fleig", fcfName: "Eagle Wings", years: "Sept 2014–Present" },
  { id: "np1", category: "National", role: "National President", name: "Rev. John Eller", fcfName: "Strong Leader", years: "1969–1974" },
  { id: "np2", category: "National", role: "National President", name: "Fred Deaver", fcfName: "Hawkeye", years: "1974–2002" },
  { id: "np3", category: "National", role: "National President", name: "Rick Dostal", fcfName: "Simo Tanner", years: "2002–2005" },
  { id: "np4", category: "National", role: "National President", name: "Jim Rounsiville", fcfName: "Silver Wolf", years: "2005–2009" },
  { id: "np5", category: "National", role: "National President", name: "Paul Walters II", fcfName: "Grey Owl", years: "2009–Jul 2018" },
  { id: "np6", category: "National", role: "National Coordinator", name: "John Hembree", fcfName: "", years: "May 2019–Present", details: "Interim President (Jul 2018–May 2019)" },
  { id: "tr23-1", category: "Territory", role: "Territorial Rep", territory: "Colonials", name: "Brian Miller", fcfName: "Patches", years: "2023–2025" },
  { id: "tr23-2", category: "Territory", role: "Territorial Rep", territory: "Explorers", name: "Brett Tindall", fcfName: "Thunderbird", years: "2023–2025" },
  { id: "tr23-3", category: "Territory", role: "Territorial Rep", territory: "Mountainmen", name: "Pete Seilheymer", fcfName: "Fierce Badger", years: "2023–2025" },
  { id: "tr23-4", category: "Territory", role: "Territorial Rep", territory: "Plainsmen", name: "Ted Schmidt", fcfName: "Oak", years: "2023–2025", details: "New Mexico" },
  { id: "tr23-5", category: "Territory", role: "Territorial Rep", territory: "Riflemen", name: "John Robinson", fcfName: "Highland Spirit", years: "2023–2025" },
  { id: "tr23-6", category: "Territory", role: "Territorial Rep", territory: "Rivermen", name: "Bob Triphahn", fcfName: "Two Forks", years: "2023–2025" },
  { id: "tr23-7", category: "Territory", role: "Territorial Rep", territory: "Trappers", name: "CW Long", fcfName: "Tinner", years: "2023–2025" },
  { id: "tr23-8", category: "Territory", role: "Territorial Rep", territory: "Voyagers", name: "Rick Dostal", fcfName: "Simon Tanner", years: "2023–2025" },
];

export default function HistoryPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedItem, setSelectedItem] = useState<HistoryItem | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const q = params.get("q");
    if (q) setSearchTerm(q);
  }, []);

  const filteredHistory = HISTORY_DATA.filter(item => 
    item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.fcfName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.role.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.years.includes(searchTerm)
  );

  return (
    <ProtectedPage title="Archives Access" description="Login to access the FCF Archives and leadership history.">
    <AppLayout>
      <div 
        className="min-h-screen bg-background relative"
        style={{
          backgroundImage: `linear-gradient(rgba(0,0,0,0.9), rgba(0,0,0,0.9)), url(${woodTexture})`,
          backgroundSize: 'cover',
          backgroundAttachment: 'fixed'
        }}
      >
        <div className="container mx-auto px-6 py-12 relative z-10">
          <div className="flex flex-col md:flex-row justify-between items-center mb-12 gap-6">
            <div>
              <h1 className="text-4xl md:text-5xl font-display font-bold text-white mb-2">FCF Archives</h1>
              <p className="text-gray-400 font-serif">Preserving the legacy of leadership and service.</p>
            </div>
            <div className="relative w-full md:w-96">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input 
                placeholder="Search history (name, fcf name, year)..." 
                className="pl-10 bg-white/5 border-white/10 text-white placeholder:text-gray-500"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          <div className="max-w-4xl mx-auto">
            <div className="grid grid-cols-1 gap-12">
              <section>
                 <h2 className="text-xl font-display font-bold text-[#d4b483] mb-4 flex items-center gap-2 border-b border-[#5c4033] pb-2">
                   <BookOpen className="w-5 h-5" /> National Leadership History
                 </h2>
                 <div className="space-y-2">
                    {filteredHistory.filter(h => h.category === "National").map(item => (
                      <HistoryRow key={item.id} item={item} onClick={() => setSelectedItem(item)} />
                    ))}
                 </div>
              </section>

              <section className="mt-8">
                 <h2 className="text-xl font-display font-bold text-[#d4b483] mb-4 flex items-center gap-2 border-b border-[#5c4033] pb-2">
                   <History className="w-5 h-5" /> Territory Leadership History
                 </h2>
                 <div className="space-y-2">
                    {filteredHistory.filter(h => h.category === "Territory").map(item => (
                      <HistoryRow key={item.id} item={item} onClick={() => setSelectedItem(item)} />
                    ))}
                 </div>
              </section>
            </div>
          </div>
        </div>
      </div>

      <Dialog open={!!selectedItem} onOpenChange={(open) => !open && setSelectedItem(null)}>
        <DialogContent className="bg-[#2a1e16] border border-[#5c4033] text-white">
          <DialogHeader>
            <DialogTitle className="font-display text-2xl text-[#d4b483]">{selectedItem?.name}</DialogTitle>
            <DialogDescription className="text-gray-400 font-serif italic text-lg">"{selectedItem?.fcfName}"</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="bg-black/20 p-4 rounded border border-[#5c4033]/30">
              <p className="text-sm text-gray-400 uppercase tracking-widest mb-1">Role</p>
              <p className="text-white font-bold text-lg">{selectedItem?.role}</p>
            </div>
            <div className="bg-black/20 p-4 rounded border border-[#5c4033]/30">
              <p className="text-sm text-gray-400 uppercase tracking-widest mb-1">Years Active</p>
              <p className="text-white font-bold">{selectedItem?.years}</p>
            </div>
            {selectedItem?.details && (
              <div className="bg-black/20 p-4 rounded border border-[#5c4033]/30">
                <p className="text-sm text-gray-400 uppercase tracking-widest mb-1">Additional Details</p>
                <p className="text-gray-300">{selectedItem.details}</p>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button onClick={() => setSelectedItem(null)} className="bg-primary text-white">Close Record</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppLayout>
    </ProtectedPage>
  );
}

function HistoryRow({ item, onClick }: { item: HistoryItem, onClick: () => void }) {
  return (
    <div 
      onClick={onClick}
      className="group flex flex-col md:flex-row md:items-center justify-between p-3 bg-black/30 hover:bg-white/5 border border-white/5 rounded transition-all cursor-pointer gap-2"
    >
      <div className="flex items-center gap-4">
        <div className="w-10 h-10 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center flex-shrink-0 group-hover:bg-primary/20">
          <History className="w-4 h-4 text-primary" />
        </div>
        <div>
          <h4 className="text-white font-bold group-hover:text-primary transition-colors">{item.name}</h4>
          <p className="text-xs text-[#d4b483] italic">{item.fcfName || "—"}</p>
        </div>
      </div>
      <div className="flex flex-col md:items-end text-sm">
        <span className="text-gray-300 font-medium">{item.role}</span>
        <span className="text-gray-500 text-xs">{item.years}</span>
      </div>
      <ChevronRight className="w-4 h-4 text-gray-600 group-hover:text-primary hidden md:block" />
    </div>
  );
}
