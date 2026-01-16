
import { Crosshair, Target, Hammer, Flame, Map as MapIcon, Disc, Shield, BookOpen, Users, Info } from "lucide-react";
import { Requirement } from "./frontierTribesman";

export const knifemanRequirements: Requirement[] = [
  {
    id: "1",
    title: "Single-Revolution Throw",
    points: 1,
    category: "Skill",
    icon: Crosshair,
    whatToDo: "Demonstrate a single-revolution knife throw.",
    whatItBuilds: ["Accuracy", "Technique"],
    materials: [
      "Throwing knife",
      "18-inch round target"
    ]
  },
  {
    id: "2",
    title: "Forge Throwing Knife",
    points: 3,
    category: "Craft",
    icon: Flame,
    whatToDo: "Forge a throwing knife.",
    whatItBuilds: ["Blacksmithing", "Metalwork"],
    safetyNotes: ["Leader approval required"],
    materials: [
      "Steel",
      "Forge or heat source",
      "Hammer",
      "Anvil"
    ]
  },
  {
    id: "3",
    title: "Knife-Throwing Trail Walk",
    points: 2,
    category: "Event",
    icon: MapIcon,
    whatToDo: "Participate in or organize a knife-throwing trail walk.",
    whatItBuilds: ["Participation", "Event skills"],
    materials: [
      "Multiple targets",
      "Throwing knives",
      "Safety zone markers"
    ]
  },
  {
    id: "4",
    title: "Knife Sharpening",
    points: 1,
    category: "Maintenance",
    icon: Hammer,
    whatToDo: "Demonstrate knife sharpening.",
    whatItBuilds: ["Tool care", "Patience"],
    materials: [
      "Knife",
      "Sharpening stones"
    ]
  },
  {
    id: "5",
    title: "Target Stand Construction",
    points: 2,
    category: "Construction",
    icon: Hammer,
    whatToDo: "Construct a target stand.",
    whatItBuilds: ["Carpentry", "Utility"],
    materials: [
      "Lumber",
      "Hand tools",
      "Fasteners"
    ]
  },
  {
    id: "6",
    title: "Smaller Target Throwing",
    points: 2,
    category: "Skill",
    icon: Target,
    whatToDo: "Throw at a smaller target.",
    whatItBuilds: ["Precision", "Focus"],
    materials: [
      "Throwing knife",
      "12-inch target"
    ]
  },
  {
    id: "7",
    title: "Knife Sheath",
    points: 2,
    category: "Craft",
    icon: Shield,
    whatToDo: "Make a knife sheath.",
    whatItBuilds: ["Leatherwork", "Safety"],
    materials: [
      "Leather",
      "Needle or awl",
      "Thread or lacing"
    ]
  },
  {
    id: "8",
    title: "Quadrant Target Accuracy",
    points: 2,
    category: "Skill",
    icon: Disc,
    whatToDo: "Throw for accuracy in target quadrants.",
    whatItBuilds: ["Consistency", "Control"],
    materials: [
      "Marked target",
      "Throwing knife"
    ]
  },
  {
    id: "9",
    title: "Double-Revolution Throwing",
    points: 2,
    category: "Skill",
    icon: Crosshair,
    whatToDo: "Demonstrate a double-revolution knife throw.",
    whatItBuilds: ["Advanced technique", "Distance judging"],
    materials: [
      "Throwing knife",
      "18-inch target"
    ]
  },
  {
    id: "10",
    title: "Belt or Utility Knife",
    points: 2,
    category: "Craft",
    icon: Hammer,
    whatToDo: "Make a belt or utility knife.",
    whatItBuilds: ["Craftsmanship", "Utility"],
    materials: [
      "Blade material",
      "Handle material (wood or bone)",
      "Hand tools"
    ]
  },
  {
    id: "11",
    title: "Practice Session",
    points: 1,
    category: "Practice",
    icon: Users,
    whatToDo: "Conduct a practice session.",
    whatItBuilds: ["Dedication", "Improvement"],
    materials: [
      "Knives",
      "Target"
    ]
  },
  {
    id: "12",
    title: "Knife Competition",
    points: 2,
    category: "Competition",
    icon: Info,
    whatToDo: "Participate in a knife competition.",
    whatItBuilds: ["Sportsmanship", "Skill testing"],
    materials: [
      "Targets",
      "Knives",
      "Event setup materials"
    ]
  }
];
