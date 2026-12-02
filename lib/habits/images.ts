import { HABIT_IMAGES, type HabitImageKey } from "@/components/habits/images";

/**
 * Maps habit names to appropriate image keys based on keyword matching.
 * Uses case-insensitive keyword detection for flexible matching.
 * Returns the image key (not the path) so it can be stored in the database.
 */
export function getHabitImage(habitName: string): HabitImageKey {
  const name = habitName.toLowerCase();

  // Workout/Fitness keywords
  if (name.includes("workout") || name.includes("gym") || name.includes("exercise") ||
      name.includes("fitness") || name.includes("training") || name.includes("lift") ||
      name.includes("weight") || name.includes("strength") || name.includes("crossfit")) {
    return "workout";
  }

  // Running keywords
  if (name.includes("run") || name.includes("jog") || name.includes("sprint") ||
      name.includes("marathon") || name.includes("5k") || name.includes("10k")) {
    return "running";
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

  // Studying keywords (separate from general reading)
  if (name.includes("study") || name.includes("exam") || name.includes("homework") ||
      name.includes("revision") || name.includes("research")) {
    return "studying";
  }

  // Bible/Spiritual study keywords
  if (name.includes("bible") || name.includes("scripture") || name.includes("devotional") ||
      name.includes("spiritual reading") || name.includes("gospel")) {
    return "bible-study";
  }

  // Meditation/Mindfulness keywords
  if (name.includes("meditat") || name.includes("mindful") || name.includes("breath") ||
      name.includes("relax") || name.includes("calm") || name.includes("yoga") ||
      name.includes("zen") || name.includes("mindfulness")) {
    return "meditation";
  }

  // Writing keywords
  if (name.includes("write") || name.includes("journal") || name.includes("blog") ||
      name.includes("essay") || name.includes("diary") || name.includes("creative writing") ||
      name.includes("poetry")) {
    return "writing";
  }

  // Nutrition/Healthy eating keywords
  if (name.includes("nutrition") || name.includes("diet") || name.includes("eat healthy") ||
      name.includes("meal prep") || name.includes("vegetable") || name.includes("fruit") ||
      name.includes("salad") || name.includes("healthy eating")) {
    return "nutrition";
  }

  // Swimming keywords
  if (name.includes("swim") || name.includes("pool") || name.includes("lap") ||
      name.includes("aquatic") || name.includes("water exercise")) {
    return "swimming";
  }

  // Cycling keywords
  if (name.includes("cycl") || name.includes("bike") || name.includes("bicycle") ||
      name.includes("ride") || name.includes("spinning")) {
    return "cycling";
  }

  // Learning/Education keywords
  if (name.includes("learn") || name.includes("course") || name.includes("class") ||
      name.includes("school") || name.includes("education") || name.includes("skill") ||
      name.includes("tutorial") || name.includes("lesson") || name.includes("language")) {
    return "learning";
  }

  // Gardening keywords
  if (name.includes("garden") || name.includes("plant") || name.includes("grow") ||
      name.includes("flowers") || name.includes("herbs") || name.includes("vegetables") ||
      name.includes("farming")) {
    return "gardening";
  }

  // Personal development keywords
  if (name.includes("personal") || name.includes("development") || name.includes("growth") ||
      name.includes("self-improve") || name.includes("goal") || name.includes("habit") ||
      name.includes("productivity") || name.includes("time management")) {
    return "personal-dev";
  }

  // Default fallback for unmatched habits
  return "fallback";
}

/**
 * Gets the image path for a habit based on its name or stored image_key.
 * Prioritizes stored image_key, falls back to name-based matching.
 */
export function getHabitImagePath(habit: { image_key?: string | null; name: string }): string {
  // Use stored image_key if available
  if (habit.image_key && habit.image_key in HABIT_IMAGES) {
    return HABIT_IMAGES[habit.image_key as HabitImageKey];
  }

  // Fall back to name-based matching
  const imageKey = getHabitImage(habit.name);
  return HABIT_IMAGES[imageKey];
}
