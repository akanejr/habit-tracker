/**
 * Habit Library — Client-side data layer for the Discover Habits experience.
 * Fetches categories and suggested habits from the habit_library and habit_categories tables.
 */
import { createClient } from "@/lib/supabase/client";
import type { Database } from "@/types/database";

export type HabitCategory = Database["public"]["Tables"]["habit_categories"]["Row"] & {
  habit_count?: number;
};

export type LibraryHabit = Database["public"]["Tables"]["habit_library"]["Row"];

let categoriesCache: HabitCategory[] | null = null;
let habitsCache: LibraryHabit[] | null = null;

/** Fetch all categories with habit counts */
export async function fetchCategories(): Promise<HabitCategory[]> {
  if (categoriesCache) return categoriesCache;

  const supabase = createClient();

  const { data: categories, error } = await supabase
    .from("habit_categories")
    .select("*")
    .order("display_order", { ascending: true });

  if (error) {
    console.error("Failed to fetch categories:", error);
    return [];
  }

  // Fetch habit counts per category
  const { data: counts } = await supabase
    .from("habit_library")
    .select("category_id");

  const countMap: Record<string, number> = {};
  if (counts) {
    for (const h of counts) {
      countMap[h.category_id] = (countMap[h.category_id] || 0) + 1;
    }
  }

  categoriesCache = categories.map((c) => ({
    ...c,
    habit_count: countMap[c.id] || 0,
  }));

  return categoriesCache;
}

/** Fetch all library habits, optionally filtered by category */
export async function fetchLibraryHabits(categoryId?: string): Promise<LibraryHabit[]> {
  const supabase = createClient();

  let query = supabase
    .from("habit_library")
    .select("*")
    .order("display_order", { ascending: true });

  if (categoryId) {
    query = query.eq("category_id", categoryId);
  }

  const { data, error } = await query;

  if (error) {
    console.error("Failed to fetch library habits:", error);
    return [];
  }

  return data || [];
}

/** Fetch all library habits (cached) */
export async function fetchAllLibraryHabits(): Promise<LibraryHabit[]> {
  if (habitsCache) return habitsCache;

  const supabase = createClient();
  const { data, error } = await supabase
    .from("habit_library")
    .select("*")
    .order("display_order", { ascending: true });

  if (error) {
    console.error("Failed to fetch all library habits:", error);
    return [];
  }

  habitsCache = data || [];
  return habitsCache;
}

/** Search library habits by name */
export async function searchLibraryHabits(query: string): Promise<LibraryHabit[]> {
  const all = await fetchAllLibraryHabits();
  const q = query.toLowerCase().trim();
  if (!q) return all;
  return all.filter(
    (h) =>
      h.name.toLowerCase().includes(q) ||
      (h.description && h.description.toLowerCase().includes(q))
  );
}
