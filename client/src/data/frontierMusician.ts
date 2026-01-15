
import { Music, Mic, Guitar, Info, Hammer, BookOpen, User, PenTool, Users } from "lucide-react";
import { Requirement } from "./frontierTribesman";

export const musicianRequirements: Requirement[] = [
  {
    id: "1",
    title: "Rhythmic Melody Instrument",
    points: 1,
    category: "Skill",
    icon: Music,
    whatToDo: "Demonstrate proficiency with a rhythmic melody instrument.",
    whatItBuilds: ["Rhythm", "Coordination"],
    materials: [
      "Spoons, bones, clackers, jaw harp, mouth bow, or bodhran"
    ]
  },
  {
    id: "2",
    title: "Hunter's Horn Scale",
    points: 1,
    category: "Skill",
    icon: Mic,
    whatToDo: "Play a scale on a Hunter's horn.",
    whatItBuilds: ["Breath control", "Pitch"],
    materials: [
      "Hunter’s horn"
    ]
  },
  {
    id: "3",
    title: "Simple Tune Instrument",
    points: 2,
    category: "Skill",
    icon: Guitar,
    whatToDo: "Play a simple tune on a string or wind instrument.",
    whatItBuilds: ["Melody", "Memorization"],
    materials: [
      "Banjo, guitar, mandolin, bagpipes, or tin whistle"
    ]
  },
  {
    id: "4",
    title: "Pre-1900 Songs or Hymns",
    points: 1,
    category: "Repertoire",
    icon: Music,
    whatToDo: "Learn and perform pre-1900 songs or hymns.",
    whatItBuilds: ["Historical appreciation", "Musical memory"],
    materials: [
      "Song lyrics or songbook"
    ]
  },
  {
    id: "5",
    title: "Praise Ensemble",
    points: 2,
    category: "Performance",
    icon: Users,
    whatToDo: "Participate in a praise ensemble.",
    whatItBuilds: ["Harmony", "Teamwork"],
    materials: [
      "Old-time instruments",
      "Song list"
    ]
  },
  {
    id: "6",
    title: "Music Terms Explanation",
    points: 1,
    category: "Knowledge",
    icon: Info,
    whatToDo: "Explain basic music terms.",
    whatItBuilds: ["Theory", "Communication"],
    materials: [
      "Notebook",
      "Pen or pencil"
    ]
  },
  {
    id: "7",
    title: "Songbook (10 hymns)",
    points: 2,
    category: "Collection",
    icon: BookOpen,
    whatToDo: "Compile a songbook of 10 hymns.",
    whatItBuilds: ["Resource creation", "Preparation"],
    materials: [
      "Printed or digital songbook",
      "Copies for distribution"
    ]
  },
  {
    id: "8",
    title: "Build Instrument (Pre-1840)",
    points: 3,
    category: "Craft",
    icon: Hammer,
    whatToDo: "Build a pre-1840 musical instrument.",
    whatItBuilds: ["Craftsmanship", "Acoustics"],
    materials: [
      "Instrument materials (wood, hide, reeds, etc.)",
      "Hand tools"
    ]
  },
  {
    id: "9",
    title: "Worship Team Service",
    points: 2,
    category: "Service",
    icon: User,
    whatToDo: "Serve on a worship team.",
    whatItBuilds: ["Service", "Performance"],
    materials: [
      "Instrument or voice"
    ]
  },
  {
    id: "10",
    title: "Lead Worship Service",
    points: 2,
    category: "Leadership",
    icon: Mic,
    whatToDo: "Lead a worship service.",
    whatItBuilds: ["Leadership", "Public performance"],
    materials: [
      "Instrument or voice",
      "Song list"
    ]
  },
  {
    id: "11",
    title: "Scripture References",
    points: 1,
    category: "Faith",
    icon: BookOpen,
    whatToDo: "Find scripture references related to music.",
    whatItBuilds: ["Biblical knowledge", "Reflection"],
    materials: [
      "Bible",
      "Notebook"
    ]
  },
  {
    id: "12",
    title: "Write and Perform Song",
    points: 3,
    category: "Creativity",
    icon: PenTool,
    whatToDo: "Write and perform an original song.",
    whatItBuilds: ["Creativity", "Expression"],
    materials: [
      "Notebook",
      "Instrument or voice"
    ]
  }
];
