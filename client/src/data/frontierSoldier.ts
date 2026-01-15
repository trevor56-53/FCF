
import { BookOpen, Shirt, Shield, Utensils, Flag, Music, Star, Hammer, Users, Tent, Info } from "lucide-react";
import { Requirement } from "./frontierTribesman";

export const soldierRequirements: Requirement[] = [
  {
    id: "1",
    title: "Unit Research",
    points: 1,
    category: "History",
    icon: BookOpen,
    whatToDo: "Research a historical military unit (pre-1840).",
    whatItBuilds: ["Historical knowledge", "Context"],
    materials: [
      "Notebook/computer",
      "Research sources",
      "Pen/pencil"
    ]
  },
  {
    id: "2",
    title: "Uniform & Accessories",
    points: 3,
    category: "Outfit",
    icon: Shirt,
    whatToDo: "Assemble a complete uniform and field accessories for the unit.",
    whatItBuilds: ["Appearance", "Accuracy"],
    safetyNotes: ["Leader approval recommended"],
    materials: [
      "Coat/shirt/pants/hat/footwear",
      "Belt/canteen/bags/blanket (as appropriate)"
    ]
  },
  {
    id: "3",
    title: "Replica Weapon",
    points: 2,
    category: "Gear",
    icon: Shield,
    whatToDo: "Acquire or make a replica weapon appropriate for the unit.",
    whatItBuilds: ["Responsibility", "Safety"],
    safetyNotes: ["Follow all laws + leader approval"],
    materials: [
      "Replica weapon (unit-appropriate)",
      "Storage/safety plan"
    ]
  },
  {
    id: "4",
    title: "2 Days' Rations",
    points: 1,
    category: "Survival",
    icon: Utensils,
    whatToDo: "Prepare 2 days' food staples for a soldier.",
    whatItBuilds: ["Preparation", "Self-reliance"],
    materials: [
      "Ingredients for period-style staples",
      "Storage containers",
      "Cooking tools"
    ]
  },
  {
    id: "5",
    title: "Historical Flag/Banner",
    points: 2,
    category: "Craft",
    icon: Flag,
    whatToDo: "Make a historically accurate flag or banner.",
    whatItBuilds: ["Symbolism", "Sewing/Painting"],
    materials: [
      "Fabric",
      "Paint/dye or sewing supplies",
      "Pole/staff (optional)"
    ]
  },
  {
    id: "6",
    title: "Instrument Cadence",
    points: 1,
    category: "Skill",
    icon: Music,
    whatToDo: "Demonstrate a cadence using an instrument (drum, bugle, or whistle).",
    whatItBuilds: ["Rhythm", "Communication"],
    materials: [
      "Instrument",
      "Practice time"
    ]
  },
  {
    id: "7",
    title: "Devotion: Armor of God",
    points: 1,
    category: "Faith",
    icon: Shield,
    whatToDo: "Present a devotion comparing the uniform to the Armor of God.",
    whatItBuilds: ["Spiritual analogy", "Faith"],
    materials: [
      "Bible",
      "Notes"
    ]
  },
  {
    id: "8",
    title: "Equipment Care",
    points: 1,
    category: "Maintenance",
    icon: Hammer,
    whatToDo: "Clean and care for equipment, relating it to spiritual maintenance.",
    whatItBuilds: ["Discipline", "Stewardship"],
    materials: [
      "Cleaning supplies (appropriate to gear)",
      "Cloth/oil (if needed)",
      "Notes/Bible"
    ]
  },
  {
    id: "9",
    title: "Manual of Arms",
    points: 1,
    category: "Drill",
    icon: Users,
    whatToDo: "Demonstrate 5 manual-of-arms instructions.",
    whatItBuilds: ["Discipline", "Precision"],
    materials: [
      "Replica weapon (safe)",
      "Leader-approved practice space"
    ]
  },
  {
    id: "10",
    title: "Devotion: Armies in Bible",
    points: 1,
    category: "Faith",
    icon: BookOpen,
    whatToDo: "Present a devotion on armies in the Bible.",
    whatItBuilds: ["Biblical history", "Leadership lessons"],
    materials: [
      "Bible",
      "Notes"
    ]
  },
  {
    id: "11",
    title: "Maneuver Diorama",
    points: 2,
    category: "Project",
    icon: Map,
    whatToDo: "Create a diorama of a historical maneuver.",
    whatItBuilds: ["Tactical understanding", "Creativity"],
    materials: [
      "Box/base board",
      "Mini figures/clay/paper pieces",
      "Paint/glue"
    ]
  },
  {
    id: "12",
    title: "Unit Shelter Sleep",
    points: 2,
    category: "Field",
    icon: Tent,
    whatToDo: "Sleep in a unit-style shelter for 2 nights with full field setup.",
    whatItBuilds: ["Field endurance", "Living history"],
    safetyNotes: ["Weather plan + leader approval"],
    materials: [
      "Shelter materials (tent/blanket setup)",
      "Sleeping gear",
      "Uniform + accessories",
      "Food from requirement 4",
      "Flag from requirement 5"
    ]
  }
];

function Music(props: any) { return <Info {...props} /> }
