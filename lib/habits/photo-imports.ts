/**
 * Habit photo imports — imported as ES modules so Next.js bundles them
 * into /_next/static/ which works with Vercel deployment protection.
 */
import running from "@/public/images/habits/photos/running.jpg";
import exercise from "@/public/images/habits/photos/exercise.jpg";
import reading from "@/public/images/habits/photos/reading.jpg";
import meditation from "@/public/images/habits/photos/meditation.jpg";
import studying from "@/public/images/habits/photos/studying.jpg";
import journaling from "@/public/images/habits/photos/journaling.jpg";
import walking from "@/public/images/habits/photos/walking.jpg";
import cooking from "@/public/images/habits/photos/cooking.jpg";
import water from "@/public/images/habits/photos/water.jpg";
import sleeping from "@/public/images/habits/photos/sleeping.jpg";
import dancing from "@/public/images/habits/photos/dancing.jpg";
import prayer from "@/public/images/habits/photos/prayer.jpg";
import cycling from "@/public/images/habits/photos/cycling.jpg";
import gardening from "@/public/images/habits/photos/gardening.jpg";
import fallback from "@/public/images/habits/photos/fallback.jpg";
import yoga from "@/public/images/habits/photos/yoga.jpg";
import swimming from "@/public/images/habits/photos/swimming.jpg";
import coding from "@/public/images/habits/photos/coding.jpg";
import music from "@/public/images/habits/photos/music.jpg";
import stretching from "@/public/images/habits/photos/stretching.jpg";
import cleaning from "@/public/images/habits/photos/cleaning.jpg";
import healthyEating from "@/public/images/habits/photos/healthy-eating.jpg";
import gratitude from "@/public/images/habits/photos/gratitude.jpg";
import bibleReading from "@/public/images/habits/photos/bible-reading.jpg";
import languageLearning from "@/public/images/habits/photos/language-learning.jpg";
import podcast from "@/public/images/habits/photos/podcast.jpg";
import publicSpeaking from "@/public/images/habits/photos/public-speaking.jpg";
import puzzles from "@/public/images/habits/photos/puzzles.jpg";
import sports from "@/public/images/habits/photos/sports.jpg";
import morningRoutine from "@/public/images/habits/photos/morning-routine.jpg";
import drawing from "@/public/images/habits/photos/drawing.jpg";

export const IMPORTED_PHOTOS: Record<string, string> = {
  running: running.src,
  exercise: exercise.src,
  reading: reading.src,
  meditation: meditation.src,
  studying: studying.src,
  journaling: journaling.src,
  walking: walking.src,
  cooking: cooking.src,
  water: water.src,
  sleeping: sleeping.src,
  dancing: dancing.src,
  prayer: prayer.src,
  cycling: cycling.src,
  gardening: gardening.src,
  fallback: fallback.src,
  yoga: yoga.src,
  swimming: swimming.src,
  coding: coding.src,
  music: music.src,
  stretching: stretching.src,
  cleaning: cleaning.src,
  "healthy-eating": healthyEating.src,
  gratitude: gratitude.src,
  "bible-reading": bibleReading.src,
  "language-learning": languageLearning.src,
  podcast: podcast.src,
  "public-speaking": publicSpeaking.src,
  puzzles: puzzles.src,
  sports: sports.src,
  "morning-routine": morningRoutine.src,
  drawing: drawing.src,
};
