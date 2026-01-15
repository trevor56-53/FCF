
import { Hammer, TreePine, Clipboard, PenTool, Box, Table, Info, Hand, Shield } from "lucide-react";
import { Requirement } from "./frontierTribesman";

export const carpenterRequirements: Requirement[] = [
  {
    id: "1",
    title: "Primitive Hand Tools Study",
    points: 1,
    category: "Knowledge",
    icon: Info,
    whatToDo: "Study primitive hand tools used in carpentry.",
    whatItBuilds: ["Historical knowledge", "Tool familiarity"],
    materials: [
      "Book or printed reference",
      "Notebook",
      "Pen or pencil"
    ]
  },
  {
    id: "2",
    title: "Tree & Lumber Identification",
    points: 1,
    category: "Knowledge",
    icon: TreePine,
    whatToDo: "Identify different types of trees and lumber.",
    whatItBuilds: ["Nature knowledge", "Material selection"],
    materials: [
      "Notebook",
      "Pen or pencil",
      "Access to wood samples or reference images"
    ]
  },
  {
    id: "3",
    title: "Collect 6 Wood Samples",
    points: 1,
    category: "Collection",
    icon: Clipboard,
    whatToDo: "Collect and label 6 different wood samples.",
    whatItBuilds: ["Identification skills", "Organization"],
    materials: [
      "Six different wood samples",
      "Labels or marker",
      "Notebook"
    ]
  },
  {
    id: "4",
    title: "Mallet / Primitive Hammer",
    points: 2,
    category: "Tool Making",
    icon: Hammer,
    whatToDo: "Make a wooden mallet or primitive hammer.",
    whatItBuilds: ["Craftsmanship", "Tool making"],
    materials: [
      "Wooden mallet or primitive hammer",
      "Wood project material"
    ]
  },
  {
    id: "5",
    title: "Brace or Breast Drill Use",
    points: 1,
    category: "Skill",
    icon: PenTool,
    whatToDo: "Demonstrate use of a brace or breast drill.",
    whatItBuilds: ["Tool proficiency", "Precision"],
    materials: [
      "Brace or breast drill",
      "Drill bits",
      "Wood project material"
    ]
  },
  {
    id: "6",
    title: "Crosscut or Finish Saw Use",
    points: 1,
    category: "Skill",
    icon: Hammer,
    whatToDo: "Demonstrate use of a crosscut or finish saw.",
    whatItBuilds: ["Tool proficiency", "Accuracy"],
    materials: [
      "Hand saw (crosscut or finish)",
      "Wood project material"
    ]
  },
  {
    id: "7",
    title: "Wood Joint Identification",
    points: 1,
    category: "Knowledge",
    icon: Clipboard,
    whatToDo: "Identify different wood joints.",
    whatItBuilds: ["Technical knowledge", "Design"],
    materials: [
      "Notebook",
      "Pen or pencil",
      "Reference images or samples (optional)"
    ]
  },
  {
    id: "8",
    title: "Finishing Materials",
    points: 1,
    category: "Finishing",
    icon: Info,
    whatToDo: "Apply finishing materials to a wood project.",
    whatItBuilds: ["Detailing", "Preservation"],
    materials: [
      "Finishing materials (oil, wax, stain, etc.)",
      "Brush or cloth",
      "Wood project"
    ]
  },
  {
    id: "9",
    title: "Wooden Chest / Box",
    points: 2,
    category: "Project",
    icon: Box,
    whatToDo: "Build a wooden chest or box.",
    whatItBuilds: ["Construction", "Joinery"],
    materials: [
      "Lumber",
      "Hinges",
      "Closure hardware",
      "Handles",
      "Hand tools"
    ]
  },
  {
    id: "10",
    title: "Chair or Table",
    points: 2,
    category: "Project",
    icon: Table,
    whatToDo: "Build a chair or table.",
    whatItBuilds: ["Structural design", "Utility"],
    materials: [
      "Lumber",
      "Hand tools",
      "Fasteners or joinery materials"
    ]
  },
  {
    id: "11",
    title: "Competition / Trade / Gift Item",
    points: 2,
    category: "Project",
    icon: Hand,
    whatToDo: "Create a woodcraft item for competition, trade, or gift.",
    whatItBuilds: ["Generosity", "Excellence"],
    materials: [
      "Completed woodcraft item"
    ]
  },
  {
    id: "12",
    title: "Lodge Poles Preparation",
    points: 2,
    category: "Preparation",
    icon: TreePine,
    whatToDo: "Prepare lodge poles using a drawknife.",
    whatItBuilds: ["Labor", "Camp setup"],
    materials: [
      "Lodge poles",
      "Drawknife",
      "Safety gloves"
    ]
  },
  {
    id: "13",
    title: "Log or Milled Wood Structure",
    points: 3,
    category: "Advanced Project",
    icon: Shield,
    whatToDo: "Build a log or milled wood structure.",
    whatItBuilds: ["Major construction", "Teamwork"],
    materials: [
      "Lumber or logs",
      "Hand tools",
      "Plans or drawings",
      "Safety gear"
    ]
  }
];
