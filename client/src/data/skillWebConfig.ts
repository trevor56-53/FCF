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

export const CATEGORY_LABELS: Record<string, string> = {
  combat: "Weapons & Tools",
  outdoor: "Field & Survival", 
  craft: "Craft & Trade",
  knowledge: "Knowledge & History",
  service: "Faith & Communication",
  trade: "Trade & Commerce",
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
  // ===== ARCHERY REQUIREMENTS =====
  { id: "bow-id", title: "Bow & Arrow Identification", points: 1, category: "Knowledge", description: "Identify types of bows and their parts." },
  { id: "bow-care", title: "Bow Stringing & Care", points: 1, category: "Maintenance", description: "String and maintain a bow properly." },
  { id: "bow-history", title: "Bow History", points: 1, category: "Knowledge", description: "Learn the history of archery." },
  { id: "target-10", title: "Target Shooting (10 yards)", points: 1, category: "Marksmanship", description: "Proficiency at 10 yards." },
  { id: "target-20", title: "Target Shooting (20 yards)", points: 2, category: "Marksmanship", description: "Proficiency at 20 yards." },
  { id: "target-30", title: "Target Shooting (30 yards)", points: 2, category: "Marksmanship", description: "Proficiency at 30 yards." },
  { id: "target-40", title: "Target Shooting (40 yards)", points: 3, category: "Marksmanship", description: "Proficiency at 40 yards." },
  { id: "target-3d", title: "3D Target Shooting", points: 2, category: "Marksmanship", description: "Shoot at 3D animal targets." },
  { id: "build-3d", title: "Build 3D Target", points: 3, category: "Craftsmanship", description: "Construct a 3D target." },
  { id: "trad-bow", title: "Traditional Bow Build", points: 4, category: "Craftsmanship", description: "Build a traditional bow." },
  { id: "trad-arrow", title: "Traditional Arrow Build", points: 2, category: "Craftsmanship", description: "Build traditional arrows." },
  { id: "quiver-build", title: "Quiver Build", points: 2, category: "Craftsmanship", description: "Make a quiver." },
  { id: "arm-guard", title: "Arm Guard & Finger Tab", points: 1, category: "Craftsmanship", description: "Make protective gear." },
  { id: "archery-trail", title: "Archery Trail Walk", points: 2, category: "Activity", description: "Complete an archery trail." },
  { id: "archery-comp", title: "Archery Competition", points: 3, category: "Activity", description: "Compete in archery event." },
  { id: "bow-hunting", title: "Bow Hunting Basics", points: 2, category: "Hunting", description: "Learn bow hunting ethics." },

  // ===== RIFLEMAN REQUIREMENTS =====
  { id: "gun-safety", title: "Firearm Safety", points: 1, category: "Safety", description: "Demonstrate firearm safety." },
  { id: "gun-types", title: "Firearm Types", points: 1, category: "Knowledge", description: "Identify firearm types." },
  { id: "gun-care", title: "Firearm Maintenance", points: 1, category: "Maintenance", description: "Clean and maintain firearms." },
  { id: "gun-history", title: "Firearm History", points: 1, category: "Knowledge", description: "Learn firearm history." },
  { id: "rifle-25", title: "Rifle Target (25 yards)", points: 2, category: "Marksmanship", description: "Proficiency at 25 yards." },
  { id: "rifle-50", title: "Rifle Target (50 yards)", points: 2, category: "Marksmanship", description: "Proficiency at 50 yards." },
  { id: "rifle-100", title: "Rifle Target (100 yards)", points: 3, category: "Marksmanship", description: "Proficiency at 100 yards." },
  { id: "blackpowder", title: "Black Powder Shooting", points: 3, category: "Marksmanship", description: "Use black powder firearms." },
  { id: "shooting-positions", title: "Shooting Positions", points: 2, category: "Marksmanship", description: "Master shooting positions." },
  { id: "shooting-comp", title: "Shooting Competition", points: 3, category: "Activity", description: "Compete in shooting event." },

  // ===== SOLDIER REQUIREMENTS =====
  { id: "military-history", title: "Military History", points: 2, category: "Knowledge", description: "Study American military history." },
  { id: "flag-etiquette", title: "Flag Etiquette", points: 1, category: "Knowledge", description: "Learn proper flag handling." },
  { id: "first-aid", title: "First Aid Basics", points: 1, category: "Safety", description: "Basic first aid skills." },
  { id: "first-aid-adv", title: "Advanced First Aid", points: 2, category: "Safety", description: "Advanced medical training." },
  { id: "map-compass", title: "Map & Compass", points: 2, category: "Navigation", description: "Navigate with map and compass." },
  { id: "orienteering", title: "Orienteering Course", points: 2, category: "Navigation", description: "Complete orienteering course." },
  { id: "rope-work", title: "Rope & Knot Work", points: 2, category: "Skills", description: "Tie essential knots." },
  { id: "shelter-build", title: "Shelter Building", points: 2, category: "Bushcraft", description: "Build emergency shelter." },
  { id: "camouflage", title: "Camouflage & Concealment", points: 2, category: "Skills", description: "Learn concealment techniques." },
  { id: "signaling", title: "Signaling Methods", points: 2, category: "Communication", description: "Learn emergency signals." },

  // ===== HUNTER REQUIREMENTS =====
  { id: "tracking", title: "Animal Tracking", points: 2, category: "Hunting", description: "Track animals in the wild." },
  { id: "game-id", title: "Game Identification", points: 1, category: "Knowledge", description: "Identify game animals." },
  { id: "hunting-ethics", title: "Hunting Ethics", points: 1, category: "Knowledge", description: "Learn ethical hunting." },
  { id: "hunting-laws", title: "Hunting Laws", points: 1, category: "Knowledge", description: "Know hunting regulations." },
  { id: "stalking", title: "Stalking Techniques", points: 2, category: "Hunting", description: "Master stalking skills." },
  { id: "blinds-stands", title: "Blinds & Stands", points: 2, category: "Hunting", description: "Use hunting blinds." },
  { id: "game-calls", title: "Game Calls", points: 2, category: "Hunting", description: "Use game calls." },
  { id: "field-dressing", title: "Field Dressing", points: 3, category: "Processing", description: "Field dress game." },
  { id: "hunting-trip", title: "Hunting Trip", points: 3, category: "Activity", description: "Complete a hunt." },

  // ===== TREKKER REQUIREMENTS =====
  { id: "navigation", title: "Land Navigation", points: 2, category: "Navigation", description: "Navigate using map and compass." },
  { id: "water-purify", title: "Water Purification", points: 2, category: "Survival", description: "Purify water." },
  { id: "fire-safety", title: "Fire Safety", points: 1, category: "Safety", description: "Fire safety principles." },
  { id: "match-fire", title: "Match Fire", points: 1, category: "Bushcraft", description: "Start fire with matches." },
  { id: "flint-fire", title: "Flint & Steel Fire", points: 2, category: "Bushcraft", description: "Start fire with flint." },
  { id: "bow-drill", title: "Bow Drill Fire", points: 4, category: "Bushcraft", description: "Start fire with bow drill." },
  { id: "fire-types", title: "Fire Types", points: 1, category: "Bushcraft", description: "Build different fires." },
  { id: "weather-signs", title: "Weather Signs", points: 1, category: "Knowledge", description: "Predict weather." },
  { id: "plant-id", title: "Plant Identification", points: 2, category: "Knowledge", description: "Identify edible plants." },
  { id: "night-hike", title: "Night Hiking", points: 2, category: "Activity", description: "Complete night hike." },
  { id: "overnight-trek", title: "Overnight Trek", points: 3, category: "Activity", description: "Complete overnight trek." },

  // ===== HAWKMAN REQUIREMENTS =====
  { id: "bird-id", title: "Bird Identification", points: 2, category: "Knowledge", description: "Identify bird species." },
  { id: "raptor-id", title: "Raptor Identification", points: 2, category: "Knowledge", description: "Identify raptors." },
  { id: "bird-calls", title: "Bird Calls", points: 2, category: "Knowledge", description: "Recognize bird calls." },
  { id: "falconry-history", title: "Falconry History", points: 1, category: "Knowledge", description: "Learn falconry history." },
  { id: "falconry-laws", title: "Falconry Laws", points: 1, category: "Knowledge", description: "Know falconry regulations." },
  { id: "bird-habitat", title: "Bird Habitat Study", points: 2, category: "Knowledge", description: "Study bird habitats." },
  { id: "birding-trip", title: "Birding Trip", points: 2, category: "Activity", description: "Complete birding trip." },
  { id: "bird-feeder", title: "Build Bird Feeder", points: 2, category: "Craftsmanship", description: "Build a bird feeder." },
  { id: "bird-house", title: "Build Bird House", points: 3, category: "Craftsmanship", description: "Build a bird house." },

  // ===== KNIFEMAN REQUIREMENTS =====
  { id: "knife-safety", title: "Knife Safety", points: 1, category: "Safety", description: "Safe knife handling." },
  { id: "knife-types", title: "Knife Types", points: 1, category: "Knowledge", description: "Identify knife types." },
  { id: "knife-sharpen", title: "Knife Sharpening", points: 2, category: "Maintenance", description: "Sharpen a blade." },
  { id: "feather-stick", title: "Feather Stick Making", points: 1, category: "Bushcraft", description: "Make feather sticks." },
  { id: "carving-basic", title: "Basic Carving", points: 2, category: "Craftsmanship", description: "Basic carving project." },
  { id: "carving-adv", title: "Advanced Carving", points: 3, category: "Craftsmanship", description: "Advanced carving project." },
  { id: "carving-spoon", title: "Spoon Carving", points: 2, category: "Craftsmanship", description: "Carve a spoon." },
  { id: "sheath-build", title: "Knife Sheath Build", points: 3, category: "Craftsmanship", description: "Build a knife sheath." },
  { id: "knife-handle", title: "Knife Handle", points: 3, category: "Craftsmanship", description: "Make a knife handle." },
  { id: "throwing-knife", title: "Knife Throwing", points: 2, category: "Skills", description: "Learn knife throwing." },

  // ===== CARPENTER REQUIREMENTS =====
  { id: "wood-id", title: "Wood Identification", points: 1, category: "Knowledge", description: "Identify wood types." },
  { id: "wood-tools", title: "Woodworking Tools", points: 1, category: "Knowledge", description: "Identify hand tools." },
  { id: "wood-safety", title: "Woodworking Safety", points: 1, category: "Safety", description: "Safe tool use." },
  { id: "wood-joints", title: "Wood Joints", points: 2, category: "Skills", description: "Create wood joints." },
  { id: "wood-project-sm", title: "Small Wood Project", points: 2, category: "Craftsmanship", description: "Complete small project." },
  { id: "wood-project-lg", title: "Large Wood Project", points: 4, category: "Craftsmanship", description: "Complete large project." },
  { id: "wood-finish", title: "Wood Finishing", points: 2, category: "Skills", description: "Finish wood properly." },
  { id: "log-cabin-model", title: "Log Cabin Model", points: 3, category: "Craftsmanship", description: "Build cabin model." },

  // ===== BLACKSMITH REQUIREMENTS =====
  { id: "forge-safety", title: "Forge Safety", points: 1, category: "Safety", description: "Safe forge operation." },
  { id: "forge-fire", title: "Forge Fire Building", points: 2, category: "Skills", description: "Build a forge fire." },
  { id: "metal-types", title: "Metal Types", points: 1, category: "Knowledge", description: "Identify metals." },
  { id: "smithing-history", title: "Blacksmithing History", points: 1, category: "Knowledge", description: "Learn smithing history." },
  { id: "basic-forging", title: "Basic Forging", points: 2, category: "Skills", description: "Basic hammer work." },
  { id: "forge-hook", title: "Forge a Hook", points: 2, category: "Craftsmanship", description: "Forge a simple hook." },
  { id: "forge-nail", title: "Forge Nails", points: 2, category: "Craftsmanship", description: "Forge iron nails." },
  { id: "forge-knife", title: "Forge a Knife", points: 4, category: "Craftsmanship", description: "Forge a knife blade." },
  { id: "heat-treating", title: "Heat Treating", points: 2, category: "Skills", description: "Harden and temper." },

  // ===== SKINNER REQUIREMENTS =====
  { id: "leather-basics", title: "Leather Basics", points: 2, category: "Craftsmanship", description: "Basic leatherwork." },
  { id: "leather-tools", title: "Leather Tool Use", points: 1, category: "Tools", description: "Use leather tools." },
  { id: "leather-types", title: "Leather Types", points: 1, category: "Knowledge", description: "Identify leather types." },
  { id: "belt-build", title: "Belt Build", points: 2, category: "Craftsmanship", description: "Craft a leather belt." },
  { id: "pouch-build", title: "Pouch Build", points: 2, category: "Craftsmanship", description: "Make a leather pouch." },
  { id: "wallet-build", title: "Wallet Build", points: 2, category: "Craftsmanship", description: "Make a wallet." },
  { id: "moccasins", title: "Moccasin Build", points: 4, category: "Craftsmanship", description: "Build moccasins." },
  { id: "hide-tanning", title: "Hide Tanning", points: 3, category: "Processing", description: "Tan a hide." },
  { id: "leather-stamp", title: "Leather Stamping", points: 2, category: "Skills", description: "Stamp leather designs." },

  // ===== COOK REQUIREMENTS =====
  { id: "fire-cooking", title: "Fire Cooking Basics", points: 2, category: "Cooking", description: "Cook over open fire." },
  { id: "outdoor-cooking", title: "Outdoor Cooking", points: 2, category: "Cooking", description: "Various outdoor methods." },
  { id: "camp-bread", title: "Camp Bread", points: 2, category: "Cooking", description: "Bake bread in camp." },
  { id: "dutch-oven", title: "Dutch Oven Cooking", points: 2, category: "Cooking", description: "Use a dutch oven." },
  { id: "jerky-making", title: "Jerky Making", points: 2, category: "Cooking", description: "Make jerky." },
  { id: "food-preservation", title: "Food Preservation", points: 2, category: "Knowledge", description: "Preserve food." },
  { id: "trail-meals", title: "Trail Meals", points: 2, category: "Cooking", description: "Plan trail meals." },
  { id: "camp-feast", title: "Camp Feast", points: 3, category: "Activity", description: "Prepare feast for group." },

  // ===== TRADESMAN REQUIREMENTS =====
  { id: "trade-history", title: "Trade History", points: 2, category: "Knowledge", description: "Frontier trade history." },
  { id: "bartering", title: "Bartering Skills", points: 2, category: "Skills", description: "Learn bartering." },
  { id: "trade-goods", title: "Trade Goods", points: 1, category: "Knowledge", description: "Identify trade goods." },
  { id: "fur-trade", title: "Fur Trade Study", points: 2, category: "Knowledge", description: "Study fur trade." },
  { id: "trade-routes", title: "Trade Routes", points: 2, category: "Knowledge", description: "Learn trade routes." },
  { id: "trade-demo", title: "Trade Demonstration", points: 3, category: "Activity", description: "Complete trade demo." },
  { id: "trade-booth", title: "Trade Booth Setup", points: 3, category: "Activity", description: "Set up trade booth." },

  // ===== TRIBESMAN REQUIREMENTS =====
  { id: "tribal-research", title: "Tribal Research", points: 2, category: "Knowledge", description: "Research a tribe." },
  { id: "tribal-outfit", title: "Tribal Outfit", points: 3, category: "Craftsmanship", description: "Create period outfit." },
  { id: "tribal-crafts", title: "Tribal Crafts", points: 2, category: "Craftsmanship", description: "Make tribal crafts." },
  { id: "tribal-history", title: "Native American History", points: 2, category: "Knowledge", description: "Study NA history." },
  { id: "tribal-games", title: "Tribal Games", points: 2, category: "Activity", description: "Play traditional games." },
  { id: "tribal-food", title: "Tribal Food", points: 2, category: "Cooking", description: "Prepare traditional food." },
  { id: "tribal-presentation", title: "Tribal Presentation", points: 3, category: "Activity", description: "Give presentation." },

  // ===== SCRIVENER REQUIREMENTS =====
  { id: "penmanship", title: "Penmanship", points: 1, category: "Skills", description: "Practice penmanship." },
  { id: "calligraphy", title: "Calligraphy Basics", points: 2, category: "Skills", description: "Learn calligraphy." },
  { id: "calligraphy-adv", title: "Advanced Calligraphy", points: 3, category: "Skills", description: "Master calligraphy." },
  { id: "journal-keeping", title: "Journal Keeping", points: 2, category: "Skills", description: "Keep a journal." },
  { id: "letter-writing", title: "Letter Writing", points: 1, category: "Skills", description: "Write formal letters." },
  { id: "document-create", title: "Document Creation", points: 2, category: "Craftsmanship", description: "Create documents." },
  { id: "quill-making", title: "Quill Making", points: 2, category: "Craftsmanship", description: "Make a quill pen." },
  { id: "paper-making", title: "Paper Making", points: 3, category: "Craftsmanship", description: "Make paper." },
  { id: "ink-making", title: "Ink Making", points: 2, category: "Craftsmanship", description: "Make ink." },

  // ===== PREACHER REQUIREMENTS =====
  { id: "devotion", title: "Devotion Preparation", points: 1, category: "Faith", description: "Prepare a devotional." },
  { id: "devotion-lead", title: "Lead Devotion", points: 2, category: "Faith", description: "Lead a devotional." },
  { id: "bible-study", title: "Bible Study", points: 2, category: "Faith", description: "Complete Bible study." },
  { id: "prayer-lead", title: "Lead Prayer", points: 1, category: "Faith", description: "Lead group prayer." },
  { id: "service-project", title: "Service Project", points: 3, category: "Service", description: "Lead service project." },
  { id: "testimony", title: "Share Testimony", points: 2, category: "Faith", description: "Share your testimony." },
  { id: "scripture-memory", title: "Scripture Memory", points: 2, category: "Faith", description: "Memorize scripture." },
  { id: "chaplain-assist", title: "Chaplain Assistant", points: 3, category: "Service", description: "Assist chaplain." },

  // ===== MUSICIAN REQUIREMENTS =====
  { id: "music-basics", title: "Music Basics", points: 1, category: "Knowledge", description: "Learn music theory." },
  { id: "instrument-id", title: "Instrument Identification", points: 1, category: "Knowledge", description: "Identify instruments." },
  { id: "instrument-play", title: "Play an Instrument", points: 2, category: "Skills", description: "Play an instrument." },
  { id: "song-leading", title: "Song Leading", points: 2, category: "Skills", description: "Lead group singing." },
  { id: "music-history", title: "Frontier Music History", points: 2, category: "Knowledge", description: "Study frontier music." },
  { id: "harmonica", title: "Harmonica Playing", points: 2, category: "Skills", description: "Play harmonica." },
  { id: "sing-solo", title: "Solo Performance", points: 2, category: "Activity", description: "Perform solo." },
  { id: "instrument-build", title: "Build Instrument", points: 4, category: "Craftsmanship", description: "Build an instrument." },
  { id: "campfire-songs", title: "Campfire Songs", points: 2, category: "Activity", description: "Lead campfire songs." },

  // ===== SHARED/CROSS-SKILL REQUIREMENTS =====
  { id: "tool-safety", title: "General Tool Safety", points: 1, category: "Safety", description: "Safe tool use." },
  { id: "camp-setup", title: "Camp Setup", points: 2, category: "Skills", description: "Set up camp properly." },
  { id: "trail-walk", title: "Trail Walk", points: 2, category: "Activity", description: "Complete a trail walk." },
  { id: "history-research", title: "Historical Research", points: 2, category: "Knowledge", description: "Research frontier history." },
  { id: "teaching-demo", title: "Teaching Demonstration", points: 3, category: "Service", description: "Teach a skill." },
  { id: "rendezvous-attend", title: "Rendezvous Attendance", points: 2, category: "Activity", description: "Attend a rendezvous." },
  { id: "fcf-history", title: "FCF History", points: 1, category: "Knowledge", description: "Learn FCF history." },
  { id: "leadership-role", title: "Leadership Role", points: 3, category: "Service", description: "Serve in leadership." },

  // ===== ADDITIONAL ARCHERY REQUIREMENTS =====
  { id: "recurve-basics", title: "Recurve Bow Basics", points: 2, category: "Marksmanship", description: "Master recurve bow." },
  { id: "longbow-basics", title: "Longbow Basics", points: 2, category: "Marksmanship", description: "Shoot with longbow." },
  { id: "arrow-fletching", title: "Arrow Fletching", points: 2, category: "Craftsmanship", description: "Fletch arrows." },
  { id: "field-archery", title: "Field Archery", points: 3, category: "Activity", description: "Complete field course." },

  // ===== ADDITIONAL RIFLEMAN REQUIREMENTS =====
  { id: "pistol-basics", title: "Pistol Basics", points: 2, category: "Marksmanship", description: "Handgun fundamentals." },
  { id: "shotgun-basics", title: "Shotgun Basics", points: 2, category: "Marksmanship", description: "Shotgun fundamentals." },
  { id: "ammo-types", title: "Ammunition Types", points: 1, category: "Knowledge", description: "Identify ammunition." },
  { id: "ballistics-basics", title: "Ballistics Basics", points: 2, category: "Knowledge", description: "Understand ballistics." },
  { id: "range-etiquette", title: "Range Etiquette", points: 1, category: "Safety", description: "Proper range conduct." },

  // ===== ADDITIONAL SOLDIER REQUIREMENTS =====
  { id: "patrol-tactics", title: "Patrol Tactics", points: 2, category: "Skills", description: "Learn patrol methods." },
  { id: "field-signals", title: "Field Signals", points: 2, category: "Communication", description: "Hand and arm signals." },
  { id: "battle-history", title: "Battle History Study", points: 2, category: "Knowledge", description: "Study famous battles." },
  { id: "marching-drills", title: "Marching Drills", points: 1, category: "Activity", description: "Practice formations." },

  // ===== ADDITIONAL HUNTER REQUIREMENTS =====
  { id: "scent-control", title: "Scent Control", points: 2, category: "Hunting", description: "Manage human scent." },
  { id: "trail-camera", title: "Trail Camera Use", points: 2, category: "Hunting", description: "Use trail cameras." },
  { id: "hunting-safety", title: "Hunting Safety Course", points: 2, category: "Safety", description: "Complete safety course." },
  { id: "game-processing", title: "Game Processing", points: 3, category: "Processing", description: "Process wild game." },

  // ===== ADDITIONAL TREKKER REQUIREMENTS =====
  { id: "stream-crossing", title: "Stream Crossing", points: 2, category: "Skills", description: "Safe water crossing." },
  { id: "altitude-prep", title: "Altitude Preparation", points: 2, category: "Knowledge", description: "High altitude awareness." },
  { id: "leave-no-trace", title: "Leave No Trace", points: 2, category: "Skills", description: "LNT principles." },
  { id: "compass-course", title: "Compass Course", points: 2, category: "Navigation", description: "Complete compass course." },
  { id: "solar-navigation", title: "Solar Navigation", points: 2, category: "Navigation", description: "Navigate by sun." },

  // ===== ADDITIONAL HAWKMAN REQUIREMENTS =====
  { id: "owl-id", title: "Owl Identification", points: 2, category: "Knowledge", description: "Identify owl species." },
  { id: "migratory-patterns", title: "Migration Patterns", points: 2, category: "Knowledge", description: "Learn migration." },
  { id: "nest-building", title: "Nest Building Study", points: 2, category: "Knowledge", description: "Study nest types." },

  // ===== ADDITIONAL KNIFEMAN REQUIREMENTS =====
  { id: "axe-safety", title: "Axe Safety", points: 1, category: "Safety", description: "Safe axe handling." },
  { id: "hatchet-use", title: "Hatchet Use", points: 2, category: "Skills", description: "Master hatchet work." },
  { id: "chip-carving", title: "Chip Carving", points: 3, category: "Craftsmanship", description: "Chip carving technique." },
  { id: "relief-carving", title: "Relief Carving", points: 4, category: "Craftsmanship", description: "Relief carving." },

  // ===== ADDITIONAL BLACKSMITH REQUIREMENTS =====
  { id: "forge-tongs", title: "Forge Tongs", points: 3, category: "Craftsmanship", description: "Make forge tongs." },
  { id: "coal-types", title: "Coal Types", points: 1, category: "Knowledge", description: "Identify fuel types." },
  { id: "forge-weld", title: "Forge Welding", points: 4, category: "Skills", description: "Forge weld metal." },
];

export const links: LinkConfig[] = [
  // ARCHER links
  { skillId: "archer", requirementId: "bow-id" },
  { skillId: "archer", requirementId: "bow-care" },
  { skillId: "archer", requirementId: "bow-history" },
  { skillId: "archer", requirementId: "target-10" },
  { skillId: "archer", requirementId: "target-20" },
  { skillId: "archer", requirementId: "target-30" },
  { skillId: "archer", requirementId: "target-40" },
  { skillId: "archer", requirementId: "target-3d" },
  { skillId: "archer", requirementId: "build-3d" },
  { skillId: "archer", requirementId: "trad-bow" },
  { skillId: "archer", requirementId: "trad-arrow" },
  { skillId: "archer", requirementId: "quiver-build" },
  { skillId: "archer", requirementId: "arm-guard" },
  { skillId: "archer", requirementId: "archery-trail" },
  { skillId: "archer", requirementId: "archery-comp" },
  { skillId: "archer", requirementId: "bow-hunting" },
  { skillId: "archer", requirementId: "tool-safety" },

  // RIFLEMAN links
  { skillId: "rifleman", requirementId: "gun-safety" },
  { skillId: "rifleman", requirementId: "gun-types" },
  { skillId: "rifleman", requirementId: "gun-care" },
  { skillId: "rifleman", requirementId: "gun-history" },
  { skillId: "rifleman", requirementId: "rifle-25" },
  { skillId: "rifleman", requirementId: "rifle-50" },
  { skillId: "rifleman", requirementId: "rifle-100" },
  { skillId: "rifleman", requirementId: "blackpowder" },
  { skillId: "rifleman", requirementId: "shooting-positions" },
  { skillId: "rifleman", requirementId: "shooting-comp" },
  { skillId: "rifleman", requirementId: "tool-safety" },
  { skillId: "rifleman", requirementId: "first-aid" },

  // SOLDIER links
  { skillId: "soldier", requirementId: "military-history" },
  { skillId: "soldier", requirementId: "flag-etiquette" },
  { skillId: "soldier", requirementId: "first-aid" },
  { skillId: "soldier", requirementId: "first-aid-adv" },
  { skillId: "soldier", requirementId: "map-compass" },
  { skillId: "soldier", requirementId: "orienteering" },
  { skillId: "soldier", requirementId: "rope-work" },
  { skillId: "soldier", requirementId: "shelter-build" },
  { skillId: "soldier", requirementId: "camouflage" },
  { skillId: "soldier", requirementId: "signaling" },
  { skillId: "soldier", requirementId: "leadership-role" },

  // HUNTER links
  { skillId: "hunter", requirementId: "tracking" },
  { skillId: "hunter", requirementId: "game-id" },
  { skillId: "hunter", requirementId: "hunting-ethics" },
  { skillId: "hunter", requirementId: "hunting-laws" },
  { skillId: "hunter", requirementId: "stalking" },
  { skillId: "hunter", requirementId: "blinds-stands" },
  { skillId: "hunter", requirementId: "game-calls" },
  { skillId: "hunter", requirementId: "field-dressing" },
  { skillId: "hunter", requirementId: "hunting-trip" },
  { skillId: "hunter", requirementId: "knife-safety" },
  { skillId: "hunter", requirementId: "first-aid" },
  { skillId: "hunter", requirementId: "shelter-build" },
  { skillId: "hunter", requirementId: "navigation" },

  // TREKKER links
  { skillId: "trekker", requirementId: "navigation" },
  { skillId: "trekker", requirementId: "water-purify" },
  { skillId: "trekker", requirementId: "fire-safety" },
  { skillId: "trekker", requirementId: "match-fire" },
  { skillId: "trekker", requirementId: "flint-fire" },
  { skillId: "trekker", requirementId: "bow-drill" },
  { skillId: "trekker", requirementId: "fire-types" },
  { skillId: "trekker", requirementId: "shelter-build" },
  { skillId: "trekker", requirementId: "weather-signs" },
  { skillId: "trekker", requirementId: "plant-id" },
  { skillId: "trekker", requirementId: "night-hike" },
  { skillId: "trekker", requirementId: "overnight-trek" },
  { skillId: "trekker", requirementId: "first-aid" },
  { skillId: "trekker", requirementId: "rope-work" },
  { skillId: "trekker", requirementId: "trail-walk" },
  { skillId: "trekker", requirementId: "camp-setup" },

  // HAWKMAN links
  { skillId: "hawkman", requirementId: "bird-id" },
  { skillId: "hawkman", requirementId: "raptor-id" },
  { skillId: "hawkman", requirementId: "bird-calls" },
  { skillId: "hawkman", requirementId: "falconry-history" },
  { skillId: "hawkman", requirementId: "falconry-laws" },
  { skillId: "hawkman", requirementId: "bird-habitat" },
  { skillId: "hawkman", requirementId: "birding-trip" },
  { skillId: "hawkman", requirementId: "bird-feeder" },
  { skillId: "hawkman", requirementId: "bird-house" },
  { skillId: "hawkman", requirementId: "tracking" },
  { skillId: "hawkman", requirementId: "plant-id" },

  // KNIFEMAN links
  { skillId: "knifeman", requirementId: "knife-safety" },
  { skillId: "knifeman", requirementId: "knife-types" },
  { skillId: "knifeman", requirementId: "knife-sharpen" },
  { skillId: "knifeman", requirementId: "feather-stick" },
  { skillId: "knifeman", requirementId: "carving-basic" },
  { skillId: "knifeman", requirementId: "carving-adv" },
  { skillId: "knifeman", requirementId: "carving-spoon" },
  { skillId: "knifeman", requirementId: "sheath-build" },
  { skillId: "knifeman", requirementId: "knife-handle" },
  { skillId: "knifeman", requirementId: "throwing-knife" },
  { skillId: "knifeman", requirementId: "wood-id" },
  { skillId: "knifeman", requirementId: "tool-safety" },

  // CARPENTER links
  { skillId: "carpenter", requirementId: "wood-id" },
  { skillId: "carpenter", requirementId: "wood-tools" },
  { skillId: "carpenter", requirementId: "wood-safety" },
  { skillId: "carpenter", requirementId: "wood-joints" },
  { skillId: "carpenter", requirementId: "wood-project-sm" },
  { skillId: "carpenter", requirementId: "wood-project-lg" },
  { skillId: "carpenter", requirementId: "wood-finish" },
  { skillId: "carpenter", requirementId: "log-cabin-model" },
  { skillId: "carpenter", requirementId: "knife-safety" },
  { skillId: "carpenter", requirementId: "carving-basic" },
  { skillId: "carpenter", requirementId: "rope-work" },
  { skillId: "carpenter", requirementId: "tool-safety" },

  // BLACKSMITH links
  { skillId: "blacksmith", requirementId: "forge-safety" },
  { skillId: "blacksmith", requirementId: "forge-fire" },
  { skillId: "blacksmith", requirementId: "metal-types" },
  { skillId: "blacksmith", requirementId: "smithing-history" },
  { skillId: "blacksmith", requirementId: "basic-forging" },
  { skillId: "blacksmith", requirementId: "forge-hook" },
  { skillId: "blacksmith", requirementId: "forge-nail" },
  { skillId: "blacksmith", requirementId: "forge-knife" },
  { skillId: "blacksmith", requirementId: "heat-treating" },
  { skillId: "blacksmith", requirementId: "fire-safety" },
  { skillId: "blacksmith", requirementId: "tool-safety" },

  // SKINNER links
  { skillId: "skinner", requirementId: "leather-basics" },
  { skillId: "skinner", requirementId: "leather-tools" },
  { skillId: "skinner", requirementId: "leather-types" },
  { skillId: "skinner", requirementId: "belt-build" },
  { skillId: "skinner", requirementId: "pouch-build" },
  { skillId: "skinner", requirementId: "wallet-build" },
  { skillId: "skinner", requirementId: "moccasins" },
  { skillId: "skinner", requirementId: "hide-tanning" },
  { skillId: "skinner", requirementId: "leather-stamp" },
  { skillId: "skinner", requirementId: "quiver-build" },
  { skillId: "skinner", requirementId: "arm-guard" },
  { skillId: "skinner", requirementId: "sheath-build" },
  { skillId: "skinner", requirementId: "knife-safety" },
  { skillId: "skinner", requirementId: "tool-safety" },

  // COOK links
  { skillId: "cook", requirementId: "fire-safety" },
  { skillId: "cook", requirementId: "fire-cooking" },
  { skillId: "cook", requirementId: "outdoor-cooking" },
  { skillId: "cook", requirementId: "camp-bread" },
  { skillId: "cook", requirementId: "dutch-oven" },
  { skillId: "cook", requirementId: "jerky-making" },
  { skillId: "cook", requirementId: "food-preservation" },
  { skillId: "cook", requirementId: "trail-meals" },
  { skillId: "cook", requirementId: "camp-feast" },
  { skillId: "cook", requirementId: "knife-safety" },
  { skillId: "cook", requirementId: "match-fire" },
  { skillId: "cook", requirementId: "flint-fire" },

  // TRADESMAN links
  { skillId: "tradesman", requirementId: "trade-history" },
  { skillId: "tradesman", requirementId: "bartering" },
  { skillId: "tradesman", requirementId: "trade-goods" },
  { skillId: "tradesman", requirementId: "fur-trade" },
  { skillId: "tradesman", requirementId: "trade-routes" },
  { skillId: "tradesman", requirementId: "trade-demo" },
  { skillId: "tradesman", requirementId: "trade-booth" },
  { skillId: "tradesman", requirementId: "history-research" },
  { skillId: "tradesman", requirementId: "rendezvous-attend" },
  { skillId: "tradesman", requirementId: "fcf-history" },

  // TRIBESMAN links
  { skillId: "tribesman", requirementId: "tribal-research" },
  { skillId: "tribesman", requirementId: "tribal-outfit" },
  { skillId: "tribesman", requirementId: "tribal-crafts" },
  { skillId: "tribesman", requirementId: "tribal-history" },
  { skillId: "tribesman", requirementId: "tribal-games" },
  { skillId: "tribesman", requirementId: "tribal-food" },
  { skillId: "tribesman", requirementId: "tribal-presentation" },
  { skillId: "tribesman", requirementId: "history-research" },
  { skillId: "tribesman", requirementId: "devotion" },
  { skillId: "tribesman", requirementId: "shelter-build" },

  // SCRIVENER links
  { skillId: "scrivener", requirementId: "penmanship" },
  { skillId: "scrivener", requirementId: "calligraphy" },
  { skillId: "scrivener", requirementId: "calligraphy-adv" },
  { skillId: "scrivener", requirementId: "journal-keeping" },
  { skillId: "scrivener", requirementId: "letter-writing" },
  { skillId: "scrivener", requirementId: "document-create" },
  { skillId: "scrivener", requirementId: "quill-making" },
  { skillId: "scrivener", requirementId: "paper-making" },
  { skillId: "scrivener", requirementId: "ink-making" },
  { skillId: "scrivener", requirementId: "history-research" },
  { skillId: "scrivener", requirementId: "fcf-history" },

  // PREACHER links
  { skillId: "preacher", requirementId: "devotion" },
  { skillId: "preacher", requirementId: "devotion-lead" },
  { skillId: "preacher", requirementId: "bible-study" },
  { skillId: "preacher", requirementId: "prayer-lead" },
  { skillId: "preacher", requirementId: "service-project" },
  { skillId: "preacher", requirementId: "testimony" },
  { skillId: "preacher", requirementId: "scripture-memory" },
  { skillId: "preacher", requirementId: "chaplain-assist" },
  { skillId: "preacher", requirementId: "first-aid" },
  { skillId: "preacher", requirementId: "leadership-role" },
  { skillId: "preacher", requirementId: "teaching-demo" },

  // MUSICIAN links
  { skillId: "musician", requirementId: "music-basics" },
  { skillId: "musician", requirementId: "instrument-id" },
  { skillId: "musician", requirementId: "instrument-play" },
  { skillId: "musician", requirementId: "song-leading" },
  { skillId: "musician", requirementId: "music-history" },
  { skillId: "musician", requirementId: "harmonica" },
  { skillId: "musician", requirementId: "sing-solo" },
  { skillId: "musician", requirementId: "instrument-build" },
  { skillId: "musician", requirementId: "campfire-songs" },
  { skillId: "musician", requirementId: "devotion" },
  { skillId: "musician", requirementId: "teaching-demo" },

  // ADDITIONAL ARCHER links
  { skillId: "archer", requirementId: "recurve-basics" },
  { skillId: "archer", requirementId: "longbow-basics" },
  { skillId: "archer", requirementId: "arrow-fletching" },
  { skillId: "archer", requirementId: "field-archery" },

  // ADDITIONAL RIFLEMAN links
  { skillId: "rifleman", requirementId: "pistol-basics" },
  { skillId: "rifleman", requirementId: "shotgun-basics" },
  { skillId: "rifleman", requirementId: "ammo-types" },
  { skillId: "rifleman", requirementId: "ballistics-basics" },
  { skillId: "rifleman", requirementId: "range-etiquette" },

  // ADDITIONAL SOLDIER links
  { skillId: "soldier", requirementId: "patrol-tactics" },
  { skillId: "soldier", requirementId: "field-signals" },
  { skillId: "soldier", requirementId: "battle-history" },
  { skillId: "soldier", requirementId: "marching-drills" },

  // ADDITIONAL HUNTER links
  { skillId: "hunter", requirementId: "scent-control" },
  { skillId: "hunter", requirementId: "trail-camera" },
  { skillId: "hunter", requirementId: "hunting-safety" },
  { skillId: "hunter", requirementId: "game-processing" },

  // ADDITIONAL TREKKER links
  { skillId: "trekker", requirementId: "stream-crossing" },
  { skillId: "trekker", requirementId: "altitude-prep" },
  { skillId: "trekker", requirementId: "leave-no-trace" },
  { skillId: "trekker", requirementId: "compass-course" },
  { skillId: "trekker", requirementId: "solar-navigation" },

  // ADDITIONAL HAWKMAN links
  { skillId: "hawkman", requirementId: "owl-id" },
  { skillId: "hawkman", requirementId: "migratory-patterns" },
  { skillId: "hawkman", requirementId: "nest-building" },

  // ADDITIONAL KNIFEMAN links
  { skillId: "knifeman", requirementId: "axe-safety" },
  { skillId: "knifeman", requirementId: "hatchet-use" },
  { skillId: "knifeman", requirementId: "chip-carving" },
  { skillId: "knifeman", requirementId: "relief-carving" },
  { skillId: "carpenter", requirementId: "axe-safety" },
  { skillId: "carpenter", requirementId: "hatchet-use" },

  // ADDITIONAL BLACKSMITH links
  { skillId: "blacksmith", requirementId: "forge-tongs" },
  { skillId: "blacksmith", requirementId: "coal-types" },
  { skillId: "blacksmith", requirementId: "forge-weld" },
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

export function getSkillsByCategory(): Record<string, SkillConfig[]> {
  const result: Record<string, SkillConfig[]> = {};
  skills.forEach(skill => {
    if (!result[skill.category]) {
      result[skill.category] = [];
    }
    result[skill.category].push(skill);
  });
  return result;
}

export function getRequirementConnectionCount(reqId: string): number {
  return getLinksForRequirement(reqId).length;
}
