
import { BookOpen, Shirt, PenTool, Feather, Map, Scroll, Mic, Hammer, Users, Calendar, Flag } from "lucide-react";
import { Requirement } from "./frontierTribesman";

export const scrivenerRequirements: Requirement[] = [
  {
    id: "1",
    title: "Leather-bound Journal",
    points: 2,
    category: "Craft & Skills",
    icon: BookOpen,
    whatToDo: "Make a leather-bound journal with pre-1840 writing tools.",
    whatItBuilds: ["Craftsmanship", "Historical methods"],
    materials: [
      "Leather or heavy cover material",
      "Paper pages",
      "Needle + thread or binding cord",
      "Quill/ink OR mechanical pencil OR similar writing tool"
    ]
  },
  {
    id: "2",
    title: "Satchel / Lap Desk / Parfleche",
    points: 2,
    category: "Craft & Skills",
    icon: Briefcase,
    whatToDo: "Make a satchel, folding lap desk, or parfleche for carrying writing supplies.",
    whatItBuilds: ["Craftsmanship", "Utility"],
    materials: [
      "Leather, canvas, or hide-like material",
      "Cutting tools",
      "Punch/awl + cord or thread",
      "Buckles/ties (optional)"
    ]
  },
  {
    id: "3",
    title: "Make 20 Sheets of Paper",
    points: 3,
    category: "Craft & Skills",
    icon: Scroll,
    whatToDo: "Make 20 sheets of paper using pre-1840 style methods.",
    whatItBuilds: ["Patience", "Historical industry"],
    materials: [
      "Pulp material (cotton/linen scraps or paper pulp)",
      "Frame/screen (mold & deckle style)",
      "Tub/bin of water",
      "Pressing/flattening surface"
    ]
  },
  {
    id: "4",
    title: "Write History in Journal",
    points: 1,
    category: "History",
    icon: PenTool,
    whatToDo: "Write your Royal Rangers and FCF history in your journal.",
    whatItBuilds: ["Record keeping", "Reflection"],
    materials: [
      "Journal",
      "Pen/ink/pencil",
      "Dates/records (from leader or notes)"
    ]
  },
  {
    id: "5",
    title: "Original Article",
    points: 2,
    category: "Communication",
    icon: Feather,
    whatToDo: "Write an original article for a newsletter or publication.",
    whatItBuilds: ["Communication skills", "Outreach"],
    materials: [
      "Computer or paper",
      "Notes/photos (optional)",
      "Leader contact for submission"
    ]
  },
  {
    id: "6",
    title: "Develop & Conduct Devotion",
    points: 1,
    category: "Faith",
    icon: Mic,
    whatToDo: "Develop and conduct an original devotion; list main points.",
    whatItBuilds: ["Spiritual leadership", "Public speaking"],
    materials: [
      "Bible",
      "Notes",
      "Journal"
    ]
  },
  {
    id: "7",
    title: "Newsletter Distribution",
    points: 3,
    category: "Service",
    icon: Mail,
    whatToDo: "Assemble a complete newsletter/publication and distribute it.",
    whatItBuilds: ["Organization", "Service"],
    materials: [
      "Computer (or paper copies)",
      "Printer (optional)",
      "Email list / mailing list (leader-provided)",
      "Guidance from leadership"
    ]
  },
  {
    id: "8",
    title: "Interview Long-standing Member",
    points: 2,
    category: "History",
    icon: Users,
    whatToDo: "Interview a long-standing member and record notes.",
    whatItBuilds: ["Respect for elders", "Oral history preservation"],
    materials: [
      "Notebook",
      "Pen",
      "Recorder/phone (optional)",
      "Interview questions list"
    ]
  },
  {
    id: "9",
    title: "ID Staff",
    points: 2,
    category: "Craft & Skills",
    icon: Hammer,
    whatToDo: "Construct an ID staff with red rings.",
    whatItBuilds: ["Woodworking", "Identity"],
    materials: [
      "Wooden staff/dowel",
      "Red rings or red paint/tape",
      "Knife/sandpaper",
      "Pen/journal for drawing"
    ]
  },
  {
    id: "10",
    title: "Reconstruct Year of History",
    points: 2,
    category: "History",
    icon: Calendar,
    whatToDo: "Work with chapter historian to reconstruct a year of history.",
    whatItBuilds: ["Research", "Teamwork"],
    materials: [
      "Journal",
      "Notes access (leader-provided)",
      "Calendar/records (if available)"
    ]
  },
  {
    id: "11",
    title: "Document Outpost History",
    points: 2,
    category: "History",
    icon: Flag,
    whatToDo: "Document the history of your local outpost.",
    whatItBuilds: ["Local pride", "Record keeping"],
    materials: [
      "Notebook/journal",
      "Pen",
      "Outpost charter date/history info (leader-provided)"
    ]
  },
  {
    id: "12",
    title: "Transcribe Bible Chapter",
    points: 2,
    category: "Faith",
    icon: Scroll,
    whatToDo: "Transcribe a Bible chapter using quill and ink (15+ verses).",
    whatItBuilds: ["Scripture meditation", "Patience"],
    materials: [
      "Journal",
      "Quill + ink (or approved equivalent)",
      "Bible"
    ]
  }
];

// Mock components for icons not in lucide-react (if any) or use generic
function Briefcase(props: any) { return <BookOpen {...props} /> }
function Mail(props: any) { return <Scroll {...props} /> }
