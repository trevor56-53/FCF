
import { BookOpen, Info, Crosshair, Map as MapIcon, Shield, Target, Fish, Mountain, ArrowUp, Utensils } from "lucide-react";
import { Requirement } from "./frontierTribesman";

export const hunterRequirements: Requirement[] = [
  {
    id: "1",
    title: "Hunter Safety Course / License",
    points: 2,
    category: "Safety",
    icon: Shield,
    whatToDo: "Complete a hunter safety course or obtain a hunting license.",
    whatItBuilds: ["Legal compliance", "Safety awareness"],
    materials: [
      "Course or license documentation"
    ]
  },
  {
    id: "2",
    title: "Wildlife Identification Class",
    points: 1,
    category: "Knowledge",
    icon: BookOpen,
    whatToDo: "Attend a wildlife identification class.",
    whatItBuilds: ["Nature knowledge", "Identification"],
    materials: [
      "Class registration info"
    ]
  },
  {
    id: "3",
    title: "Animal Track Identification",
    points: 1,
    category: "Tracking",
    icon: MapIcon,
    whatToDo: "Identify animal tracks.",
    whatItBuilds: ["Observation", "Tracking skills"],
    materials: [
      "Track guide",
      "Notebook",
      "Pen or pencil"
    ]
  },
  {
    id: "4",
    title: "Safety Rules List",
    points: 1,
    category: "Safety",
    icon: Info,
    whatToDo: "List hunting safety rules.",
    whatItBuilds: ["Responsibility", "Rule adherence"],
    materials: [
      "Notebook",
      "Pen or pencil"
    ]
  },
  {
    id: "5",
    title: "Harvest Fowl",
    points: 2,
    category: "Hunting",
    icon: Target,
    whatToDo: "Harvest a fowl using black powder firearm.",
    whatItBuilds: ["Marksmanship", "Provisioning"],
    materials: [
      "Black powder firearm",
      "Legal permit",
      "Safety gear"
    ]
  },
  {
    id: "6",
    title: "Harvest Small Game",
    points: 2,
    category: "Hunting",
    icon: Crosshair,
    whatToDo: "Harvest small game using black powder firearm.",
    whatItBuilds: ["Patience", "Accuracy"],
    materials: [
      "Black powder firearm",
      "Legal permit",
      "Safety gear"
    ]
  },
  {
    id: "7",
    title: "Harvest Medium Game",
    points: 3,
    category: "Hunting",
    icon: Crosshair,
    whatToDo: "Harvest medium game using black powder firearm.",
    whatItBuilds: ["Skill", "Perseverance"],
    materials: [
      "Black powder firearm",
      "Legal permit",
      "Safety gear"
    ]
  },
  {
    id: "8",
    title: "Harvest Large Game",
    points: 3,
    category: "Hunting",
    icon: Crosshair,
    whatToDo: "Harvest large game using black powder firearm.",
    whatItBuilds: ["Advanced skill", "Stewardship"],
    materials: [
      "Black powder firearm",
      "Legal permit",
      "Safety gear"
    ]
  },
  {
    id: "9",
    title: "Primitive Fishing",
    points: 2,
    category: "Fishing",
    icon: Fish,
    whatToDo: "Catch fish using primitive methods.",
    whatItBuilds: ["Adaptability", "Primitive skills"],
    materials: [
      "Pre-1840 fishing gear"
    ]
  },
  {
    id: "10",
    title: "Primitive Trek with Harvest",
    points: 3,
    category: "Adventure",
    icon: Mountain,
    whatToDo: "Go on a primitive trek and harvest food.",
    whatItBuilds: ["Self-reliance", "Field skills"],
    materials: [
      "Primitive gear",
      "Cooking supplies"
    ]
  },
  {
    id: "11",
    title: "Bow Harvest",
    points: 2,
    category: "Hunting",
    icon: ArrowUp,
    whatToDo: "Harvest game using a bow.",
    whatItBuilds: ["Archery", "Stealth"],
    materials: [
      "Longbow or recurve bow",
      "Arrows",
      "Safety gear"
    ]
  },
  {
    id: "12",
    title: "Prepare Meal from Harvest",
    points: 2,
    category: "Cooking",
    icon: Utensils,
    whatToDo: "Prepare a meal using harvested game.",
    whatItBuilds: ["Cooking", "Sustainability"],
    materials: [
      "Cooking tools",
      "Ingredients from harvest"
    ]
  }
];
