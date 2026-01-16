
import { Crosshair, Flame, Map as MapIcon, Hammer, Target, Shield, Disc, BookOpen, Users, Info } from "lucide-react";
import { Requirement } from "./frontierTribesman";

export const hawkmanRequirements: Requirement[] = [
  {
    id: "1",
    title: "Single-Revolution Throw",
    points: 1,
    category: "Skill",
    icon: Crosshair,
    whatToDo: "Demonstrate a single-revolution hawk throw.",
    whatItBuilds: ["Accuracy", "Technique"],
    materials: [
      "Throwing hawk",
      "18-inch target"
    ]
  },
  {
    id: "2",
    title: "Forge Hawk Head",
    points: 3,
    category: "Craft",
    icon: Flame,
    whatToDo: "Forge a hawk head.",
    whatItBuilds: ["Blacksmithing", "Metalwork"],
    materials: [
      "Steel",
      "Forge or heat source",
      "Hammer",
      "Anvil"
    ]
  },
  {
    id: "3",
    title: "Hawk-Throwing Trail Walk",
    points: 2,
    category: "Event",
    icon: MapIcon,
    whatToDo: "Participate in or organize a hawk-throwing trail walk.",
    whatItBuilds: ["Participation", "Event skills"],
    materials: [
      "Targets",
      "Hawks",
      "Safety markers"
    ]
  },
  {
    id: "4",
    title: "Hawk Sharpening",
    points: 1,
    category: "Maintenance",
    icon: Hammer,
    whatToDo: "Demonstrate hawk sharpening.",
    whatItBuilds: ["Tool care", "Patience"],
    materials: [
      "Hawk",
      "Sharpening stones"
    ]
  },
  {
    id: "5",
    title: "Target Stand",
    points: 2,
    category: "Construction",
    icon: Hammer,
    whatToDo: "Construct a target stand.",
    whatItBuilds: ["Carpentry", "Utility"],
    materials: [
      "Lumber",
      "Hand tools"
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
      "Hawk",
      "8-inch target"
    ]
  },
  {
    id: "7",
    title: "Hawk Sheath",
    points: 2,
    category: "Craft",
    icon: Shield,
    whatToDo: "Make a hawk sheath.",
    whatItBuilds: ["Leatherwork", "Safety"],
    materials: [
      "Leather",
      "Needle or awl",
      "Thread or lacing"
    ]
  },
  {
    id: "8",
    title: "Quadrant Accuracy",
    points: 2,
    category: "Skill",
    icon: Disc,
    whatToDo: "Throw for accuracy in target quadrants.",
    whatItBuilds: ["Consistency", "Control"],
    materials: [
      "Marked target",
      "Hawk"
    ]
  },
  {
    id: "9",
    title: "Double-Revolution Throwing",
    points: 2,
    category: "Skill",
    icon: Crosshair,
    whatToDo: "Demonstrate a double-revolution hawk throw.",
    whatItBuilds: ["Advanced technique", "Distance judging"],
    materials: [
      "Hawk",
      "18-inch target"
    ]
  },
  {
    id: "10",
    title: "Scripture References",
    points: 1,
    category: "Faith",
    icon: BookOpen,
    whatToDo: "Find scripture references related to weapons or tools.",
    whatItBuilds: ["Biblical knowledge", "Reflection"],
    materials: [
      "Bible",
      "Notebook"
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
      "Hawk",
      "Target"
    ]
  },
  {
    id: "12",
    title: "Hawk Competition",
    points: 2,
    category: "Competition",
    icon: Info,
    whatToDo: "Participate in a hawk competition.",
    whatItBuilds: ["Sportsmanship", "Skill testing"],
    materials: [
      "Targets",
      "Hawks",
      "Event setup materials"
    ]
  }
];
