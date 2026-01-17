import { advancementMaps, MapStep } from "@/config/advancementMaps";

export interface MissingItem {
  type: "prior_achievement" | "service" | "proof_upload" | "check";
  label: string;
  description: string;
  buttonLabel: string;
  buttonHref: string;
  step?: MapStep;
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
    const isComplete = reqMap.steps.every(s => reqProgress.includes(s.id));
    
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
    if (currentProgress.includes(step.id)) continue;

    if (step.type === "serviceGate") {
      const approvedPoints = serviceSummary?.totals?.approvedPoints || 0;
      const requiredPoints = step.requiredPointsMin || 0;
      
      if (approvedPoints < requiredPoints) {
        missing.push({
          type: "service",
          label: `Service Required: ${step.requiredTrappers}`,
          description: `Reach Trappers Brigade status ${step.requiredTrappers} (minimum ${requiredPoints} points).`,
          buttonLabel: "Go to Service Tracker",
          buttonHref: "/service-tracker",
          step
        });
      }
    } else if (step.type === "proofUpload") {
      missing.push({
        type: "proof_upload",
        label: `Upload proof for: ${step.label}`,
        description: step.label,
        buttonLabel: "Open Step",
        buttonHref: `/trail/${mapKey}?openStep=${step.id}`,
        step
      });
    } else if (step.type === "check") {
      missing.push({
        type: "check",
        label: `Complete: ${step.label}`,
        description: step.label,
        buttonLabel: "Open Step",
        buttonHref: `/trail/${mapKey}?openStep=${step.id}`,
        step
      });
    }
  }

  return missing;
}
