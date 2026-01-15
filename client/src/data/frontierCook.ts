
import { BookOpen, Utensils, Fish, Flame, Hammer, Box, ShoppingBag, Info, Users, PenTool, Clipboard, ChefHat } from "lucide-react";
import { Requirement } from "./frontierTribesman";

export const cookRequirements: Requirement[] = [
  {
    id: "1",
    title: "Dutch Oven Cookbook",
    points: 1,
    category: "Collection",
    icon: BookOpen,
    whatToDo: "Compile a Dutch oven cookbook.",
    whatItBuilds: ["Organization", "Preparation"],
    materials: [
      "Notebook or binder",
      "Recipe sources"
    ]
  },
  {
    id: "2",
    title: "Dutch Oven Meal",
    points: 2,
    category: "Cooking",
    icon: Utensils,
    whatToDo: "Prepare a meal in a Dutch oven.",
    whatItBuilds: ["Cooking skills", "Heat control"],
    materials: [
      "Dutch oven",
      "Cooking tools",
      "Ingredients"
    ]
  },
  {
    id: "3",
    title: "Small Game or Fish Meal",
    points: 2,
    category: "Cooking",
    icon: Fish,
    whatToDo: "Cook a meal using small game or fish.",
    whatItBuilds: ["Versatility", "Self-reliance"],
    materials: [
      "Harvested game or fish",
      "Cooking tools"
    ]
  },
  {
    id: "4",
    title: "Trivet or Gridiron",
    points: 2,
    category: "Craft",
    icon: Flame,
    whatToDo: "Make a trivet or gridiron.",
    whatItBuilds: ["Metalwork", "Utility"],
    materials: [
      "Metal stock",
      "Forge or heat source",
      "Hammer"
    ]
  },
  {
    id: "5",
    title: "Personal Utensils",
    points: 1,
    category: "Craft",
    icon: Hammer,
    whatToDo: "Make personal eating utensils.",
    whatItBuilds: ["Carving", "Woodwork"],
    materials: [
      "Wood or metal",
      "Hand tools"
    ]
  },
  {
    id: "6",
    title: "Chuck Box",
    points: 3,
    category: "Construction",
    icon: Box,
    whatToDo: "Build a chuck box.",
    whatItBuilds: ["Carpentry", "Organization"],
    materials: [
      "Lumber",
      "Hand tools",
      "Cooking supplies"
    ]
  },
  {
    id: "7",
    title: "No-Utensil Meal",
    points: 2,
    category: "Survival",
    icon: ShoppingBag,
    whatToDo: "Cook a meal without utensils.",
    whatItBuilds: ["Ingenuity", "Primitive skills"],
    materials: [
      "Ingredients",
      "Fire or cooking surface"
    ]
  },
  {
    id: "8",
    title: "Personal Cook Kit",
    points: 1,
    category: "Gear",
    icon: Info,
    whatToDo: "Assemble a personal cook kit.",
    whatItBuilds: ["Preparedness", "Gear selection"],
    materials: [
      "Camp skillet",
      "Trivet or gridiron",
      "Cooking containers"
    ]
  },
  {
    id: "9",
    title: "Cooking Demonstration",
    points: 2,
    category: "Teaching",
    icon: Users,
    whatToDo: "Conduct a cooking demonstration.",
    whatItBuilds: ["Public speaking", "Instruction"],
    materials: [
      "Cook kit",
      "Ingredients"
    ]
  },
  {
    id: "10",
    title: "Smoke or Cure Meat",
    points: 2,
    category: "Preservation",
    icon: Flame,
    whatToDo: "Smoke or cure meat.",
    whatItBuilds: ["Food preservation", "Patience"],
    materials: [
      "Meat",
      "Smoking or curing setup"
    ]
  },
  {
    id: "11",
    title: "Trail Food Items",
    points: 1,
    category: "Preparation",
    icon: Clipboard,
    whatToDo: "Prepare trail food items.",
    whatItBuilds: ["Planning", "Nutrition"],
    materials: [
      "Ingredients",
      "Prep tools"
    ]
  },
  {
    id: "12",
    title: "Original Recipe",
    points: 1,
    category: "Creativity",
    icon: PenTool,
    whatToDo: "Create an original recipe.",
    whatItBuilds: ["Creativity", "Experimentation"],
    materials: [
      "Ingredients",
      "Cooking tools"
    ]
  }
];
