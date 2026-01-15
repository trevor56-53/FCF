
import { Crosshair, PenTool, Shield, Target, Flag, Hammer, BookOpen, Users, Award, Map, Info } from "lucide-react";
import { Requirement } from "./frontierTribesman";

export const riflemanRequirements: Requirement[] = [
  {
    id: "1",
    title: "Black Powder Certification",
    points: 3,
    category: "Safety & Skills",
    icon: Award,
    whatToDo: "Complete a basic black powder certification course.",
    whatItBuilds: ["Safety", "Competence"],
    materials: [
      "Course registration info",
      "Instructor approval",
      "Safety gear required by course"
    ]
  },
  {
    id: "2",
    title: "Build Muzzle-loading Rifle",
    points: 3,
    category: "Craft & Skills",
    icon: Hammer,
    whatToDo: "Build a functional muzzle-loading rifle (kit or scratch).",
    whatItBuilds: ["Gunsmithing", "Patience", "Ownership"],
    safetyNotes: ["Leader approval required", "Follow all laws/range rules"],
    materials: [
      "Rifle kit OR parts/materials (advanced)",
      "Basic gunsmithing tools",
      "Workbench space"
    ]
  },
  {
    id: "3",
    title: "Pour & Mold Round Balls",
    points: 2,
    category: "Craft & Skills",
    icon: Crosshair,
    whatToDo: "Pour and mold 100 round balls.",
    whatItBuilds: ["Self-reliance", "Safety with molten lead"],
    safetyNotes: ["Lead is toxic - safety gear required", "Hot surface hazard"],
    materials: [
      "Lead",
      "Bullet mold (correct caliber)",
      "Melting pot/heat source (safe setup)",
      "Safety gear (gloves/eye protection)"
    ]
  },
  {
    id: "4",
    title: "Stake Shooting (50 yards)",
    points: 2,
    category: "Marksmanship",
    icon: Target,
    whatToDo: "Stake shooting at 50 yards (2-inch stakes).",
    whatItBuilds: ["Accuracy", "Focus"],
    materials: [
      "Safe range access",
      "Targets/stakes",
      "Measuring tape",
      "Eye/ear protection"
    ]
  },
  {
    id: "5",
    title: "Stake Shooting (25 yards)",
    points: 1,
    category: "Marksmanship",
    icon: Target,
    whatToDo: "Stake shooting at 25 yards (2-inch stakes).",
    whatItBuilds: ["Accuracy", "Focus"],
    materials: [
      "Safe range access",
      "Targets/stakes",
      "Measuring tape",
      "Eye/ear protection"
    ]
  },
  {
    id: "6",
    title: "Score B-19 Target (25 yards)",
    points: 1,
    category: "Marksmanship",
    icon: Target,
    whatToDo: "NRA B-19 target scoring at 25 yards.",
    whatItBuilds: ["Consistency", "Marksmanship"],
    materials: [
      "B-19 targets (or comparable)",
      "Safe range access",
      "Stapler/tape for targets",
      "Eye/ear protection"
    ]
  },
  {
    id: "7",
    title: "Score B-19 Target (50 yards)",
    points: 1,
    category: "Marksmanship",
    icon: Target,
    whatToDo: "NRA B-19 target scoring at 50 yards.",
    whatItBuilds: ["Consistency", "Marksmanship"],
    materials: [
      "B-19 targets (or comparable)",
      "Safe range access",
      "Stapler/tape for targets",
      "Eye/ear protection"
    ]
  },
  {
    id: "8",
    title: "Range Officer Service",
    points: 2,
    category: "Service",
    icon: Shield,
    whatToDo: "Serve as a range officer at an event.",
    whatItBuilds: ["Responsibility", "Leadership"],
    materials: [
      "Leader assignment/approval",
      "Range safety plan",
      "Whistle/timer (optional)"
    ]
  },
  {
    id: "9",
    title: "Develop Trail Walk",
    points: 2,
    category: "Leadership",
    icon: Map,
    whatToDo: "Develop a black powder trail walk with 5 stations.",
    whatItBuilds: ["Event planning", "Creativity"],
    materials: [
      "Safe property/range setup",
      "Targets for stations",
      "Markers/signs",
      "Safety plan + supervision"
    ]
  },
  {
    id: "10",
    title: "Gather Accessories",
    points: 1,
    category: "Gear",
    icon: Briefcase,
    whatToDo: "Gather shooting accessories and accoutrements.",
    whatItBuilds: ["Preparedness", "Gear maintenance"],
    materials: [
      "Pouch/bag",
      "Powder horn/flask + measure",
      "Patches/patch lube + cleaning patches",
      "Short starter/ramrod tools",
      "Caps/flint supplies (as needed)",
      "Eye/ear protection",
      "Cleaning jag/worm/ball puller/tools"
    ]
  },
  {
    id: "11",
    title: "Construct Powder Horn",
    points: 2,
    category: "Craft & Skills",
    icon: Hammer,
    whatToDo: "Construct an authentic powder horn.",
    whatItBuilds: ["Craftsmanship", "Tradition"],
    materials: [
      "Raw horn",
      "Scraper/sandpaper",
      "Drill/awl",
      "Strap material + stopper"
    ]
  },
  {
    id: "12",
    title: "Certified Instructor",
    points: 3,
    category: "Leadership",
    icon: Award,
    whatToDo: "Become a certified black powder instructor.",
    whatItBuilds: ["Expertise", "Teaching ability"],
    materials: [
      "Instructor course registration",
      "Required safety gear/materials",
      "Documentation for certification"
    ]
  }
];

function Briefcase(props: any) { return <Info {...props} /> }
