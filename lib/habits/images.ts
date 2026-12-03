/**
 * Bloom Habit Photography Library
 * AI-generated lifestyle photographs for habit categories
 * Imported as ES modules for reliable serving with Vercel deployment protection.
 */
import { IMPORTED_PHOTOS } from "./photo-imports";
import { CATEGORY_IMAGES } from "./category-images";

export const HABIT_PHOTOS: Record<string, string> = IMPORTED_PHOTOS;
export { CATEGORY_IMAGES };

export type HabitPhotoKey = keyof typeof HABIT_PHOTOS;

/**
 * Maps habit names to appropriate photo keys based on keyword matching.
 * Covers all common productive habits with flexible keyword detection.
 */
export function getHabitPhotoKey(habitName: string): string {
  const name = habitName.toLowerCase();

  // Running / Jogging
  if (name.includes("run") || name.includes("jog") || name.includes("sprint") ||
      name.includes("marathon") || name.includes("5k") || name.includes("10k") ||
      name.includes("cardio") || name.includes("track")) {
    return "running";
  }

  // Yoga
  if (name.includes("yoga") || name.includes("pilates") || name.includes("asana")) {
    return "yoga";
  }

  // Stretching
  if (name.includes("stretch") || name.includes("flexib") || name.includes("warm up") ||
      name.includes("warm-up") || name.includes("mobility")) {
    return "stretching";
  }

  // Swimming
  if (name.includes("swim") || name.includes("pool") || name.includes("lap") ||
      name.includes("aquatic") || name.includes("water exercise")) {
    return "swimming";
  }

  // Cycling
  if (name.includes("cycl") || name.includes("bike") || name.includes("bicycle") ||
      name.includes("ride") || name.includes("spinning")) {
    return "cycling";
  }

  // Walking / Hiking
  if (name.includes("walk") || name.includes("hike") || name.includes("step") ||
      name.includes("stroll") || name.includes("trekking") || name.includes("trek")) {
    return "walking";
  }

  // Exercise / Gym / Strength (general fitness)
  if (name.includes("workout") || name.includes("gym") || name.includes("exercise") ||
      name.includes("fitness") || name.includes("training") || name.includes("lift") ||
      name.includes("weight") || name.includes("strength") || name.includes("crossfit") ||
      name.includes("push-up") || name.includes("pushup") || name.includes("squat") ||
      name.includes("plank") || name.includes("burpee") || name.includes("hiit") ||
      name.includes("calisthenics") || name.includes("bodyweight")) {
    return "exercise";
  }

  // Dancing
  if (name.includes("dance") || name.includes("dancing") || name.includes("zumba") ||
      name.includes("choreograph")) {
    return "dancing";
  }

  // Reading
  if (name.includes("read") || name.includes("book") || name.includes("novel") ||
      name.includes("literature") || name.includes("chapter") || name.includes("audiobook") ||
      name.includes("kindle") || name.includes("ebook")) {
    return "reading";
  }

  // Studying / Learning
  if (name.includes("study") || name.includes("exam") || name.includes("homework") ||
      name.includes("revision") || name.includes("research") || name.includes("learn") ||
      name.includes("course") || name.includes("class") || name.includes("lecture") ||
      name.includes("tutorial") || name.includes("school") || name.includes("university")) {
    return "studying";
  }

  // Coding / Programming
  if (name.includes("code") || name.includes("coding") || name.includes("program") ||
      name.includes("develop") || name.includes("software") || name.includes("app") ||
      name.includes("web dev") || name.includes("javascript") || name.includes("python") ||
      name.includes("typescript") || name.includes("engineering")) {
    return "coding";
  }

  // Meditation / Mindfulness
  if (name.includes("meditat") || name.includes("mindful") || name.includes("breath") ||
      name.includes("relax") || name.includes("calm") || name.includes("zen") ||
      name.includes("mindfulness") || name.includes("vipassana") || name.includes("focus")) {
    return "meditation";
  }

  // Writing / Journaling
  if (name.includes("write") || name.includes("journal") || name.includes("blog") ||
      name.includes("essay") || name.includes("diary") || name.includes("creative writing") ||
      name.includes("poetry") || name.includes("author")) {
    return "journaling";
  }

  // Gratitude / Reflection
  if (name.includes("gratitude") || name.includes("grateful") || name.includes("thankful") ||
      name.includes("reflect") || name.includes("affirmation") || name.includes("intention")) {
    return "gratitude";
  }

  // Cooking / Meal Prep
  if (name.includes("cook") || name.includes("meal prep") || name.includes("recipe") ||
      name.includes("baking") || name.includes("kitchen") || name.includes("food prep") ||
      name.includes("meal plan")) {
    return "cooking";
  }

  // Healthy Eating / Nutrition
  if (name.includes("eat healthy") || name.includes("nutrition") || name.includes("diet") ||
      name.includes("salad") || name.includes("vegetable") || name.includes("fruit") ||
      name.includes("healthy eating") || name.includes("clean eating") || name.includes("vegan") ||
      name.includes("vegetarian") || name.includes("meal") && !name.includes("prep")) {
    return "healthy-eating";
  }

  // Water / Hydration
  if (name.includes("water") || name.includes("hydrat") || name.includes("drink") ||
      name.includes("gallon") || name.includes("litre") || name.includes("liter")) {
    return "water";
  }

  // Sleeping / Rest
  if (name.includes("sleep") || name.includes("rest") || name.includes("bedtime") ||
      name.includes("nap") || name.includes("early to bed") || name.includes("early night") ||
      name.includes("wind down") || name.includes("sleep hygiene")) {
    return "sleeping";
  }

  // Music / Instrument
  if (name.includes("music") || name.includes("piano") || name.includes("guitar") ||
      name.includes("sing") || name.includes("instrument") || name.includes("practice") ||
      name.includes("violin") || name.includes("drum") || name.includes("song")) {
    return "music";
  }

  // Prayer / Spiritual
  if (name.includes("pray") || name.includes("prayer") || name.includes("bible") ||
      name.includes("scripture") || name.includes("devotional") || name.includes("spiritual") ||
      name.includes("worship") || name.includes("church") || name.includes("quran") ||
      name.includes("torah") || name.includes("faith")) {
    return "prayer";
  }

  // Gardening
  if (name.includes("garden") || name.includes("plant") || name.includes("grow") ||
      name.includes("flowers") || name.includes("herbs") || name.includes("farming") ||
      name.includes("nature") || name.includes("outdoors")) {
    return "gardening";
  }

  // Cleaning / Organizing
  if (name.includes("clean") || name.includes("tidy") || name.includes("organiz") ||
      name.includes("declutter") || name.includes("laundry") || name.includes("chore") ||
      name.includes("housework") || name.includes("vacuum") || name.includes("dishes") ||
      name.includes("make bed") || name.includes("tidying")) {
    return "cleaning";
  }

  // Bible Reading
  if (name.includes("bible") || name.includes("scripture")) {
    return "bible-reading";
  }

  // Language Learning
  if (name.includes("language") || name.includes("vocabulary") || name.includes("vocab")) {
    return "language-learning";
  }

  // Podcast
  if (name.includes("podcast") || name.includes("audio") || name.includes("listen")) {
    return "podcast";
  }

  // Public Speaking
  if (name.includes("speak") || name.includes("presentation") || name.includes("speech") ||
      name.includes("communicat") || name.includes("talk")) {
    return "public-speaking";
  }

  // Puzzles
  if (name.includes("puzzle") || name.includes("problem") || name.includes("logic")) {
    return "puzzles";
  }

  // Sports
  if (name.includes("sport") || name.includes("basketball") || name.includes("soccer") ||
      name.includes("football") || name.includes("tennis") || name.includes("game")) {
    return "sports";
  }

  // Morning Routine
  if (name.includes("morning") || name.includes("wake") || name.includes("sunrise")) {
    return "morning-routine";
  }

  // Drawing
  if (name.includes("draw") || name.includes("sketch") || name.includes("doodle")) {
    return "drawing";
  }

  // Default fallback
  return "fallback";
}

/**
 * Gets the photograph URL for a habit.
 * Priority: 1) User-uploaded image_url, 2) image_key (habit or category), 3) Name-based matching, 4) Fallback
 */
export function getHabitPhotoUrl(habit: {
  image_url?: string | null;
  image_key?: string | null;
  name: string;
  category?: string | null;
}): string {
  // Priority 1: User-uploaded photograph
  if (habit.image_url) {
    return habit.image_url;
  }

  // Priority 2: Stored image key
  if (habit.image_key) {
    // Check habit photos first
    if (habit.image_key in HABIT_PHOTOS) {
      return HABIT_PHOTOS[habit.image_key];
    }
    // Check category images
    if (habit.image_key in CATEGORY_IMAGES) {
      return CATEGORY_IMAGES[habit.image_key];
    }
  }

  // Priority 3: Category fallback — use category cover image
  if (habit.category) {
    const categoryKey = `category-${habit.category}`;
    if (categoryKey in CATEGORY_IMAGES) {
      return CATEGORY_IMAGES[categoryKey];
    }
  }

  // Priority 4: Name-based matching
  const key = getHabitPhotoKey(habit.name);
  if (key in HABIT_PHOTOS) {
    return HABIT_PHOTOS[key];
  }

  // Priority 5: Fallback photograph
  return HABIT_PHOTOS.fallback;
}
