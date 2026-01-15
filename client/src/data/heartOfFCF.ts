
import { Users, Hammer, HeartHandshake } from "lucide-react";

export interface HeartItem {
  id: string;
  title: string;
  short: string;
  icon: any;
  expandedTitle: string;
  expandedParagraphs: string[];
  bullets: string[];
}

export const heartItems: HeartItem[] = [
  {
    id: "1",
    title: "Inspire Brotherhood",
    short: "Forging bonds that sharpen men and boys together.",
    icon: Users,
    expandedTitle: "Inspire Brotherhood",
    expandedParagraphs: [
      "FCF builds brotherhood by bringing men and boys together through shared challenge and shared purpose. Time spent working side-by-side, learning skills, and overcoming obstacles creates bonds that go deeper than casual friendships.",
      "Brotherhood in FCF is not just being around people — it’s being shaped by them, and helping shape others."
    ],
    bullets: [
      "Men mentoring boys through example, not just instruction",
      "Trust built through shared work, trials, and responsibility",
      "Accountability that sharpens character and strengthens faith",
      "No Frontiersman walks the trail alone"
    ]
  },
  {
    id: "2",
    title: "Promote Personal Development",
    short: "Growing through challenges that build character and grit.",
    icon: Hammer,
    expandedTitle: "Promote Personal Development",
    expandedParagraphs: [
      "FCF promotes growth through effort, discipline, and earned achievement. Skills are learned through hands-on experience, and advancement comes through commitment and perseverance.",
      "The goal isn’t just skill — it’s maturity, responsibility, and strength in every area of life."
    ],
    bullets: [
      "Confidence built through real, practical skills",
      "Grit, patience, and self-reliance developed over time",
      "Leadership grown by taking responsibility for others",
      "Stronger mentally, physically, and spiritually"
    ]
  },
  {
    id: "3",
    title: "Provide Valuable Service",
    short: "Giving back to our outposts, churches, and communities.",
    icon: HeartHandshake,
    expandedTitle: "Provide Valuable Service",
    expandedParagraphs: [
      "FCF teaches that skills and strength are meant to be given away. Every Frontiersman is called to serve his outpost, his church, and his community.",
      "Service turns training into purpose — and faith into action people can see."
    ],
    bullets: [
      "Supporting Royal Rangers programs and events",
      "Serving churches and ministries with time and skill",
      "Using learned abilities to meet real needs",
      "Giving back with humility and purpose"
    ]
  }
];
