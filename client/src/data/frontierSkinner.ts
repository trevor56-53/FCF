
import { Crosshair, Shirt, BookOpen, Map, Hammer, Scissors, Search, Hand, Tent, Shield, Sun, Info } from "lucide-react";
import { Requirement } from "./frontierTribesman";

export const skinnerRequirements: Requirement[] = [
  {
    id: "1",
    title: "Trap Small Animal",
    points: 2,
    category: "Trapping",
    icon: Crosshair,
    whatToDo: "Obtain trapping permit and trap a small animal.",
    whatItBuilds: ["Responsibility", "Skill"],
    safetyNotes: ["Follow all laws + supervision"],
    materials: [
      "Permit info (as required)",
      "Approved steel trap",
      "Bait (if needed)"
    ]
  },
  {
    id: "2",
    title: "Tan 3 Hides",
    points: 3,
    category: "Tanning",
    icon: Shirt,
    whatToDo: "Tan 3 hides using 3 different methods.",
    whatItBuilds: ["Patience", "Chemical/Natural knowledge"],
    materials: [
      "Three hides (legal sources)",
      "Tanning supplies (method-dependent)",
      "Gloves/eye protection"
    ]
  },
  {
    id: "3",
    title: "Scraping Methods",
    points: 1,
    category: "Knowledge",
    icon: BookOpen,
    whatToDo: "Describe dry-scrape and wet-scrape methods and hair removal.",
    whatItBuilds: ["Technical knowledge", "Process understanding"],
    materials: [
      "Notebook",
      "Reference material",
      "Pen/pencil"
    ]
  },
  {
    id: "4",
    title: "Trap Types & Baiting",
    points: 1,
    category: "Knowledge",
    icon: Map,
    whatToDo: "Explain spring trap types and the baiting process.",
    whatItBuilds: ["Technical knowledge", "Strategy"],
    materials: [
      "Notebook",
      "Reference material"
    ]
  },
  {
    id: "5",
    title: "Make Hide Item",
    points: 2,
    category: "Craft",
    icon: Hammer,
    whatToDo: "Make a useful item from a tanned hide.",
    whatItBuilds: ["Utility", "Sewing"],
    materials: [
      "Tanned hide",
      "Cutting tools",
      "Needle/awl + thread/lacing"
    ]
  },
  {
    id: "6",
    title: "Field Dress Game",
    points: 2,
    category: "Field Skills",
    icon: Scissors,
    whatToDo: "Field dress a game animal.",
    whatItBuilds: ["Anatomy knowledge", "Meat care"],
    materials: [
      "Knife",
      "Gloves",
      "Clean surface",
      "Disposal plan"
    ]
  },
  {
    id: "7",
    title: "Identify Tanning Tools",
    points: 1,
    category: "Tools",
    icon: Search,
    whatToDo: "Identify 3 tanning tools.",
    whatItBuilds: ["Tool knowledge", "Preparation"],
    materials: [
      "Notebook",
      "Photos/examples (optional)"
    ]
  },
  {
    id: "8",
    title: "Animal Part Usage",
    points: 1,
    category: "Resourcefulness",
    icon: Hand,
    whatToDo: "Explain uses for animal parts and make a tool/item.",
    whatItBuilds: ["Respect for resource", "Ingenuity"],
    materials: [
      "Animal part (legal source)",
      "Tools for shaping/cleaning",
      "Adhesive/cord (optional)"
    ]
  },
  {
    id: "9",
    title: "Identify Tracks",
    points: 1,
    category: "Tracking",
    icon: Map,
    whatToDo: "Identify 10 animal tracks.",
    whatItBuilds: ["Observation", "Nature study"],
    materials: [
      "Track guide book/app",
      "Notebook",
      "Camera (optional)"
    ]
  },
  {
    id: "10",
    title: "Tanning Demo",
    points: 2,
    category: "Teaching",
    icon: Users,
    whatToDo: "Demonstrate hide tanning at an event.",
    whatItBuilds: ["Public speaking", "Skill sharing"],
    materials: [
      "Hide",
      "Method supplies",
      "Container/bucket",
      "PPE (gloves/eye protection)"
    ]
  },
  {
    id: "11",
    title: "State Hunt",
    points: 3,
    category: "Experience",
    icon: Target,
    whatToDo: "Complete a state-sponsored hunt and preserve parts.",
    whatItBuilds: ["Legal compliance", "Participation"],
    materials: [
      "License/permit",
      "Safety gear",
      "Field dressing kit",
      "Storage/cooler"
    ]
  },
  {
    id: "12",
    title: "Devotion: God's Creation",
    points: 1,
    category: "Faith",
    icon: Sun,
    whatToDo: "Present a devotion on the benefits of God's creation.",
    whatItBuilds: ["Stewardship", "Gratitude"],
    materials: [
      "Bible",
      "Notes"
    ]
  }
];

// Mock components
function Crosshair(props: any) { return <Target {...props} /> }
function Scissors(props: any) { return <Info {...props} /> }
function Hand(props: any) { return <Info {...props} /> }
function Users(props: any) { return <Info {...props} /> }
function Target(props: any) { return <Info {...props} /> }
