
import { BookOpen, Hammer, Flame, Shield, Ruler, Zap } from "lucide-react";
import { Requirement } from "./frontierTribesman";

export const blacksmithRequirements: Requirement[] = [
  {
    id: "1",
    title: "Blacksmithing Study",
    points: 1,
    category: "Knowledge",
    icon: BookOpen,
    whatToDo: "Study the basics of blacksmithing including history, tools, and terminology.",
    whatItBuilds: ["Knowledge base", "Understanding of trade"],
    materials: [
      "Book or printed reference",
      "Notebook",
      "Pen or pencil"
    ]
  },
  {
    id: "2",
    title: "Forge Construction",
    points: 3,
    category: "Craftsmanship",
    icon: Flame,
    whatToDo: "Construct a functional forge suitable for heating steel.",
    whatItBuilds: ["Engineering skills", "Problem solving"],
    materials: [
      "Forge materials (brick, steel, or approved setup)",
      "Heat source (coal, charcoal, or propane)",
      "Fire safety equipment"
    ],
    safetyNotes: ["Leader approval required"]
  },
  {
    id: "3",
    title: "Forge Operation & Safety",
    points: 1,
    category: "Safety",
    icon: Shield,
    whatToDo: "Demonstrate proper safety protocols and operation of the forge.",
    whatItBuilds: ["Safety mindset", "Responsibility"],
    materials: [
      "Safety gloves",
      "Eye protection",
      "Apron (recommended)"
    ]
  },
  {
    id: "4",
    title: "Chisel Forging",
    points: 2,
    category: "Craftsmanship",
    icon: Hammer,
    whatToDo: "Forge a chisel from steel stock.",
    whatItBuilds: ["Basic forging skills", "Tool making"],
    materials: [
      "Steel stock",
      "Hammer",
      "Anvil",
      "Tongs"
    ]
  },
  {
    id: "5",
    title: "Chisel Use Project",
    points: 2,
    category: "Skill Application",
    icon: Hammer,
    whatToDo: "Create a project using the chisel you forged.",
    whatItBuilds: ["Tool application", "Design skills"],
    materials: [
      "Forged chisel",
      "Steel or project material"
    ]
  },
  {
    id: "6",
    title: "Advanced Forging Techniques",
    points: 2,
    category: "Craftsmanship",
    icon: Hammer,
    whatToDo: "Demonstrate advanced techniques such as tapering, twisting, or scrolling.",
    whatItBuilds: ["Advanced skills", "Artistry"],
    materials: [
      "Steel stock",
      "Hammer",
      "Anvil",
      "Tongs"
    ]
  },
  {
    id: "7",
    title: "Forge Welding Project",
    points: 3,
    category: "Advanced Skills",
    icon: Zap,
    whatToDo: "Successfully forge weld two pieces of steel together.",
    whatItBuilds: ["Advanced joining", "Temperature control"],
    materials: [
      "Steel pieces",
      "Flux",
      "Hammer",
      "Anvil"
    ]
  },
  {
    id: "8",
    title: "Lantern Stand Project",
    points: 2,
    category: "Project",
    icon: Hammer,
    whatToDo: "Forge a lantern stand.",
    whatItBuilds: ["Functional art", "Metal manipulation"],
    materials: [
      "Steel stock",
      "Hammer",
      "Anvil",
      "Measuring tools"
    ]
  },
  {
    id: "9",
    title: "Tripod Project",
    points: 2,
    category: "Project",
    icon: Hammer,
    whatToDo: "Forge a tripod suitable for cooking or camp use.",
    whatItBuilds: ["Camp equipment", "Structural stability"],
    materials: [
      "Steel stock",
      "Hammer",
      "Anvil"
    ]
  },
  {
    id: "10",
    title: "Knife or Tomahawk Project",
    points: 3,
    category: "Project",
    icon: Hammer,
    whatToDo: "Forge a knife or tomahawk head.",
    whatItBuilds: ["Blade smithing", "Heat treating"],
    materials: [
      "Steel stock",
      "Hammer",
      "Anvil",
      "Handle material"
    ]
  },
  {
    id: "11",
    title: "Fire Striker Project",
    points: 2,
    category: "Project",
    icon: Flame,
    whatToDo: "Forge a traditional fire striker.",
    whatItBuilds: ["High carbon steel work", "Survival tool"],
    materials: [
      "High-carbon steel",
      "Hammer",
      "Anvil"
    ]
  }
];
