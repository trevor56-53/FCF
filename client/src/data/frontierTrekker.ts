
import { Shirt, ShoppingBag, Map, Fish, Flame, Compass, Snowflakes, Mountain, Anchor, Utensils, Droplets, Navigation } from "lucide-react";
import { Requirement } from "./frontierTribesman";

export const trekkerRequirements: Requirement[] = [
  {
    id: "1",
    title: "Period Outfit",
    points: 2,
    category: "Gear",
    icon: Shirt,
    whatToDo: "Make a period-appropriate outfit.",
    whatItBuilds: ["Self-sufficiency", "Historical accuracy"],
    materials: [
      "Fabric/leather/wool (or similar)",
      "Sewing supplies (needle/thread)",
      "Footwear materials",
      "Headgear materials"
    ]
  },
  {
    id: "2",
    title: "Make a Pack",
    points: 2,
    category: "Gear",
    icon: ShoppingBag,
    whatToDo: "Make a pack (haversack, blanket roll, or basket).",
    whatItBuilds: ["Craftsmanship", "Utility"],
    materials: [
      "Canvas/leather/blanket",
      "Cord/straps",
      "Needle/thread or ties"
    ]
  },
  {
    id: "3",
    title: "3-Day Trek",
    points: 3,
    category: "Adventure",
    icon: Map,
    whatToDo: "Complete a 3-day/2-night trek (5+ miles) with your outfit and pack.",
    whatItBuilds: ["Endurance", "Field testing"],
    materials: [
      "Map/route plan",
      "Water containers",
      "Food for trip",
      "Basic first aid",
      "Weather-appropriate gear"
    ]
  },
  {
    id: "4",
    title: "Catch & Cook",
    points: 2,
    category: "Survival",
    icon: Fish,
    whatToDo: "Catch/trap/shoot game or catch fish and prepare it.",
    whatItBuilds: ["Survival skills", "Self-reliance"],
    safetyNotes: ["Follow laws + leader approval"],
    materials: [
      "Legal permit info (if needed)",
      "Fishing gear OR approved trapping/hunting tools",
      "Knife + prep tools"
    ]
  },
  {
    id: "5",
    title: "Fire-Starting Kit",
    points: 1,
    category: "Survival",
    icon: Flame,
    whatToDo: "Assemble a fire-starting kit with 3 primitive starters.",
    whatItBuilds: ["Preparedness", "Fire safety"],
    materials: [
      "Flint/steel or ferro alternative (if allowed)",
      "Char cloth/tinder",
      "Extra tinder materials",
      "Container/pouch"
    ]
  },
  {
    id: "6",
    title: "Map & Journal",
    points: 1,
    category: "Navigation",
    icon: Compass,
    whatToDo: "Draw a map, keep a journal, and submit a summary of your trek.",
    whatItBuilds: ["Observation", "Record keeping"],
    materials: [
      "Notebook/journal",
      "Pen/pencil",
      "Map/compass (optional)"
    ]
  },
  {
    id: "7",
    title: "Snowshoes",
    points: 2,
    category: "Gear",
    icon: Snowflakes,
    whatToDo: "Build snowshoes and use them on a winter trek.",
    whatItBuilds: ["Craftsmanship", "Winter skills"],
    materials: [
      "Wood frame materials",
      "Cord/rawhide/lacing",
      "Cutting tools"
    ]
  },
  {
    id: "8",
    title: "High Altitude Trek",
    points: 3,
    category: "Adventure",
    icon: Mountain,
    whatToDo: "Complete a 3-day/2-night trek above 4000 ft.",
    whatItBuilds: ["Physical fitness", "Alpine skills"],
    materials: [
      "Route plan",
      "Altitude-appropriate clothing",
      "Food/water",
      "Safety plan"
    ]
  },
  {
    id: "9",
    title: "Transport Trek",
    points: 2,
    category: "Adventure",
    icon: Anchor,
    whatToDo: "Trek with horses, canoe, or pack mules.",
    whatItBuilds: ["Animal handling", "Water safety"],
    materials: [
      "Approved transport access",
      "Safety gear (PFD for canoe)",
      "Gear straps/ties",
      "Route plan"
    ]
  },
  {
    id: "10",
    title: "Trek Foods",
    points: 1,
    category: "Survival",
    icon: Utensils,
    whatToDo: "Demonstrate preparation of trek foods (jerky, hardtack, etc.).",
    whatItBuilds: ["Food preservation", "Cooking"],
    materials: [
      "Ingredients",
      "Prep tools",
      "Storage containers"
    ]
  },
  {
    id: "11",
    title: "Water Purification",
    points: 1,
    category: "Survival",
    icon: Droplets,
    whatToDo: "Demonstrate water safety and pre-1840 purification methods.",
    whatItBuilds: ["Health safety", "Historical knowledge"],
    materials: [
      "Containers",
      "Cloth filter (optional)",
      "Boiling setup OR pre-1840 method materials"
    ]
  },
  {
    id: "12",
    title: "Land Navigation",
    points: 1,
    category: "Navigation",
    icon: Navigation,
    whatToDo: "Describe 3 land navigation methods (pre-1840).",
    whatItBuilds: ["Direction finding", "Wilderness awareness"],
    materials: [
      "Notebook",
      "Map (optional)",
      "Compass (optional)"
    ]
  }
];

// Mock components
function ShoppingBag(props: any) { return <Map {...props} /> }
function Snowflakes(props: any) { return <Map {...props} /> }
function Navigation(props: any) { return <Compass {...props} /> }
