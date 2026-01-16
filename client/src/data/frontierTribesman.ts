
import { BookOpen, Shirt, Hammer, Gem, Tent, Heart, Users, Utensils, Flame, Map as MapIcon } from "lucide-react";

export type RequirementStatus = "not_started" | "in_progress" | "completed";

export interface Requirement {
  id: string;
  title: string;
  points: number;
  category: string;
  icon: any; // Using 'any' to store the Lucide component or string name if preferred
  whatToDo: string;
  whatItBuilds: string[];
  safetyNotes?: string[];
  materials?: string[];
}

export const tribesmanRequirements: Requirement[] = [
  {
    id: "1",
    title: "Tribal Research",
    points: 2,
    category: "Knowledge & History",
    icon: BookOpen,
    whatToDo: "Research a Native American tribe from the American frontier era (prior to 1840). Write an overview covering: location/territory, leaders, major events, and relationship with frontiersmen.",
    whatItBuilds: [
      "Historical understanding",
      "Respectful cultural learning",
      "Strong research and writing skills"
    ],
    materials: [
      "Notebook or paper",
      "Pen or pencil",
      "Book or trusted website"
    ]
  },
  {
    id: "2",
    title: "Tribal Outfit",
    points: 3,
    category: "Outfit & Gear",
    icon: Shirt,
    whatToDo: "Create/assemble a complete outfit representing a member of the chosen tribe. Include shirt/top, pants/leggings, headwear, and footwear.",
    whatItBuilds: [
      "Attention to detail",
      "Respectful representation",
      "Hands-on preparation"
    ],
    materials: [
      "Shirt or tunic",
      "Pants or leggings",
      "Headwear",
      "Footwear (moccasins or boots)"
    ]
  },
  {
    id: "3",
    title: "Period-Appropriate Weapon/Tool",
    points: 2,
    category: "Outfit & Gear",
    icon: Hammer,
    whatToDo: "Acquire, construct, or trade for at least one period-appropriate tool/weapon used by the chosen tribe (examples: bow, spear, knife, rifle, etc.). Emphasize safety and leader approval.",
    whatItBuilds: [
      "Historical understanding",
      "Responsibility and safety mindset"
    ],
    safetyNotes: [
      "Follow all local laws and event rules",
      "Leader approval required",
      "Use age-appropriate options"
    ],
    materials: [
      "Period-appropriate tool or weapon",
      "Safety gear (if required)"
    ]
  },
  {
    id: "4",
    title: "Tribe-Specific Accessory",
    points: 2,
    category: "Craft & Skills",
    icon: Gem,
    whatToDo: "Make an outfit accessory that is specifically related to the chosen tribe (examples: pouch, belt item, decoration, carrying item, etc.).",
    whatItBuilds: [
      "Craftsmanship",
      "Cultural detail and learning"
    ],
    materials: [
      "Leather, cloth, beads, or cord",
      "Basic hand tools"
    ]
  },
  {
    id: "5",
    title: "Stone Tool Skill",
    points: 1,
    category: "Craft & Skills",
    icon: Hammer,
    whatToDo: "Knap and shape a natural stone blade or spear head (under safe conditions and leader supervision).",
    whatItBuilds: [
      "Patience and technique",
      "Respect for traditional skills"
    ],
    safetyNotes: [
      "Eye protection recommended",
      "Adult supervision required"
    ],
    materials: [
      "Natural stone",
      "Safety glasses"
    ]
  },
  {
    id: "6",
    title: "Missionary Research",
    points: 1,
    category: "Knowledge & Faith",
    icon: BookOpen,
    whatToDo: "Research a missionary who helped bring the gospel to a Native American tribe. Write a short report about their life, impact, and approach.",
    whatItBuilds: [
      "Faith perspective",
      "Understanding missions history"
    ],
    materials: [
      "Bible",
      "Notebook or paper",
      "Pen or pencil"
    ]
  },
  {
    id: "7",
    title: "Missions Participation",
    points: 3,
    category: "Service & Missions",
    icon: Heart,
    whatToDo: "Participate in a missions trip connected to serving a Native American community (PathFinders Missions or approved equivalent).",
    whatItBuilds: [
      "Service mindset",
      "Real-world ministry experience"
    ],
    materials: [
      "Approved missions trip info"
    ]
  },
  {
    id: "8",
    title: "Service Role at Event",
    points: 1,
    category: "Faith & Service",
    icon: Heart,
    whatToDo: "Serve in a meaningful helper role at a Royal Rangers or FCF event while dressed in your tribal outfit (ex: altar worker or approved service role).",
    whatItBuilds: [
      "Humility and service",
      "Leadership by example"
    ],
    safetyNotes: [
      "Role must be approved by leadership"
    ],
    materials: [
      "Tribal outfit"
    ]
  },
  {
    id: "9",
    title: "Traditional Meal Prep",
    points: 1,
    category: "Outdoor Living",
    icon: Utensils,
    whatToDo: "Using traditional methods (pre-1840), prepare a meal representative of the tribe while wearing the outfit at a district-level event or approved gathering.",
    whatItBuilds: [
      "Outdoor living skills",
      "Respect for tradition"
    ],
    safetyNotes: [
      "Food safety rules still apply"
    ],
    materials: [
      "Food ingredients",
      "Cooking tools"
    ]
  },
  {
    id: "10",
    title: "Devotion: Outfit & Armor of God",
    points: 1,
    category: "Faith & Devotion",
    icon: Flame,
    whatToDo: "Develop a devotion comparing the tribal outfit to the Armor of God. Include mental, physical, spiritual, and social applications.",
    whatItBuilds: [
      "Biblical understanding",
      "Communication skills"
    ],
    materials: [
      "Bible",
      "Notes"
    ]
  },
  {
    id: "11",
    title: "Brotherhood Group Activity",
    points: 2,
    category: "Brotherhood & Teamwork",
    icon: Users,
    whatToDo: "Partner with another member to form a group of “tribesmen” and dress alike at an event (leadership-approved).",
    whatItBuilds: [
      "Brotherhood",
      "Team coordination"
    ],
    materials: [
      "Matching outfit items"
    ]
  },
  {
    id: "12",
    title: "Shelter Overnight",
    points: 1,
    category: "Outdoor Living",
    icon: Tent,
    whatToDo: "Set up and sleep in a shelter style used by the chosen tribe for at least one night at an FCF or Royal Rangers event.",
    whatItBuilds: [
      "Outdoor confidence",
      "Practical experience"
    ],
    safetyNotes: [
      "Weather safety plan required",
      "Leader approval required"
    ],
    materials: [
      "Shelter materials",
      "Sleeping gear"
    ]
  }
];
