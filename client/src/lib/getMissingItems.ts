import { advancementMaps, MapStep, SubItem } from "@/config/advancementMaps";

export interface MissingItem {
  type: "prior_achievement" | "service" | "proof_upload" | "check";
  label: string;
  description: string;
  buttonLabel: string;
  buttonHref: string;
  step?: MapStep;
  subItem?: SubItem;
}

interface GetMissingItemsParams {
  mapKey: string;
  stepId?: string;
  userProgress: Record<string, string[]>;
  serviceSummary?: { totals?: { approvedPoints?: number } } | null;
}

export function getMissingItems({
  mapKey,
  stepId,
  userProgress,
  serviceSummary
}: GetMissingItemsParams): MissingItem[] {
  const missing: MissingItem[] = [];
  const map = advancementMaps[mapKey];
  
  if (!map) return missing;

  if (map.gate?.requiresAchievement) {
    const reqMap = advancementMaps[map.gate.requiresAchievement];
    const reqProgress = userProgress[map.gate.requiresAchievement] || [];
    const allSubItems = reqMap.steps.flatMap(s => s.subItems.map(sub => sub.id));
    const isComplete = allSubItems.every(id => reqProgress.includes(id));
    
    if (!isComplete) {
      missing.push({
        type: "prior_achievement",
        label: `Complete ${reqMap.title}`,
        description: `Complete ${reqMap.title} to unlock this map.`,
        buttonLabel: `Go to ${reqMap.title} Map`,
        buttonHref: `/trail/${map.gate.requiresAchievement}`
      });
    }
  }

  const currentProgress = userProgress[mapKey] || [];
  const stepIndex = stepId ? map.steps.findIndex(s => s.id === stepId) : -1;
  const stepsToCheck = stepIndex >= 0 ? map.steps.slice(0, stepIndex + 1) : map.steps;

  for (const step of stepsToCheck) {
    for (const subItem of step.subItems) {
      if (currentProgress.includes(subItem.id)) continue;

      if (subItem.type === "serviceGate") {
        const approvedPoints = serviceSummary?.totals?.approvedPoints || 0;
        const requiredPoints = subItem.requiredPointsMin || 0;
        
        if (approvedPoints < requiredPoints) {
          missing.push({
            type: "service",
            label: `Service Required: ${subItem.requiredTrappers}`,
            description: `Reach Trappers Brigade status ${subItem.requiredTrappers} (minimum ${requiredPoints} points).`,
            buttonLabel: "Go to Service Tracker",
            buttonHref: "/service-tracker",
            step,
            subItem
          });
        }
      } else if (subItem.type === "proofUpload") {
        missing.push({
          type: "proof_upload",
          label: `Upload proof for: ${subItem.label}`,
          description: `Part of "${step.label}" step`,
          buttonLabel: "Open Step",
          buttonHref: `/trail/${mapKey}`,
          step,
          subItem
        });
      } else if (subItem.type === "check") {
        missing.push({
          type: "check",
          label: `Complete: ${subItem.label}`,
          description: `Part of "${step.label}" step`,
          buttonLabel: "Open Step",
          buttonHref: `/trail/${mapKey}`,
          step,
          subItem
        });
      }
    }
  }

  return missing;
}
