
import { Gem, Hammer, ShoppingBag, Shirt, Flame, BookOpen, Users, Info } from "lucide-react";
import { Requirement } from "./frontierTribesman";

export const tradesmanRequirements: Requirement[] = [
  {
    id: "1",
    title: "High-Quality Trade Item",
    points: 3,
    category: "Craft",
    icon: Gem,
    whatToDo: "Create a high-quality trade item using beadwork, quillwork, or weaving.",
    whatItBuilds: ["Artistry", "Patience"],
    materials: [
      "Beads OR quills OR weaving fibers",
      "Needle/thread or loom tools"
    ]
  },
  {
    id: "2",
    title: "Trade Item (Glass/Metal/Clay)",
    points: 2,
    category: "Craft",
    icon: Hammer,
    whatToDo: "Create a trade item using glass, tin, copper, basketry, or pottery methods.",
    whatItBuilds: ["Versatility", "Material knowledge"],
    materials: [
      "Materials for chosen trade (tin/copper/etc.)",
      "Basic hand tools",
      "Safety gear (if needed)"
    ]
  },
  {
    id: "3",
    title: "Trade Item (Wood/Iron)",
    points: 2,
    category: "Craft",
    icon: Hammer,
    whatToDo: "Create a trade item using blacksmith, carpenter, or cooper methods.",
    whatItBuilds: ["Strength", "Construction skills"],
    materials: [
      "Wood or metal for chosen item",
      "Basic hand tools",
      "Safety gear (if needed)"
    ]
  },
  {
    id: "4",
    title: "Possibles Bag/Haversack",
    points: 2,
    category: "Gear",
    icon: ShoppingBag,
    whatToDo: "Make a possibles bag, haversack, or parfleche.",
    whatItBuilds: ["Sewing", "Leatherworking"],
    materials: [
      "Leather/canvas/hide-like material",
      "Needle/thread or lacing cord",
      "Cutting tools"
    ]
  },
  {
    id: "5",
    title: "Frontier Footwear",
    points: 2,
    category: "Gear",
    icon: Shirt,
    whatToDo: "Construct frontier footwear (moccasins, shoe packs, etc.).",
    whatItBuilds: ["Custom fitting", "Leatherworking"],
    materials: [
      "Leather or heavy fabric",
      "Awl/needle + thread",
      "Patterns/templates (optional)"
    ]
  },
  {
    id: "6",
    title: "Lighting Item",
    points: 1,
    category: "Craft",
    icon: Flame,
    whatToDo: "Make a candle or lantern item and provide primitive lighting.",
    whatItBuilds: ["Utility", "Safety"],
    materials: [
      "Wax + wick OR lantern materials",
      "Matches/lighter for lighting (event-approved)",
      "Safe holder/stand"
    ]
  },
  {
    id: "7",
    title: "FCF Outfit Item",
    points: 2,
    category: "Outfit",
    icon: Shirt,
    whatToDo: "Create an FCF outfit item (hatter, tailor, or tanner style).",
    whatItBuilds: ["Period fashion", "Tailoring"],
    materials: [
      "Fabric/leather/fur (depending)",
      "Sewing supplies",
      "Patterns (optional)"
    ]
  },
  {
    id: "8",
    title: "Instruction Sheet & Mentor",
    points: 2,
    category: "Teaching",
    icon: Users,
    whatToDo: "Create an instruction sheet and mentor someone building the item.",
    whatItBuilds: ["Teaching", "Documentation"],
    materials: [
      "Paper/computer",
      "Photos (optional)",
      "Materials for the trade item"
    ]
  },
  {
    id: "9",
    title: "Build & Demo 5 Items",
    points: 3,
    category: "Mastery",
    icon: Users,
    whatToDo: "Build 5 items in a specific trade, display them, and demo the skill.",
    whatItBuilds: ["Consistency", "Public demonstration"],
    materials: [
      "Materials for chosen trade",
      "Table/display setup",
      "Tools for demo"
    ]
  },
  {
    id: "10",
    title: "Functional Leather Item",
    points: 1,
    category: "Craft",
    icon: Hammer,
    whatToDo: "Make a functional leather item.",
    whatItBuilds: ["Utility", "Leather craft"],
    materials: [
      "Leather",
      "Cutting tools",
      "Punch/awl",
      "Thread/lacing"
    ]
  },
  {
    id: "11",
    title: "Teach Trade Class",
    points: 2,
    category: "Teaching",
    icon: Users,
    whatToDo: "Teach a trade/skill in a class setting.",
    whatItBuilds: ["Leadership", "Instruction"],
    materials: [
      "Supplies for students",
      "Demo tools",
      "Handouts (optional)"
    ]
  },
  {
    id: "12",
    title: "Devotion: Trades in Bible",
    points: 1,
    category: "Faith",
    icon: BookOpen,
    whatToDo: "Present a devotion on 'Trades in the Bible'.",
    whatItBuilds: ["Biblical application", "Faith integration"],
    materials: [
      "Bible",
      "Notes"
    ]
  }
];

function ShoppingBag(props: any) { return <Info {...props} /> }
