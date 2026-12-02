/**
 * Bloom Habit Photography Library
 * AI-generated lifestyle photographs for habit categories
 * Imported as ES modules for reliable serving with Vercel deployment protection.
 */
import { IMPORTED_PHOTOS } from "./photo-imports";

export const HABIT_PHOTOS: Record<string, string> = IMPORTED_PHOTOS;

export type HabitPhotoKey = keyof typeof HABIT_PHOTOS;

/**
 * Maps habit names to appropriate photo keys based on keyword matching.
 * Uses case-insensitive keyword detection for flexible matching.
 */
export function getHabitPhotoKey(habitName: string): string {
  const name = habitName.toLowerCase();

  // Running keywords
  if (name.includes("run") || name.includes("jog") || name.includes("sprint") ||
      name.includes("marathon") || name.includes("5k") || name.includes("10k")) {
    return "running";
  }

  // Exercise/Fitness keywords
  if (name.includes("workout") || name.includes("gym") || name.includes("exercise") ||
      name.includes("fitness") || name.includes("training") || name.includes("lift") ||
      name.includes("weight") || name.includes("strength") || name.includes("crossfit") ||
      name.includes("push-up") || name.includes("pushup") || name.includes("squat")) {
    return "exercise";
  }

  // Walking/Hiking keywords
  if (name.includes("walk") || name.includes("hike") || name.includes("step") ||
      name.includes("stroll") || name.includes("trekking")) {
    return "walking";
  }

  // Reading keywords
  if (name.includes("read") || name.includes("book") || name.includes("novel") ||
      name.includes("literature") || name.includes("chapter")) {
    return "reading";
  }

  // Studying keywords
  if (name.includes("study") || name.includes("exam") || name.includes("homework") ||
      name.includes("revision") || name.includes("research") || name.includes("learn") ||
      name.includes("course") || name.includes("class")) {
    return "studying";
  }

  // Meditation/Mindfulness keywords
  if (name.includes("meditat") || name.includes("mindful") || name.includes("breath") ||
      name.includes("relax") || name.includes("calm") || name.includes("yoga") ||
      name.includes("zen") || name.includes("mindfulness")) {
    return "meditation";
  }

  // Writing/Journaling keywords
  if (name.includes("write") || name.includes("journal") || name.includes("blog") ||
      name.includes("essay") || name.includes("diary") || name.includes("creative writing") ||
      name.includes("poetry")) {
    return "journaling";
  }

  // Cooking keywords
  if (name.includes("cook") || name.includes("meal prep") || name.includes("recipe") ||
      name.includes("baking") || name.includes("kitchen") || name.includes("food prep")) {
    return "cooking";
  }

  // Water/Hydration keywords
  if (name.includes("water") || name.includes("hydrat") || name.includes("drink")) {
    return "water";
  }

  // Sleeping keywords
  if (name.includes("sleep") || name.includes("rest") || name.includes("bedtime") ||
      name.includes("nap")) {
    return "sleeping";
  }

  // Dancing keywords
  if (name.includes("dance") || name.includes("dancing") || name.includes("zumba")) {
    return "dancing";
  }

  // Prayer/Spiritual keywords
  if (name.includes("pray") || name.includes("prayer") || name.includes("bible") ||
      name.includes("scripture") || name.includes("devotional") || name.includes("spiritual") ||
      name.includes("worship")) {
    return "prayer";
  }

  // Cycling keywords
  if (name.includes("cycl") || name.includes("bike") || name.includes("bicycle") ||
      name.includes("ride") || name.includes("spinning")) {
    return "cycling";
  }

  // Gardening keywords
  if (name.includes("garden") || name.includes("plant") || name.includes("grow") ||
      name.includes("flowers") || name.includes("herbs") || name.includes("farming")) {
    return "gardening";
  }

  // Default fallback
  return "fallback";
}

/**
 * Gets the photograph URL for a habit.
 * Priority: 1) User-uploaded image_url, 2) Default AI photograph, 3) Fallback
 */
export function getHabitPhotoUrl(habit: {
  image_url?: string | null;
  image_key?: string | null;
  name: string;
}): string {
  // Priority 1: User-uploaded photograph
  if (habit.image_url) {
    return habit.image_url;
  }

  // Priority 2: Stored image key or name-based matching
  const key = habit.image_key || getHabitPhotoKey(habit.name);

  // Priority 3: Default photograph from library
  if (key in HABIT_PHOTOS) {
    return HABIT_PHOTOS[key];
  }

  // Priority 4: Fallback photograph
  return HABIT_PHOTOS.fallback;
}
