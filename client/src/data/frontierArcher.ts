
import { Target, Wrench, Hammer, Map as MapIcon, Trophy, Search, Shield } from "lucide-react";
import { Requirement } from "./frontierTribesman";

export const archerRequirements: Requirement[] = [
  {
    id: "1",
    title: "Bow & Arrow Identification",
    points: 1,
    category: "Knowledge",
    icon: Search,
    whatToDo: "Identify different types of bows and arrows and their parts.",
    whatItBuilds: ["Equipment knowledge", "Terminology"],
    materials: [
      "Recurve bow or longbow",
      "Arrows"
    ]
  },
  {
    id: "2",
    title: "Bow Stringing & Care",
    points: 1,
    category: "Maintenance",
    icon: Wrench,
    whatToDo: "Demonstrate how to properly string a bow and maintain it.",
    whatItBuilds: ["Equipment care", "Safety"],
    materials: [
      "Bow stringer",
      "Bow wax"
    ]
  },
  {
    id: "3",
    title: "Target Shooting (20 yards)",
    points: 2,
    category: "Marksmanship",
    icon: Target,
    whatToDo: "Demonstrate proficiency at 20 yards.",
    whatItBuilds: ["Accuracy", "Focus"],
    materials: [
      "Bow",
      "Arrows",
      "Target"
    ]
  },
  {
    id: "4",
    title: "Target Shooting (30 yards)",
    points: 2,
    category: "Marksmanship",
    icon: Target,
    whatToDo: "Demonstrate proficiency at 30 yards.",
    whatItBuilds: ["Long range accuracy", "Consistency"],
    materials: [
      "Bow",
      "Arrows",
      "Target"
    ]
  },
  {
    id: "5",
    title: "3D Target Shooting",
    points: 2,
    category: "Marksmanship",
    icon: Target,
    whatToDo: "Shoot at a 3D animal target.",
    whatItBuilds: ["Realistic scenarios", "Judging distance"],
    materials: [
      "3D target",
      "Bow",
      "Arrows"
    ]
  },
  {
    id: "6",
    title: "Build 3D Target",
    points: 3,
    category: "Craftsmanship",
    icon: Hammer,
    whatToDo: "Construct a 3D target for practice.",
    whatItBuilds: ["Construction skills", "Resourcefulness"],
    materials: [
      "Target materials",
      "Hand tools"
    ]
  },
  {
    id: "7",
    title: "Traditional Bow Build",
    points: 4,
    category: "Craftsmanship",
    icon: Hammer,
    whatToDo: "Build a traditional bow from a stave.",
    whatItBuilds: ["Advanced woodcraft", "Patience"],
    materials: [
      "Bow stave",
      "Hand tools"
    ],
    safetyNotes: ["Leader approval required"]
  },
  {
    id: "8",
    title: "Traditional Arrow Build",
    points: 2,
    category: "Craftsmanship",
    icon: Hammer,
    whatToDo: "Build traditional arrows including fletching.",
    whatItBuilds: ["Precision", "History"],
    materials: [
      "Wooden arrow shafts",
      "Arrow points",
      "Fletching",
      "Adhesive"
    ]
  },
  {
    id: "9",
    title: "Quiver Build",
    points: 2,
    category: "Craftsmanship",
    icon: Hammer,
    whatToDo: "Make a quiver from leather or hide.",
    whatItBuilds: ["Leatherworking", "Utility"],
    materials: [
      "Leather or hide",
      "Needle or awl",
      "Thread or lacing"
    ]
  },
  {
    id: "10",
    title: "Finger Guard & Arm Guard",
    points: 1,
    category: "Craftsmanship",
    icon: Shield,
    whatToDo: "Make a finger guard and arm guard.",
    whatItBuilds: ["Safety gear construction", "Leatherworking"],
    materials: [
      "Leather",
      "Cutting tools",
      "Fasteners"
    ]
  },
  {
    id: "11",
    title: "Archery Trail Walk",
    points: 2,
    category: "Activity",
    icon: MapIcon,
    whatToDo: "Participate in an archery trail walk.",
    whatItBuilds: ["Field skills", "Movement"],
    materials: [
      "Targets",
      "Bow",
      "Arrows"
    ]
  },
  {
    id: "12",
    title: "Archery Competition or Hunt",
    points: 3,
    category: "Activity",
    icon: Trophy,
    whatToDo: "Participate in an organized competition or a legal hunt.",
    whatItBuilds: ["Sportsmanship", "Applied skill"],
    materials: [
      "Bow",
      "Arrows",
      "Safety equipment",
      "Required permits (if applicable)"
    ]
  }
];
