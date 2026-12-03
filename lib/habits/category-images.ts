/**
 * Category cover image imports — ES modules for Vercel deployment protection compatibility.
 */
import reading from "@/public/images/categories/reading.jpg";
import fitness from "@/public/images/categories/fitness.jpg";
import nutrition from "@/public/images/categories/nutrition.jpg";
import spirituality from "@/public/images/categories/spirituality.jpg";
import productivity from "@/public/images/categories/productivity.jpg";
import mentalHealth from "@/public/images/categories/mental-health.jpg";
import sleep from "@/public/images/categories/sleep.jpg";
import relationships from "@/public/images/categories/relationships.jpg";
import career from "@/public/images/categories/career.jpg";
import finance from "@/public/images/categories/finance.jpg";
import creativity from "@/public/images/categories/creativity.jpg";
import home from "@/public/images/categories/home.jpg";

export const CATEGORY_IMAGES: Record<string, string> = {
  "category-reading": reading.src,
  "category-fitness": fitness.src,
  "category-nutrition": nutrition.src,
  "category-spirituality": spirituality.src,
  "category-productivity": productivity.src,
  "category-mental-health": mentalHealth.src,
  "category-sleep": sleep.src,
  "category-relationships": relationships.src,
  "category-career": career.src,
  "category-finance": finance.src,
  "category-creativity": creativity.src,
  "category-home": home.src,
};

/** Get category cover image URL by image_key */
export function getCategoryImageUrl(imageKey: string | null): string | null {
  if (!imageKey) return null;
  return CATEGORY_IMAGES[imageKey] ?? null;
}
