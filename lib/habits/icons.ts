import type { SVGProps } from "react";
import {
  DumbbellIcon,
  BookIcon,
  BookOpenIcon,
  BrainIcon,
  GraduationCapIcon,
  PenLineIcon,
  FootprintsIcon,
  MusicIcon,
  CodeIcon,
  HeartIcon,
  SproutIcon,
} from "@/components/habits/icons";

type IconComponent = (props: SVGProps<SVGSVGElement>) => React.ReactElement;

/**
 * Maps habit names to appropriate icons based on keyword matching.
 * Uses case-insensitive keyword detection for flexible matching.
 */
export function getHabitIcon(habitName: string): IconComponent {
  const name = habitName.toLowerCase();

  // Workout/Fitness keywords
  if (name.includes("workout") || name.includes("gym") || name.includes("exercise") ||
      name.includes("fitness") || name.includes("training") || name.includes("lift") ||
      name.includes("weight") || name.includes("strength")) {
    return DumbbellIcon;
  }

  // Running/Walking keywords
  if (name.includes("run") || name.includes("walk") || name.includes("jog") ||
      name.includes("hike") || name.includes("step")) {
    return FootprintsIcon;
  }

  // Reading keywords
  if (name.includes("read") || name.includes("book") || name.includes("novel") ||
      name.includes("study") || name.includes("literature")) {
    return BookIcon;
  }

  // Bible/Spiritual keywords
  if (name.includes("bible") || name.includes("scripture") || name.includes("prayer") ||
      name.includes("devotional") || name.includes("spiritual") || name.includes("church")) {
    return BookOpenIcon;
  }

  // Meditation/Mindfulness keywords
  if (name.includes("meditat") || name.includes("mindful") || name.includes("breath") ||
      name.includes("relax") || name.includes("calm") || name.includes("yoga")) {
    return BrainIcon;
  }

  // Learning/Education keywords
  if (name.includes("learn") || name.includes("course") || name.includes("class") ||
      name.includes("school") || name.includes("education") || name.includes("skill") ||
      name.includes("tutorial") || name.includes("lesson")) {
    return GraduationCapIcon;
  }

  // Writing keywords
  if (name.includes("write") || name.includes("journal") || name.includes("blog") ||
      name.includes("essay") || name.includes("diary") || name.includes("note")) {
    return PenLineIcon;
  }

  // Music keywords
  if (name.includes("music") || name.includes("piano") || name.includes("guitar") ||
      name.includes("sing") || name.includes("instrument") || name.includes("practice")) {
    return MusicIcon;
  }

  // Coding/Programming keywords
  if (name.includes("code") || name.includes("program") || name.includes("develop") ||
      name.includes("coding") || name.includes("software") || name.includes("app")) {
    return CodeIcon;
  }

  // Health/Self-care keywords
  if (name.includes("health") || name.includes("care") || name.includes("sleep") ||
      name.includes("water") || name.includes("drink") || name.includes("vitamin") ||
      name.includes("medicine")) {
    return HeartIcon;
  }

  // Default icon for unmatched habits
  return SproutIcon;
}

/**
 * Returns a color for a habit based on its stored color or generates one from the name.
 */
export function getHabitColor(habit: { color?: string | null; name: string }): string {
  // Use stored color if available
  if (habit.color) {
    return habit.color;
  }

  // Generate consistent color from habit name
  const colors = [
    "#B7E4A8", // Light green (accent)
    "#F2B8AC", // Soft coral
    "#A8D5E4", // Light blue
    "#E4C8A8", // Warm beige
    "#C8A8E4", // Soft purple
    "#E4E4A8", // Light yellow
    "#A8E4D5", // Mint
    "#E4A8C8", // Soft pink
  ];

  // Simple hash function for consistent color assignment
  let hash = 0;
  for (let i = 0; i < habit.name.length; i++) {
    hash = habit.name.charCodeAt(i) + ((hash << 5) - hash);
  }

  return colors[Math.abs(hash) % colors.length];
}
