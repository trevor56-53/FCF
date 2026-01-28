import { useState, useMemo } from "react";
import AppLayout from "@/components/AppLayout";
import ProtectedPage from "@/components/ProtectedPage";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "sonner";
import { Search, ExternalLink, Copy, Download, Lock, Globe, Users } from "lucide-react";
import { FCF_DOCUMENTS, DocItem, DocSection } from "@/data/fcfDocuments";
import { useAuth } from "@/hooks/use-auth";
import { ROLE_LEVELS } from "@shared/permissions";
import woodTexture from "@assets/generated_images/dark_rustic_wood_texture.png";

import iconMembership from "@assets/generated_images/fcf_membership_application_icon.png";
import iconBuckskinApp from "@assets/generated_images/fcf_buckskin_application_icon.png";
import iconWildernessApp from "@assets/generated_images/fcf_wilderness_application_icon.png";
import iconTrappers from "@assets/generated_images/fcf_trappers_brigade_icon.png";
import iconServiceAward from "@assets/generated_images/fcf_service_award_icon.png";
import iconFlameHonor from "@assets/generated_images/fcf_flame_of_honor_icon.png";
import iconFlamePolicies from "@assets/generated_images/fcf_flame_policies_icon.png";
import iconFrontiersmenWb from "@assets/generated_images/fcf_frontiersmen_workbook_icon.png";
import iconBuckskinWb from "@assets/generated_images/fcf_buckskin_workbook_icon.png";
import iconWildernessWb from "@assets/generated_images/fcf_wilderness_workbook_icon.png";
import iconMentorsGuide from "@assets/generated_images/fcf_mentors_guide_icon.png";
import iconScoutPacket from "@assets/generated_images/fcf_scout_packet_icon.png";
import iconReferenceForm from "@assets/generated_images/fcf_reference_form_icon.png";
import iconScoutHandbook from "@assets/generated_images/fcf_scout_handbook_icon.png";
import iconJuniorAdvisor from "@assets/generated_images/fcf_junior_advisor_icon.png";
import iconBlackPowderTarget from "@assets/generated_images/fcf_black_powder_target_icon.png";
import iconCampsiteJudging from "@assets/generated_images/fcf_campsite_judging_icon.png";
import iconCookingScore from "@assets/generated_images/fcf_cooking_scores_icon.png";
import iconKnifePermission from "@assets/generated_images/fcf_knife_permission_icon.png";
import iconFoodPermission from "@assets/generated_images/fcf_food_permission_icon.png";
import iconFrontierTrek from "@assets/generated_images/fcf_frontier_trek_icon.png";

const ICON_MAP: Record<string, string> = {
  membership: iconMembership,
  buckskinApp: iconBuckskinApp,
  wildernessApp: iconWildernessApp,
  trappers: iconTrappers,
  serviceAward: iconServiceAward,
  flameHonor: iconFlameHonor,
  flamePolicies: iconFlamePolicies,
  flamePolicies2: iconFlamePolicies,
  frontiersmenWb: iconFrontiersmenWb,
  buckskinWb: iconBuckskinWb,
  wildernessWb: iconWildernessWb,
  mentorsGuide: iconMentorsGuide,
  mentorsGuide2: iconMentorsGuide,
  scoutPacket: iconScoutPacket,
  referenceForm: iconReferenceForm,
  scoutHandbook: iconScoutHandbook,
  scoutHandbook2: iconScoutHandbook,
  juniorAdvisor: iconJuniorAdvisor,
  jaReferenceForm: iconReferenceForm,
  jaReferenceForm2: iconReferenceForm,
  blackPowderTarget: iconBlackPowderTarget,
  campsiteJudging: iconCampsiteJudging,
  cookingScore: iconCookingScore,
  cookingScore2: iconCookingScore,
  knifePermission: iconKnifePermission,
  foodPermission: iconFoodPermission,
  frontierTrek: iconFrontierTrek,
};

function DocIcon({ iconKey, className = "" }: { iconKey: string; className?: string }) {
  const iconSrc = ICON_MAP[iconKey];
  
  if (!iconSrc) {
    return <div className={`w-16 h-16 flex-shrink-0 bg-amber-900/30 rounded ${className}`} />;
  }
  
  return (
    <img 
      src={iconSrc}
      alt=""
      className={`w-16 h-16 flex-shrink-0 rounded object-cover ${className}`}
    />
  );
}

function canAccessDocument(accessLevel: string, userRole: number): boolean {
  if (accessLevel === "public") return true;
  if (accessLevel === "member") return userRole >= ROLE_LEVELS.MEMBER;
  if (accessLevel === "restricted_high") return userRole >= ROLE_LEVELS.DISTRICT_LEADER;
  return false;
}

export default function FCFDocuments() {
  const [search, setSearch] = useState("");
  const { user } = useAuth();
  const userRole = user?.role ?? 1;

  const filteredDocs = useMemo(() => {
    return FCF_DOCUMENTS.map(section => {
      const accessibleItems = section.items.filter(item => 
        canAccessDocument(item.accessLevel, userRole)
      );
      
      const searchedItems = accessibleItems.filter(item => 
        item.title.toLowerCase().includes(search.toLowerCase()) || 
        item.description.toLowerCase().includes(search.toLowerCase())
      );
      
      return {
        ...section,
        items: searchedItems
      };
    }).filter(section => section.items.length > 0);
  }, [search, userRole]);

  const getDocUrl = (doc: DocItem) => {
    if (doc.available) {
      return `/docs/fcf/${doc.filename}`;
    }
    return doc.externalUrl || null;
  };

  const openDocument = (doc: DocItem) => {
    const url = getDocUrl(doc);
    if (!url) {
      toast.error("This document is not available yet");
      return;
    }
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleCopy = (doc: DocItem) => {
    const url = doc.available 
      ? `${window.location.origin}/docs/fcf/${doc.filename}`
      : (doc.externalUrl || '');
    navigator.clipboard.writeText(url);
    toast.success("Link copied to clipboard!");
  };

  const handleDownload = (doc: DocItem) => {
    if (doc.available) {
      const link = document.createElement('a');
      link.href = `/docs/fcf/${doc.filename}`;
      link.download = doc.filename;
      link.click();
    } else if (doc.externalUrl) {
      window.open(doc.externalUrl, '_blank');
    } else {
      toast.error("This document is not yet available");
    }
  };

  const getAccessBadge = (accessLevel: string) => {
    if (accessLevel === "public") {
      return (
        <span className="inline-flex items-center gap-1 text-xs text-green-400 bg-green-400/10 px-2 py-0.5 rounded">
          <Globe className="w-3 h-3" />
          Public
        </span>
      );
    }
    if (accessLevel === "member") {
      return (
        <span className="inline-flex items-center gap-1 text-xs text-blue-400 bg-blue-400/10 px-2 py-0.5 rounded">
          <Users className="w-3 h-3" />
          Members
        </span>
      );
    }
    if (accessLevel === "restricted_high") {
      return (
        <span className="inline-flex items-center gap-1 text-xs text-amber-400 bg-amber-400/10 px-2 py-0.5 rounded">
          <Lock className="w-3 h-3" />
          Leadership Only
        </span>
      );
    }
    return null;
  };

  return (
    <ProtectedPage title="Documents Access" description="Login to access official FCF documents, applications, and workbooks.">
    <AppLayout>
      <div 
        className="min-h-screen bg-background relative"
        style={{
          backgroundImage: `linear-gradient(rgba(0,0,0,0.9), rgba(0,0,0,0.9)), url(${woodTexture})`,
          backgroundSize: 'cover',
          backgroundAttachment: 'fixed'
        }}
      >
        <div className="container mx-auto px-6 py-20 relative z-10">
          <div className="text-center mb-16">
            <h1 className="text-5xl md:text-6xl font-display font-bold text-white mb-4">FCF Documents</h1>
            <p className="text-gray-400 font-serif text-lg max-w-2xl mx-auto">
              Access the official applications, workbooks, and resource materials for the Frontiersmen Camping Fellowship.
            </p>
            {userRole >= ROLE_LEVELS.DISTRICT_LEADER && (
              <p className="text-amber-400/80 text-sm mt-2">
                You have leadership access to restricted documents.
              </p>
            )}
          </div>

          <div className="max-w-2xl mx-auto mb-12 relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 w-5 h-5" />
            <Input 
              placeholder="Search documents by title or description..."
              className="bg-black/40 border-[#5c4033]/50 text-white pl-12 h-14 text-lg focus:border-primary"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              data-testid="input-search-docs"
            />
          </div>

          <div className="space-y-16">
            {filteredDocs.map((section) => (
              <div key={section.section}>
                <div className="flex items-center gap-4 mb-8">
                  <h2 className="text-2xl font-display font-bold text-primary tracking-widest uppercase">{section.section}</h2>
                  {section.sectionAccessLevel === "restricted_high" && (
                    <span className="text-xs text-amber-400 bg-amber-400/10 px-2 py-1 rounded flex items-center gap-1">
                      <Lock className="w-3 h-3" />
                      Leadership
                    </span>
                  )}
                  <div className="h-px bg-[#5c4033]/30 flex-grow"></div>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  {section.items.map((doc) => (
                    <Card 
                      key={doc.id} 
                      className="bg-[#2a1e16] border border-[#5c4033]/50 hover:border-primary/50 transition-all duration-300 group overflow-hidden"
                      data-testid={`card-doc-${doc.id}`}
                    >
                      <CardContent className="p-0">
                        <div className="p-6 flex gap-6 items-start">
                          <DocIcon iconKey={doc.iconKey} className="group-hover:scale-110 transition-transform duration-300" />
                          <div className="flex-grow space-y-2">
                            <div className="flex items-start justify-between gap-2">
                              <h3 className="text-xl font-display font-bold text-white leading-tight group-hover:text-primary transition-colors">{doc.title}</h3>
                              {getAccessBadge(doc.accessLevel)}
                            </div>
                            <p className="text-gray-400 text-sm font-serif leading-relaxed">{doc.description}</p>
                          </div>
                        </div>
                        
                        <div className="bg-black/20 p-4 border-t border-[#5c4033]/30 flex flex-wrap gap-2 items-center">
                          {!doc.available && doc.externalUrl && (
                            <div className="flex items-center gap-2 text-blue-400 text-xs mr-2" data-testid={`status-external-${doc.id}`}>
                              <ExternalLink className="w-4 h-4" />
                              <span>External Link</span>
                            </div>
                          )}
                          <Button 
                            className="font-bold uppercase tracking-widest text-[10px] h-9 px-4 flex items-center gap-2 flex-grow sm:flex-grow-0 bg-primary hover:bg-primary/90 text-white"
                            onClick={() => openDocument(doc)}
                            disabled={!doc.available && !doc.externalUrl}
                            data-testid={`button-open-${doc.id}`}
                          >
                            <ExternalLink className="w-3 h-3" />
                            {doc.available ? 'Open' : (doc.externalUrl ? 'Open External' : 'Not Available')}
                          </Button>
                          <Button 
                            variant="outline"
                            className="border-[#5c4033]/50 text-gray-400 hover:text-white hover:bg-white/5 uppercase tracking-widest text-[10px] h-9 px-4 flex items-center gap-2"
                            onClick={() => handleCopy(doc)}
                            data-testid={`button-copy-${doc.id}`}
                          >
                            <Copy className="w-3 h-3" />
                            Copy Link
                          </Button>
                          <Button 
                            variant="ghost"
                            className="uppercase tracking-widest text-[10px] h-9 px-4 flex items-center gap-2 ml-auto text-gray-500 hover:text-white"
                            onClick={() => handleDownload(doc)}
                            data-testid={`button-download-${doc.id}`}
                          >
                            <Download className="w-3 h-3" />
                            Download
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {filteredDocs.length === 0 && (
            <div className="text-center py-20">
              <p className="text-gray-500 text-lg">No documents found matching your search or access level.</p>
            </div>
          )}
        </div>
      </div>
    </AppLayout>
    </ProtectedPage>
  );
}
