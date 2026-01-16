
import { useState, useRef, useEffect } from "react";
import Layout from "@/components/layout";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { History, Search, BookOpen, ChevronRight, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import woodTexture from "@assets/generated_images/dark_rustic_wood_texture.png";

// Historical Data Structure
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

// Sample Data (populated from user provided file)
const HISTORY_DATA: HistoryItem[] = [
  // National Chairmen
  { id: "nc1", category: "National", role: "National Chairman", name: "Rev. Johnnie Barnes", fcfName: "Strong Heart", years: "1966–1989" },
  { id: "nc2", category: "National", role: "National Chairman", name: "Rev. Ken Hunt", fcfName: "Hunter's Horn", years: "1989–1999" },
  { id: "nc3", category: "National", role: "National Chairman", name: "Rev. Richard Mariott", fcfName: "Razorback", years: "1999–2007" },
  { id: "nc4", category: "National", role: "National Chairman", name: "Rev. Doug Marsh", fcfName: "Discerning Eagle", years: "2007–2014" },
  { id: "nc5", category: "National", role: "National Chairman", name: "Rev. Karl Fleig", fcfName: "Eagle Wings", years: "Sept 2014–Present" },

  // National Presidents
  { id: "np1", category: "National", role: "National President", name: "Rev. John Eller", fcfName: "Strong Leader", years: "1969–1974" },
  { id: "np2", category: "National", role: "National President", name: "Fred Deaver", fcfName: "Hawkeye", years: "1974–2002" },
  { id: "np3", category: "National", role: "National President", name: "Rick Dostal", fcfName: "Simo Tanner", years: "2002–2005" },
  { id: "np4", category: "National", role: "National President", name: "Jim Rounsiville", fcfName: "Silver Wolf", years: "2005–2009" },
  { id: "np5", category: "National", role: "National President", name: "Paul Walters II", fcfName: "Grey Owl", years: "2009–Jul 2018" },

  // National Scribes (Selected)
  { id: "ns1", category: "National", role: "National Scribe", name: "Don Bixler", fcfName: "Big Owl", years: "1976–1982" },
  { id: "ns2", category: "National", role: "National Scribe", name: "Jack Lawrence", fcfName: "Double Eagle", years: "1994–2006" },
  { id: "ns3", category: "National", role: "National Scribe", name: "Brandon Krause", fcfName: "Rolling Thunder", years: "Dec 2016–May 2024" },

  // Territory Reps (2001-2003 Sample)
  { id: "tr01-1", category: "Territory", role: "Territorial Rep", territory: "Colonials", name: "Herman Geesaman", fcfName: "", years: "2001-2003", details: "Penn-Del" },
  { id: "tr01-2", category: "Territory", role: "Territorial Rep", territory: "Mountainmen", name: "Jim Rounsville", fcfName: "", years: "2001-2003", details: "N. Cal/Nev" },
  { id: "tr01-3", category: "Territory", role: "Territorial Rep", territory: "Plainsmen", name: "Gary Bierschwale", fcfName: "", years: "2001-2003", details: "North Texas" },

  // National Scouts (2019-2021)
  { id: "ns19-1", category: "National", role: "National Scout", territory: "Mountainmen", name: "Abiel Lepe", fcfName: "Sharp Owl", years: "2019-2021" },
  { id: "ns19-2", category: "National", role: "National Scout", territory: "Plainsmen", name: "Anthony Lucero", fcfName: "Rocky", years: "2019-2021" },
];

export default function HistoryPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedItem, setSelectedItem] = useState<HistoryItem | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const q = params.get("q");
    if (q) {
      setSearchTerm(q);
    }
  }, []);

  const filteredHistory = HISTORY_DATA.filter(item => 
    item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.fcfName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.role.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.years.includes(searchTerm)
  );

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
          
          <div className="flex flex-col md:flex-row justify-between items-center mb-12 gap-6">
            <div>
              <h1 className="text-4xl md:text-5xl font-display font-bold text-white mb-2">FCF Archives</h1>
              <p className="text-gray-400 font-serif">
                Preserving the legacy of leadership and service.
              </p>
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

          <div className="grid grid-cols-1 gap-8">
            {/* National Leaders Section */}
            <section>
               <h2 className="text-2xl font-display font-bold text-[#d4b483] mb-6 flex items-center gap-2">
                 <BookOpen className="w-6 h-6" /> National Leadership History
               </h2>
               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredHistory.filter(h => h.category === "National").map(item => (
                    <HistoryCard key={item.id} item={item} onClick={() => setSelectedItem(item)} />
                  ))}
               </div>
            </section>

             {/* Territory Leaders Section */}
            <section className="mt-12">
               <h2 className="text-2xl font-display font-bold text-[#d4b483] mb-6 flex items-center gap-2">
                 <History className="w-6 h-6" /> Territory Leadership History
               </h2>
               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredHistory.filter(h => h.category === "Territory").map(item => (
                    <HistoryCard key={item.id} item={item} onClick={() => setSelectedItem(item)} />
                  ))}
               </div>
            </section>
          </div>

        </div>
      </div>

      {/* Detail Modal */}
      <Dialog open={!!selectedItem} onOpenChange={(open) => !open && setSelectedItem(null)}>
        <DialogContent className="bg-[#2a1e16] border border-[#5c4033] text-white">
          <DialogHeader>
            <DialogTitle className="font-display text-2xl text-[#d4b483]">
              {selectedItem?.name}
            </DialogTitle>
            <DialogDescription className="text-gray-400 font-serif italic text-lg">
              "{selectedItem?.fcfName}"
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="bg-black/20 p-4 rounded border border-[#5c4033]/30">
              <p className="text-sm text-gray-400 uppercase tracking-widest mb-1">Role</p>
              <p className="text-white font-bold text-lg">{selectedItem?.role}</p>
              {selectedItem?.territory && (
                <p className="text-[#d4b483] text-sm mt-1">{selectedItem.territory} Territory</p>
              )}
            </div>

            <div className="bg-black/20 p-4 rounded border border-[#5c4033]/30">
              <p className="text-sm text-gray-400 uppercase tracking-widest mb-1">Service Years</p>
              <p className="text-white font-mono">{selectedItem?.years}</p>
            </div>

            {selectedItem?.details && (
              <div className="bg-black/20 p-4 rounded border border-[#5c4033]/30">
                <p className="text-sm text-gray-400 uppercase tracking-widest mb-1">Additional Details</p>
                <p className="text-gray-300">{selectedItem?.details}</p>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </Layout>
  );
}

function HistoryCard({ item, onClick }: { item: HistoryItem; onClick: () => void }) {
  return (
    <Card 
      className="bg-[#2a1e16]/80 border border-[#5c4033] hover:bg-[#3a2718] transition-colors cursor-pointer group"
      onClick={onClick}
    >
      <CardContent className="p-4 flex justify-between items-center">
        <div>
          <h3 className="font-bold text-white group-hover:text-[#d4b483] transition-colors">
            {item.name}
          </h3>
          {item.fcfName && <p className="text-gray-400 text-sm italic">"{item.fcfName}"</p>}
          <div className="flex items-center gap-2 mt-2">
            <span className="text-xs uppercase bg-black/40 px-2 py-0.5 rounded text-gray-300">
              {item.role}
            </span>
            <span className="text-xs text-gray-500">{item.years}</span>
          </div>
        </div>
        <ChevronRight className="text-[#5c4033] group-hover:text-[#d4b483] transition-colors" />
      </CardContent>
    </Card>
  );
}
