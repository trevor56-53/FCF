
import { BookOpen, Shirt, Heart, Mic, Highlighter, PenTool, Flame, Send, Users, Star } from "lucide-react";
import { Requirement } from "./frontierTribesman";

export const preacherRequirements: Requirement[] = [
  {
    id: "1",
    title: "Circuit Rider Research",
    points: 1,
    category: "History",
    icon: BookOpen,
    whatToDo: "Research two circuit riders; write 300 words each.",
    whatItBuilds: ["Historical knowledge", "Inspiration"],
    materials: [
      "Notebook/computer",
      "Research sources (book/trusted sites)",
      "Pen/pencil"
    ]
  },
  {
    id: "2",
    title: "Circuit Rider Outfit",
    points: 2,
    category: "Outfit",
    icon: Shirt,
    whatToDo: "Assemble a circuit rider outfit and wear it at an event.",
    whatItBuilds: ["Period accuracy", "Persona"],
    materials: [
      "Period-style clothing items",
      "Hat/coat (as needed)",
      "Satchel/Bible (optional)"
    ]
  },
  {
    id: "3",
    title: "Assist Chaplain",
    points: 2,
    category: "Service",
    icon: Heart,
    whatToDo: "Assist the outpost chaplain for 6 months.",
    whatItBuilds: ["Service", "Ministry experience"],
    materials: [
      "Schedule/plan with chaplain",
      "Notebook for notes (optional)"
    ]
  },
  {
    id: "4",
    title: "Age-Specific Devotions",
    points: 2,
    category: "Ministry",
    icon: Mic,
    whatToDo: "Prepare age-specific devotions for each age group.",
    whatItBuilds: ["Teaching skills", "Adaptability"],
    materials: [
      "Bible",
      "Notes",
      "Simple lesson outlines"
    ]
  },
  {
    id: "5",
    title: "Salvation Scriptures",
    points: 1,
    category: "Ministry",
    icon: Highlighter,
    whatToDo: "Highlight salvation Scriptures and demonstrate how to use them.",
    whatItBuilds: ["Evangelism readiness", "Scripture knowledge"],
    materials: [
      "Bible/New Testament",
      "Highlighter/markers",
      "Scripture plan/notes"
    ]
  },
  {
    id: "6",
    title: "Document Doctrines",
    points: 1,
    category: "Theology",
    icon: PenTool,
    whatToDo: "Document doctrines with references.",
    whatItBuilds: ["Theological foundation", "Study skills"],
    materials: [
      "Bible",
      "Notebook",
      "Pen/pencil"
    ]
  },
  {
    id: "7",
    title: "Chapter Devotion",
    points: 1,
    category: "Ministry",
    icon: Mic,
    whatToDo: "Conduct a devotion at a chapter event.",
    whatItBuilds: ["Public speaking", "Leadership"],
    materials: [
      "Bible",
      "Notes"
    ]
  },
  {
    id: "8",
    title: "Publish Devotions",
    points: 2,
    category: "Ministry",
    icon: Send,
    whatToDo: "Publish a series of six devotions.",
    whatItBuilds: ["Writing skills", "Outreach"],
    materials: [
      "Computer or paper",
      "Bible",
      "Leader submission method"
    ]
  },
  {
    id: "9",
    title: "Altar Worker",
    points: 1,
    category: "Service",
    icon: Flame,
    whatToDo: "Serve as an altar worker at an event.",
    whatItBuilds: ["Spiritual sensitivity", "Service"],
    materials: [
      "Leader approval/assignment",
      "Bible (optional)"
    ]
  },
  {
    id: "10",
    title: "Memorize Scripture",
    points: 1,
    category: "Discipleship",
    icon: BookOpen,
    whatToDo: "Memorize and recite 3 Scripture passages.",
    whatItBuilds: ["Spiritual growth", "Mental discipline"],
    materials: [
      "Bible",
      "Note cards (optional)"
    ]
  },
  {
    id: "11",
    title: "Frontier Devotion",
    points: 1,
    category: "Ministry",
    icon: Star,
    whatToDo: "Present a frontier-themed devotion.",
    whatItBuilds: ["Thematic connection", "Creativity"],
    materials: [
      "Bible",
      "Notes",
      "Frontier theme ideas"
    ]
  },
  {
    id: "12",
    title: "Assist Speaker",
    points: 1,
    category: "Service",
    icon: Users,
    whatToDo: "Assist the speaker at an event.",
    whatItBuilds: ["Humility", "Support role"],
    materials: [
      "Leader assignment",
      "Notes (optional)"
    ]
  }
];
