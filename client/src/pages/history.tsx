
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

  // National Presidents/Coordinators
  { id: "np1", category: "National", role: "National President", name: "Rev. John Eller", fcfName: "Strong Leader", years: "1969–1974" },
  { id: "np2", category: "National", role: "National President", name: "Fred Deaver", fcfName: "Hawkeye", years: "1974–2002" },
  { id: "np3", category: "National", role: "National President", name: "Rick Dostal", fcfName: "Simo Tanner", years: "2002–2005" },
  { id: "np4", category: "National", role: "National President", name: "Jim Rounsiville", fcfName: "Silver Wolf", years: "2005–2009" },
  { id: "np5", category: "National", role: "National President", name: "Paul Walters II", fcfName: "Grey Owl", years: "2009–Jul 2018" },
  { id: "np6", category: "National", role: "National Coordinator", name: "John Hembree", fcfName: "", years: "May 2019–Present", details: "Interim President (Jul 2018–May 2019)" },

  // National Vice Presidents (Assistant Coordinators)
  { id: "nvp1", category: "National", role: "National Vice President", name: "Territorial Representatives", fcfName: "", years: "1970–1974", details: "Elton Bell, Ollie Dalaba, Paul Johnson, Ralph Palmerton" },
  { id: "nvp2", category: "National", role: "National Vice President", name: "Multiple Officers", fcfName: "", years: "1974–1978", details: "Sonny Green, David Howard, Ralph Palmerton, Don Wray" },
  { id: "nvp3", category: "National", role: "National Vice President", name: "Sonny Green", fcfName: "Ole Coon", years: "1978–2002" },
  { id: "nvp4", category: "National", role: "National Vice President", name: "Jim Rounsiville", fcfName: "Silver Wolf", years: "2002–2005" },
  { id: "nvp5", category: "National", role: "National Vice President", name: "Paul Walters II", fcfName: "Grey Owl", years: "2005–2009" },
  { id: "nvp6", category: "National", role: "National Vice President", name: "Ted Schmidt", fcfName: "Oak", years: "2009–Apr 2016" },
  { id: "nvp7", category: "National", role: "National Vice President", name: "John Hembree", fcfName: "Many Waters", years: "Dec 2016–May 2019" },
  { id: "nvp8", category: "National", role: "National Vice President", name: "Don Coplin", fcfName: "Little Crow", years: "Jan 2020–Jul 2024" },
  { id: "nvp9", category: "National", role: "National Vice President", name: "Open", fcfName: "", years: "Jul 2024–Present" },

  // National Scribes
  { id: "ns1", category: "National", role: "National Scribe", name: "Don Bixler", fcfName: "Big Owl", years: "1976–1982" },
  { id: "ns2", category: "National", role: "National Scribe", name: "Larry Harper", fcfName: "", years: "1982–1989" },
  { id: "ns3", category: "National", role: "National Scribe", name: "Rex Chaney", fcfName: "Miami", years: "1989–1994" },
  { id: "ns4", category: "National", role: "National Scribe", name: "Jack Lawrence", fcfName: "Double Eagle", years: "1994–2006" },
  { id: "ns5", category: "National", role: "National Scribe", name: "Robert T. Schlipp", fcfName: "Talking Bear", years: "2007–2008" },
  { id: "ns6", category: "National", role: "National Scribe", name: "Ted Schmidt", fcfName: "Oak", years: "2008–2009" },
  { id: "ns7", category: "National", role: "National Scribe", name: "Tony Garcia", fcfName: "Chivo", years: "2009–2011" },
  { id: "ns8", category: "National", role: "National Scribe", name: "John Hembree", fcfName: "Many Waters", years: "2011–Nov 2016" },
  { id: "ns9", category: "National", role: "National Scribe", name: "Brandon Krause", fcfName: "Rolling Thunder", years: "Dec 2016–May 2024" },
  { id: "ns10", category: "National", role: "National Scribe", name: "Herb Gray", fcfName: "", years: "Jun 2024–Present" },

  // National Historians
  { id: "nh1", category: "National", role: "National Historian", name: "David Barnes", fcfName: "", years: "1976–1982" },
  { id: "nh2", category: "National", role: "National Historian", name: "Doug McClain", fcfName: "", years: "1982–1988" },
  { id: "nh3", category: "National", role: "National Historian", name: "Gary Riley", fcfName: "Bold Face", years: "1992–2007" },
  { id: "nh4", category: "National", role: "National Historian", name: "Terry Hall", fcfName: "Skinnur", years: "2009–2012" },
  { id: "nh5", category: "National", role: "National Historian", name: "Anthony Hubbard", fcfName: "Black Arrow", years: "2012–Feb 2018" },
  { id: "nh6", category: "National", role: "National Historian", name: "Mark Craft", fcfName: "Pine Wood", years: "Mar 2018–Present" },

  // National Field Advisors
  { id: "nfa1", category: "National", role: "Field Advisor", name: "Jim Kennedy", fcfName: "Grey Eagle", years: "1981–2013" },
  { id: "nfa2", category: "National", role: "Field Advisor", name: "Don Bixler", fcfName: "Big Owl", years: "1985–2009" },
  { id: "nfa3", category: "National", role: "Field Advisor", name: "Paul Ethridge", fcfName: "Sentinel", years: "1992–2000", details: "Administrative Assistant – 1985" },
  { id: "nfa4", category: "National", role: "Field Advisor", name: "Paul Rainwater", fcfName: "Wolf Warrior", years: "1995–1997" },
  { id: "nfa5", category: "National", role: "Field Advisor", name: "Paul Walters II", fcfName: "Grey Owl", years: "2000–2003" },
  { id: "nfa6", category: "National", role: "Field Advisor", name: "Herman Geesaman", fcfName: "Happy Guy", years: "2003–2011" },
  { id: "nfa7", category: "National", role: "Field Advisor", name: "Rex Chaney", fcfName: "Miami", years: "2003–2024" },
  { id: "nfa8", category: "National", role: "Field Advisor", name: "Rick Dostal", fcfName: "Simon Tanner", years: "2005–2017" },
  { id: "nfa9", category: "National", role: "Field Advisor", name: "Ted Romero", fcfName: "Eagle Eye", years: "2007–2009" },
  { id: "nfa10", category: "National", role: "Field Advisor", name: "Anthony Hubbard", fcfName: "Black Arrow", years: "2009–2012" },
  { id: "nfa11", category: "National", role: "Field Advisor", name: "Jason Bone", fcfName: "Golden Bear", years: "2010–2011" },
  { id: "nfa12", category: "National", role: "Field Advisor", name: "Tony Garcia", fcfName: "Chivo", years: "2011–2018" },
  { id: "nfa13", category: "National", role: "Field Advisor", name: "Bill Stuckey", fcfName: "Shoots Straight", years: "2011–2012" },
  { id: "nfa14", category: "National", role: "Field Advisor", name: "Don Coplin", fcfName: "Little Crow", years: "2012–2020" },
  { id: "nfa15", category: "National", role: "Field Advisor", name: "Craig Collins", fcfName: "Black Hawk", years: "2013–2019" },
  { id: "nfa16", category: "National", role: "Field Advisor", name: "Todd Taylor", fcfName: "", years: "2019–Present" },

  // Emeritus Members
  { id: "em1", category: "National", role: "Emeritus Member", name: "Fred Deaver", fcfName: "Hawkeye", years: "Named 2003", details: "President Emeritus" },
  { id: "em2", category: "National", role: "Emeritus Member", name: "Sonny Green", fcfName: "Ole’ Coon", years: "Named 2003", details: "Vice President Emeritus" },

  // Territory Representatives
  // 2023-2025
  { id: "tr23-1", category: "Territory", role: "Territorial Rep", territory: "Colonials", name: "Brian Miller", fcfName: "Patches", years: "2023–2025" },
  { id: "tr23-2", category: "Territory", role: "Territorial Rep", territory: "Explorers", name: "Brett Tindall", fcfName: "Thunderbird", years: "2023–2025" },
  { id: "tr23-3", category: "Territory", role: "Territorial Rep", territory: "Mountainmen", name: "Pete Seilheymer", fcfName: "Fierce Badger", years: "2023–2025" },
  { id: "tr23-4", category: "Territory", role: "Territorial Rep", territory: "Plainsmen", name: "Ted Schmidt", fcfName: "Oak", years: "2023–2025", details: "New Mexico" },
  { id: "tr23-5", category: "Territory", role: "Territorial Rep", territory: "Riflemen", name: "John Robinson", fcfName: "Highland Spirit", years: "2023–2025" },
  { id: "tr23-6", category: "Territory", role: "Territorial Rep", territory: "Rivermen", name: "Bob Triphahn", fcfName: "Two Forks", years: "2023–2025" },
  { id: "tr23-7", category: "Territory", role: "Territorial Rep", territory: "Trappers", name: "CW Long", fcfName: "Tinner", years: "2023–2025" },
  { id: "tr23-8", category: "Territory", role: "Territorial Rep", territory: "Voyagers", name: "Rick Dostal", fcfName: "Simon Tanner", years: "2023–2025" },

  // 2017-2019
  { id: "tr17-1", category: "Territory", role: "Territorial Rep", territory: "Colonials", name: "Brian Miller", fcfName: "Patches", years: "2017–2019" },
  { id: "tr17-2", category: "Territory", role: "Territorial Rep", territory: "Explorers", name: "Brett Tindall", fcfName: "Thunderbird", years: "2017–2019" },
  { id: "tr17-3", category: "Territory", role: "Territorial Rep", territory: "Mountainmen", name: "Pete Seilheymer", fcfName: "Fierce Badger", years: "2017–2019" },
  { id: "tr17-4", category: "Territory", role: "Territorial Rep", territory: "Plainsmen", name: "Art Sullivan", fcfName: "Flintlock", years: "2017–2019", details: "North Texas" },
  { id: "tr17-5", category: "Territory", role: "Territorial Rep", territory: "Riflemen", name: "John Robinson", fcfName: "Highland Spirit", years: "2017–2019" },
  { id: "tr17-6", category: "Territory", role: "Territorial Rep", territory: "Rivermen", name: "Bob Triphahn", fcfName: "Two Forks", years: "2017–2019" },
  { id: "tr17-7", category: "Territory", role: "Territorial Rep", territory: "Trappers", name: "Larry Norris", fcfName: "Two Bears", years: "2017–2019" },
  { id: "tr17-8", category: "Territory", role: "Territorial Rep", territory: "Voyagers", name: "Rick Dostal", fcfName: "Simon Tanner", years: "2017–2019" },

  // 2015-2017
  { id: "tr15-8", category: "Territory", role: "Territorial Rep", territory: "Voyagers", name: "John Hembree", fcfName: "Many Waters", years: "2015–2017" },

  // 2013-2015
  { id: "tr13-3", category: "Territory", role: "Territorial Rep", territory: "Mountainmen", name: "Cruz Padilla", fcfName: "Cross Fox", years: "2013–2015" },
  { id: "tr13-4", category: "Territory", role: "Territorial Rep", territory: "Plainsmen", name: "Art Sullivan", fcfName: "Flintlock", years: "2013–2015" },
  { id: "tr13-6", category: "Territory", role: "Territorial Rep", territory: "Rivermen", name: "Greg Atwell", fcfName: "Crazy Wolf", years: "2013–2015" },
  { id: "tr13-7", category: "Territory", role: "Territorial Rep", territory: "Trappers", name: "Randy Wright", fcfName: "Straight Nailer", years: "2013–2015" },
  { id: "tr13-8", category: "Territory", role: "Territorial Rep", territory: "Voyagers", name: "John Hembree", fcfName: "Many Waters", years: "2013–2015" },

  // 2001-2003
  { id: "tr01-1", category: "Territory", role: "Territorial Rep", territory: "Colonials", name: "Herman Geesaman", fcfName: "", years: "2001–2003", details: "Penn-Del" },
  { id: "tr01-2", category: "Territory", role: "Territorial Rep", territory: "Explorers", name: "Wayne Farrand", fcfName: "", years: "2001–2003", details: "Iowa" },
  { id: "tr01-3", category: "Territory", role: "Territorial Rep", territory: "Mountainmen", name: "Jim Rounsville", fcfName: "", years: "2001–2003", details: "N. Cal/Nev" },
  { id: "tr01-4", category: "Territory", role: "Territorial Rep", territory: "Plainsmen", name: "Gary Bierschwale", fcfName: "", years: "2001–2003", details: "North Texas" },
  { id: "tr01-5", category: "Territory", role: "Territorial Rep", territory: "Riflemen", name: "Cecil Norris", fcfName: "", years: "2001–2003", details: "Northern Missouri" },
  { id: "tr01-6", category: "Territory", role: "Territorial Rep", territory: "Rivermen", name: "Hilton Myers", fcfName: "", years: "2001–2003", details: "Pennsylvania" },
  { id: "tr01-7", category: "Territory", role: "Territorial Rep", territory: "Trappers", name: "Chuck Staton", fcfName: "", years: "2001–2003", details: "Northwest" },
  { id: "tr01-8", category: "Territory", role: "Territorial Rep", territory: "Voyagers", name: "Mickey Click", fcfName: "", years: "2001–2003", details: "Michigan" },

  // 1993-1995
  { id: "tr93-1", category: "Territory", role: "Territorial Rep", territory: "Mountainmen", name: "Rex Chaney", fcfName: "Miami", years: "1993–1995", details: "Arizona – Gila River" },

  // 1985
  { id: "tr85-1", category: "Territory", role: "Territorial Rep", territory: "Colonials", name: "Harry Opal", fcfName: "", years: "1985", details: "Brewster, MA" },
  { id: "tr85-2", category: "Territory", role: "Territorial Rep", territory: "Explorers", name: "Gary Riley", fcfName: "", years: "1985", details: "Northern MO" },
  { id: "tr85-3", category: "Territory", role: "Territorial Rep", territory: "Mountainmen", name: "Hank Cole", fcfName: "", years: "1985", details: "Appalachian" },
  { id: "tr85-4", category: "Territory", role: "Territorial Rep", territory: "Plainsmen", name: "Barry Robert", fcfName: "", years: "1985", details: "North Texas" },
  { id: "tr85-5", category: "Territory", role: "Territorial Rep", territory: "Riflemen", name: "Ralph Palmerton", fcfName: "", years: "1985", details: "Penn-Del" },
  { id: "tr85-6", category: "Territory", role: "Territorial Rep", territory: "Rivermen", name: "James McHaffie", fcfName: "", years: "1985", details: "Northern Missouri" },
  { id: "tr85-7", category: "Territory", role: "Territorial Rep", territory: "Trappers", name: "Dan Hill", fcfName: "", years: "1985", details: "South Carolina" },
  { id: "tr85-8", category: "Territory", role: "Territorial Rep", territory: "Voyagers", name: "Ed Corbin", fcfName: "", years: "1985", details: "Southern Missouri" },

  // National Scouts
  // 2025-2027
  { id: "ns25-1", category: "National", role: "National Scout", territory: "Mountainmen", name: "Julio Cortez", fcfName: "Aguila Blanca", years: "2025–2027", details: "El Dorado" },
  { id: "ns25-2", category: "National", role: "National Scout", territory: "Plainsmen", name: "Trevor McCrate", fcfName: "Fire Eagle", years: "2025–2027", details: "Indian Nation" },

  // 2023-2025
  { id: "ns23-1", category: "National", role: "National Scout", territory: "Colonials", name: "Shawn Blanc", fcfName: "Silent Hare", years: "2023–2025" },
  { id: "ns23-2", category: "National", role: "National Scout", territory: "Mountainmen", name: "Sebastian Tarin", fcfName: "SeaBass", years: "2023–2025" },
  { id: "ns23-3", category: "National", role: "National Scout", territory: "Plainsmen", name: "Colton Hooper", fcfName: "Grizzly", years: "2023–2025" },
  { id: "ns23-4", category: "National", role: "National Scout", territory: "Riflemen", name: "Sawyer Jackson", fcfName: "Broken Cup", years: "2023–2025", details: "Swamp Fox" },
  { id: "ns23-5", category: "National", role: "National Scout", territory: "Rivermen", name: "Teddy Vearrier", fcfName: "Running Wolf", years: "2023–2025" },
  { id: "ns23-6", category: "National", role: "National Scout", territory: "Trappers", name: "Caleb Rodgers", fcfName: "", years: "2023–2025" },
  { id: "ns23-7", category: "National", role: "National Scout", territory: "Voyagers", name: "Landon Snyder", fcfName: "Tree Frog", years: "2023–2025", details: "Long Rifle" },

  // 2021-2023
  { id: "ns21-1", category: "National", role: "National Scout", territory: "Colonials", name: "Kenny Carfagno", fcfName: "", years: "2021–2023" },
  { id: "ns21-2", category: "National", role: "National Scout", territory: "Mountainmen", name: "Nolan Barclay", fcfName: "", years: "2021–2023" },
  { id: "ns21-3", category: "National", role: "National Scout", territory: "Plainsmen", name: "Anthony Gell", fcfName: "Buck", years: "2021–2023", details: "Shawnee Trail" },
  { id: "ns21-4", category: "National", role: "National Scout", territory: "Riflemen", name: "Michael Jackson", fcfName: "Buttons", years: "2021–2023", details: "Okefenokee" },
  { id: "ns21-5", category: "National", role: "National Scout", territory: "Rivermen", name: "Ryan Evarts", fcfName: "", years: "2021–2023" },
  { id: "ns21-6", category: "National", role: "National Scout", territory: "Voyagers", name: "Trenton Snyder", fcfName: "Snow Shoe", years: "2021–2023" },

  // 2019-2021
  { id: "ns19-1", category: "National", role: "National Scout", territory: "Colonials", name: "Noah Jager", fcfName: "Stone Fox", years: "2019–2021" },
  { id: "ns19-2", category: "National", role: "National Scout", territory: "Explorers", name: "Nicholas Friske", fcfName: "", years: "2019–2021" },
  { id: "ns19-3", category: "National", role: "National Scout", territory: "Mountainmen", name: "Abiel Lepe", fcfName: "Sharp Owl", years: "2019–2021" },
  { id: "ns19-4", category: "National", role: "National Scout", territory: "Plainsmen", name: "Anthony Lucero", fcfName: "Rocky", years: "2019–2021" },
  { id: "ns19-5", category: "National", role: "National Scout", territory: "Riflemen", name: "Zach Henderson", fcfName: "White Feather", years: "2019–2021", details: "Okefenokee" },
  { id: "ns19-6", category: "National", role: "National Scout", territory: "Rivermen", name: "Gabriel Hubbard", fcfName: "Sneaky Fox", years: "2019–2021" },
  { id: "ns19-7", category: "National", role: "National Scout", territory: "Trappers", name: "Ben Killin", fcfName: "Navigating Otter", years: "2019–2021" },
  { id: "ns19-8", category: "National", role: "National Scout", territory: "Voyagers", name: "Brent Emerson", fcfName: "", years: "2019–2021" },

  // Territorial Scouts
  // 2025-2027
  { id: "ts25-1", category: "Territory", role: "Territorial Scout", territory: "Mountainmen", name: "Ezekiel Taylor", fcfName: "Sparrow", years: "2025–2027", details: "Sierra Grizzley" },
  { id: "ts25-2", category: "Territory", role: "Territorial Scout", territory: "Plainsmen", name: "Nathan Phillips", fcfName: "Soul Hunter", years: "2025–2027", details: "Jedediah Smith" },

  // 2023-2025
  { id: "ts23-1", category: "Territory", role: "Territorial Scout", territory: "Colonials", name: "Marcos Ramos", fcfName: "Running Elk", years: "2023–2025" },
  { id: "ts23-2", category: "Territory", role: "Territorial Scout", territory: "Mountainmen", name: "Chaz Hutchins", fcfName: "", years: "2023–2025" },
  { id: "ts23-3", category: "Territory", role: "Territorial Scout", territory: "Plainsmen", name: "Anthony Gell", fcfName: "Buck", years: "2023–2025", details: "North Texas" },
  { id: "ts23-4", category: "Territory", role: "Territorial Scout", territory: "Riflemen", name: "Timothy Church", fcfName: "Problee", years: "2023–2025", details: "Creek Chapter" },
  { id: "ts23-5", category: "Territory", role: "Territorial Scout", territory: "Voyagers", name: "Parker Smith", fcfName: "Soaring Eagle", years: "2023–2025" },

  // 2021-2023
  { id: "ts21-1", category: "Territory", role: "Territorial Scout", territory: "Colonials", name: "Giovanni Spanarelli", fcfName: "", years: "2021–2023" },
  { id: "ts21-2", category: "Territory", role: "Territorial Scout", territory: "Plainsmen", name: "Anthony Lucero", fcfName: "Rocky", years: "2021–2023", details: "New Mexico" },
  { id: "ts21-3", category: "Territory", role: "Territorial Scout", territory: "Riflemen", name: "Sawyer Jackson", fcfName: "Broken Cup", years: "2021–2023", details: "Swamp Fox" },
  { id: "ts21-4", category: "Territory", role: "Territorial Scout", territory: "Rivermen", name: "Trevor Scott", fcfName: "", years: "2021–2023" },
  { id: "ts21-5", category: "Territory", role: "Territorial Scout", territory: "Trappers", name: "Daniel Kormylo", fcfName: "Ricochet", years: "2021–2023" },
  { id: "ts21-6", category: "Territory", role: "Territorial Scout", territory: "Voyagers", name: "Brent Emerson", fcfName: "", years: "2021–2023" },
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
