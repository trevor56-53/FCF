export interface SkillWebSkill {
  id: string;
  name: string;
  description?: string;
  targetPoints: number;
  colorTags?: string[];
}

export interface SkillWebRequirement {
  id: string;
  title: string;
  points: number;
  category: "builder" | "shooter" | "field" | "knowledge" | "maintenance" | "activity";
  notes?: string;
}

export interface SkillRequirementMapping {
  skillId: string;
  requirementId: string;
}

export const CATEGORY_COLORS: Record<string, { bg: string; border: string; text: string }> = {
  builder: { bg: "#7c3aed", border: "#8b5cf6", text: "#e9d5ff" },
  shooter: { bg: "#dc2626", border: "#ef4444", text: "#fecaca" },
  field: { bg: "#16a34a", border: "#22c55e", text: "#bbf7d0" },
  knowledge: { bg: "#2563eb", border: "#3b82f6", text: "#bfdbfe" },
  maintenance: { bg: "#ca8a04", border: "#eab308", text: "#fef08a" },
  activity: { bg: "#0891b2", border: "#06b6d4", text: "#a5f3fc" },
};

export const skills: SkillWebSkill[] = [
  {
    id: "bow-arrow",
    name: "Bow & Arrow",
    description: "Master the art of archery through building, shooting, and field activities.",
    targetPoints: 15,
    colorTags: ["shooter", "builder", "field"]
  },
  {
    id: "leathercraft",
    name: "Leathercraft",
    description: "Learn to work with leather to create useful frontier gear.",
    targetPoints: 15,
    colorTags: ["builder"]
  },
  {
    id: "trekking",
    name: "Trekking",
    description: "Develop skills for wilderness travel and navigation.",
    targetPoints: 15,
    colorTags: ["field", "activity"]
  },
  {
    id: "knife-work",
    name: "Knife Work",
    description: "Master knife skills for crafting and wilderness survival.",
    targetPoints: 15,
    colorTags: ["builder", "maintenance"]
  },
  {
    id: "fire-craft",
    name: "Fire Craft",
    description: "Learn the essential skill of fire building and maintenance.",
    targetPoints: 15,
    colorTags: ["field", "knowledge"]
  }
];

export const requirements: SkillWebRequirement[] = [
  { id: "bow-id", title: "Bow & Arrow Identification", points: 1, category: "knowledge" },
  { id: "bow-care", title: "Bow Stringing & Care", points: 1, category: "maintenance" },
  { id: "target-20", title: "Target Shooting (20 yards)", points: 2, category: "shooter" },
  { id: "target-30", title: "Target Shooting (30 yards)", points: 2, category: "shooter" },
  { id: "target-3d", title: "3D Target Shooting", points: 2, category: "shooter" },
  { id: "build-3d", title: "Build 3D Target", points: 3, category: "builder" },
  { id: "trad-bow", title: "Traditional Bow Build", points: 4, category: "builder" },
  { id: "trad-arrow", title: "Traditional Arrow Build", points: 2, category: "builder" },
  { id: "quiver", title: "Quiver Build", points: 2, category: "builder", notes: "Shared with Leathercraft" },
  { id: "guards", title: "Finger Guard & Arm Guard", points: 1, category: "builder", notes: "Shared with Leathercraft" },
  { id: "trail-walk", title: "Archery Trail Walk", points: 2, category: "field", notes: "Shared with Trekking" },
  { id: "competition", title: "Archery Competition or Hunt", points: 3, category: "activity" },
  
  { id: "leather-basics", title: "Leather Basics", points: 2, category: "knowledge" },
  { id: "leather-tools", title: "Leather Tool Use", points: 1, category: "maintenance" },
  { id: "belt-build", title: "Belt Build", points: 2, category: "builder" },
  { id: "pouch-build", title: "Pouch Build", points: 2, category: "builder" },
  { id: "sheath-build", title: "Knife Sheath Build", points: 3, category: "builder", notes: "Shared with Knife Work" },
  { id: "moccasins", title: "Moccasin Build", points: 4, category: "builder" },
  
  { id: "map-compass", title: "Map & Compass Navigation", points: 2, category: "knowledge" },
  { id: "trail-marking", title: "Trail Marking", points: 1, category: "field" },
  { id: "day-hike", title: "Day Hike (5+ miles)", points: 2, category: "activity" },
  { id: "overnight-trek", title: "Overnight Trek", points: 3, category: "activity" },
  { id: "weather-reading", title: "Weather Reading", points: 1, category: "knowledge" },
  { id: "shelter-build", title: "Emergency Shelter Build", points: 3, category: "builder", notes: "Shared with Fire Craft" },
  { id: "water-finding", title: "Water Finding & Purification", points: 2, category: "field" },
  
  { id: "knife-safety", title: "Knife Safety & Care", points: 1, category: "maintenance" },
  { id: "knife-sharpen", title: "Knife Sharpening", points: 2, category: "maintenance" },
  { id: "carving-basic", title: "Basic Carving", points: 2, category: "builder" },
  { id: "carving-adv", title: "Advanced Carving Project", points: 3, category: "builder" },
  { id: "feather-stick", title: "Feather Stick Making", points: 1, category: "field", notes: "Shared with Fire Craft" },
  { id: "trap-trigger", title: "Trap Trigger Carving", points: 2, category: "builder" },
  
  { id: "fire-safety", title: "Fire Safety", points: 1, category: "knowledge" },
  { id: "match-fire", title: "Match Fire", points: 1, category: "field" },
  { id: "flint-steel", title: "Flint & Steel Fire", points: 2, category: "field" },
  { id: "bow-drill", title: "Bow Drill Fire", points: 4, category: "field" },
  { id: "fire-types", title: "Fire Types & Uses", points: 2, category: "knowledge" },
  { id: "fire-cooking", title: "Fire Cooking", points: 2, category: "activity" },
  { id: "char-cloth", title: "Char Cloth Making", points: 1, category: "builder" },
];

export const skillRequirementMappings: SkillRequirementMapping[] = [
  { skillId: "bow-arrow", requirementId: "bow-id" },
  { skillId: "bow-arrow", requirementId: "bow-care" },
  { skillId: "bow-arrow", requirementId: "target-20" },
  { skillId: "bow-arrow", requirementId: "target-30" },
  { skillId: "bow-arrow", requirementId: "target-3d" },
  { skillId: "bow-arrow", requirementId: "build-3d" },
  { skillId: "bow-arrow", requirementId: "trad-bow" },
  { skillId: "bow-arrow", requirementId: "trad-arrow" },
  { skillId: "bow-arrow", requirementId: "quiver" },
  { skillId: "bow-arrow", requirementId: "guards" },
  { skillId: "bow-arrow", requirementId: "trail-walk" },
  { skillId: "bow-arrow", requirementId: "competition" },
  
  { skillId: "leathercraft", requirementId: "leather-basics" },
  { skillId: "leathercraft", requirementId: "leather-tools" },
  { skillId: "leathercraft", requirementId: "belt-build" },
  { skillId: "leathercraft", requirementId: "pouch-build" },
  { skillId: "leathercraft", requirementId: "sheath-build" },
  { skillId: "leathercraft", requirementId: "moccasins" },
  { skillId: "leathercraft", requirementId: "quiver" },
  { skillId: "leathercraft", requirementId: "guards" },
  
  { skillId: "trekking", requirementId: "map-compass" },
  { skillId: "trekking", requirementId: "trail-marking" },
  { skillId: "trekking", requirementId: "day-hike" },
  { skillId: "trekking", requirementId: "overnight-trek" },
  { skillId: "trekking", requirementId: "weather-reading" },
  { skillId: "trekking", requirementId: "shelter-build" },
  { skillId: "trekking", requirementId: "water-finding" },
  { skillId: "trekking", requirementId: "trail-walk" },
  
  { skillId: "knife-work", requirementId: "knife-safety" },
  { skillId: "knife-work", requirementId: "knife-sharpen" },
  { skillId: "knife-work", requirementId: "carving-basic" },
  { skillId: "knife-work", requirementId: "carving-adv" },
  { skillId: "knife-work", requirementId: "feather-stick" },
  { skillId: "knife-work", requirementId: "trap-trigger" },
  { skillId: "knife-work", requirementId: "sheath-build" },
  
  { skillId: "fire-craft", requirementId: "fire-safety" },
  { skillId: "fire-craft", requirementId: "match-fire" },
  { skillId: "fire-craft", requirementId: "flint-steel" },
  { skillId: "fire-craft", requirementId: "bow-drill" },
  { skillId: "fire-craft", requirementId: "fire-types" },
  { skillId: "fire-craft", requirementId: "fire-cooking" },
  { skillId: "fire-craft", requirementId: "char-cloth" },
  { skillId: "fire-craft", requirementId: "shelter-build" },
  { skillId: "fire-craft", requirementId: "feather-stick" },
];

export function getSkillsForRequirement(requirementId: string): string[] {
  return skillRequirementMappings
    .filter(m => m.requirementId === requirementId)
    .map(m => m.skillId);
}

export function getRequirementsForSkill(skillId: string): string[] {
  return skillRequirementMappings
    .filter(m => m.skillId === skillId)
    .map(m => m.requirementId);
}

export function isSharedRequirement(requirementId: string): boolean {
  return getSkillsForRequirement(requirementId).length > 1;
}

export function computeSkillProgress(
  skillId: string,
  completedRequirementIds: string[]
): { current: number; target: number; isEarned: boolean } {
  const skill = skills.find(s => s.id === skillId);
  if (!skill) return { current: 0, target: 15, isEarned: false };
  
  const linkedReqs = getRequirementsForSkill(skillId);
  let points = 0;
  
  for (const reqId of linkedReqs) {
    if (completedRequirementIds.includes(reqId)) {
      const req = requirements.find(r => r.id === reqId);
      if (req) points += req.points;
    }
  }
  
  return {
    current: points,
    target: skill.targetPoints,
    isEarned: points >= skill.targetPoints
  };
}

export function getAllAffectedSkills(requirementId: string): SkillWebSkill[] {
  const skillIds = getSkillsForRequirement(requirementId);
  return skills.filter(s => skillIds.includes(s.id));
}
