// Bloom Habit Image Library
// 15 professional SVG illustrations for habit categories

export const HABIT_IMAGES = {
  workout: '/images/habits/workout.svg',
  running: '/images/habits/running.svg',
  walking: '/images/habits/walking.svg',
  reading: '/images/habits/reading.svg',
  studying: '/images/habits/studying.svg',
  'bible-study': '/images/habits/bible-study.svg',
  meditation: '/images/habits/meditation.svg',
  writing: '/images/habits/writing.svg',
  nutrition: '/images/habits/nutrition.svg',
  swimming: '/images/habits/swimming.svg',
  cycling: '/images/habits/cycling.svg',
  learning: '/images/habits/learning.svg',
  gardening: '/images/habits/gardening.svg',
  'personal-dev': '/images/habits/personal-dev.svg',
  fallback: '/images/habits/fallback.svg',
} as const;

export type HabitImageKey = keyof typeof HABIT_IMAGES;

export const HABIT_IMAGE_LIST = Object.entries(HABIT_IMAGES).map(([key, path]) => ({
  key: key as HabitImageKey,
  path,
  label: key.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' '),
}));

/**
 * Get image path for a habit image key
 * Returns fallback image if key is not found
 */
export function getHabitImagePath(key: string | null | undefined): string {
  if (!key) return HABIT_IMAGES.fallback;
  return HABIT_IMAGES[key as HabitImageKey] || HABIT_IMAGES.fallback;
}

/**
 * Get image label for display
 */
export function getHabitImageLabel(key: string | null | undefined): string {
  if (!key) return 'Default';
  const found = HABIT_IMAGE_LIST.find(img => img.key === key);
  return found?.label || 'Default';
}
