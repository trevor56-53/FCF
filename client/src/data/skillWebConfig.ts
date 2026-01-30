export interface SkillConfig {
  id: string;
  name: string;
  shortName: string;
  category: "combat" | "outdoor" | "craft" | "knowledge" | "service" | "trade";
  description: string;
  targetPoints: number;
}

export interface RequirementConfig {
  id: string;
  title: string;
  points: number;
  category: string;
  description?: string;
}

export interface LinkConfig {
  skillId: string;
  requirementId: string;
}

export const CATEGORY_COLORS: Record<string, { primary: string; glow: string; bg: string }> = {
  combat: { primary: "#ef4444", glow: "rgba(239,68,68,0.6)", bg: "rgba(239,68,68,0.15)" },
  outdoor: { primary: "#22c55e", glow: "rgba(34,197,94,0.6)", bg: "rgba(34,197,94,0.15)" },
  craft: { primary: "#8b5cf6", glow: "rgba(139,92,246,0.6)", bg: "rgba(139,92,246,0.15)" },
  knowledge: { primary: "#3b82f6", glow: "rgba(59,130,246,0.6)", bg: "rgba(59,130,246,0.15)" },
  service: { primary: "#f59e0b", glow: "rgba(245,158,11,0.6)", bg: "rgba(245,158,11,0.15)" },
  trade: { primary: "#06b6d4", glow: "rgba(6,182,212,0.6)", bg: "rgba(6,182,212,0.15)" },
};

export const skills: SkillConfig[] = [
  { id: "archer", name: "Frontier Archer", shortName: "Archer", category: "combat", description: "Master the bow and arrow through marksmanship and craftsmanship.", targetPoints: 15 },
  { id: "rifleman", name: "Frontier Rifleman", shortName: "Rifleman", category: "combat", description: "Develop firearm safety and marksmanship skills.", targetPoints: 15 },
  { id: "soldier", name: "Frontier Soldier", shortName: "Soldier", category: "combat", description: "Learn military history and tactical skills.", targetPoints: 15 },
  { id: "hunter", name: "Frontier Hunter", shortName: "Hunter", category: "outdoor", description: "Master tracking, stalking, and ethical hunting.", targetPoints: 15 },
  { id: "trekker", name: "Frontier Trekker", shortName: "Trekker", category: "outdoor", description: "Navigate wilderness and survive in the outdoors.", targetPoints: 15 },
  { id: "hawkman", name: "Frontier Hawkman", shortName: "Hawkman", category: "outdoor", description: "Learn falconry and bird identification.", targetPoints: 15 },
  { id: "knifeman", name: "Frontier Knifeman", shortName: "Knifeman", category: "craft", description: "Master knife skills and blade craftsmanship.", targetPoints: 15 },
  { id: "carpenter", name: "Frontier Carpenter", shortName: "Carpenter", category: "craft", description: "Build with wood using traditional techniques.", targetPoints: 15 },
  { id: "blacksmith", name: "Frontier Blacksmith", shortName: "Blacksmith", category: "craft", description: "Forge metal using fire and hammer.", targetPoints: 15 },
  { id: "skinner", name: "Frontier Skinner", shortName: "Skinner", category: "craft", description: "Work with leather and hides.", targetPoints: 15 },
  { id: "cook", name: "Frontier Cook", shortName: "Cook", category: "trade", description: "Prepare food using frontier methods.", targetPoints: 15 },
  { id: "tradesman", name: "Frontier Tradesman", shortName: "Tradesman", category: "trade", description: "Learn frontier commerce and bartering.", targetPoints: 15 },
  { id: "tribesman", name: "Frontier Tribesman", shortName: "Tribesman", category: "knowledge", description: "Study Native American history and culture.", targetPoints: 15 },
  { id: "scrivener", name: "Frontier Scrivener", shortName: "Scrivener", category: "knowledge", description: "Master writing and documentation skills.", targetPoints: 15 },
  { id: "preacher", name: "Frontier Preacher", shortName: "Preacher", category: "service", description: "Develop spiritual leadership and ministry.", targetPoints: 15 },
  { id: "musician", name: "Frontier Musician", shortName: "Musician", category: "service", description: "Learn traditional music and instruments.", targetPoints: 15 },
];

export const requirements: RequirementConfig[] = [
  { id: "bow-id", title: "Bow & Arrow Identification", points: 1, category: "Knowledge", description: "Identify different types of bows and arrows and their parts." },
  { id: "bow-care", title: "Bow Stringing & Care", points: 1, category: "Maintenance", description: "Demonstrate how to properly string a bow and maintain it." },
  { id: "target-20", title: "Target Shooting (20 yards)", points: 2, category: "Marksmanship", description: "Demonstrate proficiency at 20 yards." },
  { id: "target-30", title: "Target Shooting (30 yards)", points: 2, category: "Marksmanship", description: "Demonstrate proficiency at 30 yards." },
  { id: "target-3d", title: "3D Target Shooting", points: 2, category: "Marksmanship", description: "Shoot at a 3D animal target." },
  { id: "build-3d", title: "Build 3D Target", points: 3, category: "Craftsmanship", description: "Construct a 3D target for practice." },
  { id: "trad-bow", title: "Traditional Bow Build", points: 4, category: "Craftsmanship", description: "Build a traditional bow from a stave." },
  { id: "trad-arrow", title: "Traditional Arrow Build", points: 2, category: "Craftsmanship", description: "Build traditional arrows including fletching." },
  { id: "quiver-build", title: "Quiver Build", points: 2, category: "Craftsmanship", description: "Make a quiver from leather or hide." },
  { id: "arm-guard", title: "Finger Guard & Arm Guard", points: 1, category: "Craftsmanship", description: "Make a finger guard and arm guard." },
  { id: "archery-trail", title: "Archery Trail Walk", points: 2, category: "Activity", description: "Participate in an archery trail walk." },
  { id: "archery-comp", title: "Archery Competition or Hunt", points: 3, category: "Activity", description: "Participate in an organized competition or a legal hunt." },
  
  { id: "knife-safety", title: "Knife Safety & Care", points: 1, category: "Safety", description: "Demonstrate proper knife handling and maintenance." },
  { id: "knife-sharpen", title: "Knife Sharpening", points: 2, category: "Maintenance", description: "Sharpen a knife to working edge." },
  { id: "carving-basic", title: "Basic Carving", points: 2, category: "Craftsmanship", description: "Complete a basic carving project." },
  { id: "carving-adv", title: "Advanced Carving", points: 3, category: "Craftsmanship", description: "Complete an advanced carving project." },
  { id: "sheath-build", title: "Knife Sheath Build", points: 3, category: "Craftsmanship", description: "Build a leather knife sheath." },
  { id: "feather-stick", title: "Feather Stick Making", points: 1, category: "Bushcraft", description: "Create feather sticks for fire starting." },
  
  { id: "fire-safety", title: "Fire Safety", points: 1, category: "Safety", description: "Demonstrate fire safety principles." },
  { id: "match-fire", title: "Match Fire", points: 1, category: "Bushcraft", description: "Start a fire using matches." },
  { id: "flint-fire", title: "Flint & Steel Fire", points: 2, category: "Bushcraft", description: "Start a fire using flint and steel." },
  { id: "bow-drill", title: "Bow Drill Fire", points: 4, category: "Bushcraft", description: "Start a fire using a bow drill." },
  { id: "fire-cooking", title: "Fire Cooking", points: 2, category: "Cooking", description: "Cook a meal over an open fire." },
  
  { id: "shelter-build", title: "Shelter Building", points: 2, category: "Bushcraft", description: "Build an emergency shelter." },
  { id: "navigation", title: "Map & Compass Navigation", points: 2, category: "Navigation", description: "Navigate using map and compass." },
  { id: "first-aid", title: "First Aid Basics", points: 1, category: "Safety", description: "Demonstrate basic first aid skills." },
  { id: "rope-work", title: "Rope & Knot Work", points: 2, category: "Skills", description: "Tie essential knots and use rope." },
  { id: "water-purify", title: "Water Purification", points: 2, category: "Survival", description: "Purify water using various methods." },
  { id: "tracking", title: "Animal Tracking", points: 2, category: "Hunting", description: "Identify and follow animal tracks." },
  
  { id: "leather-basics", title: "Leather Basics", points: 2, category: "Craftsmanship", description: "Learn basic leather working techniques." },
  { id: "leather-tools", title: "Leather Tool Use", points: 1, category: "Tools", description: "Properly use leather working tools." },
  { id: "belt-build", title: "Belt Build", points: 2, category: "Craftsmanship", description: "Craft a leather belt." },
  { id: "pouch-build", title: "Pouch Build", points: 2, category: "Craftsmanship", description: "Make a leather pouch." },
  { id: "moccasins", title: "Moccasin Build", points: 4, category: "Craftsmanship", description: "Build traditional moccasins." },
  
  { id: "outdoor-cooking", title: "Outdoor Cooking", points: 2, category: "Cooking", description: "Cook outdoors using various methods." },
  { id: "camp-bread", title: "Camp Bread", points: 2, category: "Cooking", description: "Bake bread in camp." },
  { id: "dutch-oven", title: "Dutch Oven Cooking", points: 2, category: "Cooking", description: "Use a dutch oven effectively." },
  
  { id: "wood-id", title: "Wood Identification", points: 1, category: "Knowledge", description: "Identify different types of wood." },
  { id: "wood-project", title: "Wood Project", points: 3, category: "Craftsmanship", description: "Complete a woodworking project." },
  
  { id: "tribal-research", title: "Tribal Research", points: 2, category: "Knowledge", description: "Research a Native American tribe." },
  { id: "tribal-outfit", title: "Tribal Outfit", points: 3, category: "Craftsmanship", description: "Create a period-appropriate outfit." },
  
  { id: "devotion", title: "Devotion Preparation", points: 1, category: "Faith", description: "Prepare and share a devotional." },
  { id: "service-project", title: "Service Project", points: 3, category: "Service", description: "Lead or participate in a service project." },
];

export const links: LinkConfig[] = [
  { skillId: "archer", requirementId: "bow-id" },
  { skillId: "archer", requirementId: "bow-care" },
  { skillId: "archer", requirementId: "target-20" },
  { skillId: "archer", requirementId: "target-30" },
  { skillId: "archer", requirementId: "target-3d" },
  { skillId: "archer", requirementId: "build-3d" },
  { skillId: "archer", requirementId: "trad-bow" },
  { skillId: "archer", requirementId: "trad-arrow" },
  { skillId: "archer", requirementId: "quiver-build" },
  { skillId: "archer", requirementId: "arm-guard" },
  { skillId: "archer", requirementId: "archery-trail" },
  { skillId: "archer", requirementId: "archery-comp" },
  
  { skillId: "skinner", requirementId: "quiver-build" },
  { skillId: "skinner", requirementId: "arm-guard" },
  { skillId: "skinner", requirementId: "leather-basics" },
  { skillId: "skinner", requirementId: "leather-tools" },
  { skillId: "skinner", requirementId: "belt-build" },
  { skillId: "skinner", requirementId: "pouch-build" },
  { skillId: "skinner", requirementId: "sheath-build" },
  { skillId: "skinner", requirementId: "moccasins" },
  { skillId: "skinner", requirementId: "knife-safety" },
  
  { skillId: "knifeman", requirementId: "knife-safety" },
  { skillId: "knifeman", requirementId: "knife-sharpen" },
  { skillId: "knifeman", requirementId: "carving-basic" },
  { skillId: "knifeman", requirementId: "carving-adv" },
  { skillId: "knifeman", requirementId: "sheath-build" },
  { skillId: "knifeman", requirementId: "feather-stick" },
  { skillId: "knifeman", requirementId: "wood-id" },
  
  { skillId: "trekker", requirementId: "shelter-build" },
  { skillId: "trekker", requirementId: "navigation" },
  { skillId: "trekker", requirementId: "first-aid" },
  { skillId: "trekker", requirementId: "rope-work" },
  { skillId: "trekker", requirementId: "water-purify" },
  { skillId: "trekker", requirementId: "fire-safety" },
  { skillId: "trekker", requirementId: "match-fire" },
  { skillId: "trekker", requirementId: "archery-trail" },
  
  { skillId: "hunter", requirementId: "tracking" },
  { skillId: "hunter", requirementId: "shelter-build" },
  { skillId: "hunter", requirementId: "navigation" },
  { skillId: "hunter", requirementId: "first-aid" },
  { skillId: "hunter", requirementId: "fire-cooking" },
  { skillId: "hunter", requirementId: "knife-safety" },
  
  { skillId: "cook", requirementId: "fire-safety" },
  { skillId: "cook", requirementId: "fire-cooking" },
  { skillId: "cook", requirementId: "outdoor-cooking" },
  { skillId: "cook", requirementId: "camp-bread" },
  { skillId: "cook", requirementId: "dutch-oven" },
  { skillId: "cook", requirementId: "knife-safety" },
  
  { skillId: "carpenter", requirementId: "wood-id" },
  { skillId: "carpenter", requirementId: "wood-project" },
  { skillId: "carpenter", requirementId: "knife-safety" },
  { skillId: "carpenter", requirementId: "carving-basic" },
  { skillId: "carpenter", requirementId: "rope-work" },
  
  { skillId: "tribesman", requirementId: "tribal-research" },
  { skillId: "tribesman", requirementId: "tribal-outfit" },
  { skillId: "tribesman", requirementId: "shelter-build" },
  { skillId: "tribesman", requirementId: "fire-cooking" },
  { skillId: "tribesman", requirementId: "devotion" },
  
  { skillId: "preacher", requirementId: "devotion" },
  { skillId: "preacher", requirementId: "service-project" },
  { skillId: "preacher", requirementId: "first-aid" },
  
  { skillId: "soldier", requirementId: "first-aid" },
  { skillId: "soldier", requirementId: "navigation" },
  { skillId: "soldier", requirementId: "rope-work" },
  { skillId: "soldier", requirementId: "shelter-build" },
  
  { skillId: "blacksmith", requirementId: "fire-safety" },
  { skillId: "blacksmith", requirementId: "knife-sharpen" },
];

export function getLinksForSkill(skillId: string): LinkConfig[] {
  return links.filter(l => l.skillId === skillId);
}

export function getLinksForRequirement(reqId: string): LinkConfig[] {
  return links.filter(l => l.requirementId === reqId);
}

export function getRequirementsForSkill(skillId: string): RequirementConfig[] {
  const reqIds = getLinksForSkill(skillId).map(l => l.requirementId);
  return requirements.filter(r => reqIds.includes(r.id));
}

export function getSkillsForRequirement(reqId: string): SkillConfig[] {
  const skillIds = getLinksForRequirement(reqId).map(l => l.skillId);
  return skills.filter(s => skillIds.includes(s.id));
}

export function isSharedRequirement(reqId: string): boolean {
  return getLinksForRequirement(reqId).length > 1;
}

export function getSharedRequirements(): RequirementConfig[] {
  return requirements.filter(r => isSharedRequirement(r.id));
}

export function computeSkillProgress(skillId: string, completedIds: string[]): { current: number; target: number; isEarned: boolean } {
  const skill = skills.find(s => s.id === skillId);
  if (!skill) return { current: 0, target: 15, isEarned: false };
  
  const reqs = getRequirementsForSkill(skillId);
  let current = 0;
  reqs.forEach(r => {
    if (completedIds.includes(r.id)) {
      current += r.points;
    }
  });
  
  return {
    current,
    target: skill.targetPoints,
    isEarned: current >= skill.targetPoints
  };
}
