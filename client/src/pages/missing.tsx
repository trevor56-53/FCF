import { useLocation } from "wouter";
import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import AppLayout from "@/components/AppLayout";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { ArrowLeft, AlertCircle, ClipboardList, MapPin, Check, Shield } from "lucide-react";
import { getMissingItems, MissingItem } from "@/lib/getMissingItems";
import { advancementMaps } from "@/config/advancementMaps";
import { useAuth } from "@/hooks/use-auth";

export default function MissingPage() {
  const [location] = useLocation();
  const { user } = useAuth();
  const [missing, setMissing] = useState<MissingItem[]>([]);
  
  const params = new URLSearchParams(window.location.search);
  const mapKey = params.get("map") || "frontiersman";
  const stepId = params.get("step") || undefined;
  const map = advancementMaps[mapKey];

  const { data: serviceSummary } = useQuery({
    queryKey: ["/api/service/summary"],
    queryFn: async () => {
      const res = await fetch("/api/service/summary", { credentials: "include" });
      if (!res.ok) return null;
      return res.json();
    },
    enabled: !!user
  });

  useEffect(() => {
    const userProgress: Record<string, string[]> = {};
    ["frontiersman", "buckskin", "wilderness"].forEach(key => {
      const saved = localStorage.getItem(`fcf_${key}_progress_v2`);
      userProgress[key] = saved ? JSON.parse(saved) : [];
    });

    const items = getMissingItems({
      mapKey,
      stepId,
      userProgress,
      serviceSummary
    });
    setMissing(items);
  }, [mapKey, stepId, serviceSummary]);

  const getIcon = (type: MissingItem["type"]) => {
    switch (type) {
      case "prior_achievement":
        return <MapPin className="w-5 h-5 text-amber-400" />;
      case "service":
        return <Shield className="w-5 h-5 text-red-400" />;
      case "proof_upload":
        return <ClipboardList className="w-5 h-5 text-blue-400" />;
      case "check":
        return <Check className="w-5 h-5 text-green-400" />;
      default:
        return <AlertCircle className="w-5 h-5 text-gray-400" />;
    }
  };

  return (
    <AppLayout>
      <div className="min-h-screen bg-black py-12 px-4">
        <div className="max-w-xl mx-auto">
          <div className="mb-8">
            <Link href={`/trail/${mapKey}`}>
              <Button variant="ghost" className="text-gray-400 hover:text-white mb-4">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Trail
              </Button>
            </Link>
          </div>

          <div className="text-center mb-10">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-red-900/30 mb-4">
              <AlertCircle className="w-8 h-8 text-red-400" />
            </div>
            <h1 className="text-3xl md:text-4xl font-display font-bold text-white mb-4">You're Missing This</h1>
            <p className="text-gray-400 max-w-md mx-auto">
              Before you can move forward, one or more required steps are missing.
              Use the buttons below to complete what's needed. When you finish, this will unlock automatically.
            </p>
          </div>

          {missing.length === 0 ? (
            <div className="text-center bg-green-900/20 border border-green-800/50 rounded-lg p-8">
              <Check className="w-12 h-12 text-green-400 mx-auto mb-4" />
              <p className="text-green-300 text-lg mb-4">Nothing is missing. Return to the trail.</p>
              <Link href={`/trail/${mapKey}`}>
                <Button className="bg-green-700 hover:bg-green-600 text-white">
                  Back to Trail
                </Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              <h2 className="text-lg font-display font-bold text-amber-400 mb-4">Missing Items</h2>
              
              {missing.map((item, index) => (
                <div
                  key={index}
                  className="bg-[#1a1410] border border-[#3a2718] rounded-lg p-5"
                  data-testid={`missing-item-${index}`}
                >
                  <div className="flex items-start gap-4">
                    <div className="p-2 bg-black/30 rounded-lg flex-shrink-0">
                      {getIcon(item.type)}
                    </div>
                    <div className="flex-1">
                      <p className="text-white font-semibold mb-1">{item.label}</p>
                      <p className="text-gray-400 text-sm mb-4">{item.description}</p>
                      <Link href={item.buttonHref}>
                        <Button 
                          className={`w-full sm:w-auto ${
                            item.type === "service" 
                              ? "bg-red-800 hover:bg-red-700" 
                              : item.type === "prior_achievement"
                              ? "bg-amber-700 hover:bg-amber-600"
                              : "bg-blue-700 hover:bg-blue-600"
                          } text-white`}
                          data-testid={`fix-button-${index}`}
                        >
                          {item.buttonLabel}
                        </Button>
                      </Link>
                    </div>
                  </div>
                </div>
              ))}

              <div className="pt-6 border-t border-gray-800 mt-8">
                <Link href={`/trail/${mapKey}`}>
                  <Button variant="outline" className="w-full border-gray-600 text-gray-300">
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Back to {map?.title || "Trail"}
                  </Button>
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
