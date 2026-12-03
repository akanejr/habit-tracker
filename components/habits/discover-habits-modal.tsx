"use client";

import { useState, useEffect, useCallback, useRef, type FormEvent } from "react";
import { createClient } from "@/lib/supabase/client";
import { getCategoryImageUrl } from "@/lib/habits/category-images";
import {
  fetchCategories,
  fetchLibraryHabits,
  searchLibraryHabits,
  type HabitCategory,
  type LibraryHabit,
} from "@/lib/habits/library";

type DiscoverHabitsModalProps = {
  userId: string;
  demo: boolean;
  enabled: boolean;
  onClose: () => void;
  onAddHabit: (data: {
    name: string;
    description: string | null;
    preferred_time: string | null;
    image_url: string | null;
    image_key: string | null;
    category: string | null;
  }) => Promise<void>;
};

type View = "categories" | "category-detail" | "search" | "custom";

export function DiscoverHabitsModal({
  userId,
  demo,
  enabled,
  onClose,
  onAddHabit,
}: DiscoverHabitsModalProps) {
  const [view, setView] = useState<View>("categories");
  const [categories, setCategories] = useState<HabitCategory[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<HabitCategory | null>(null);
  const [habits, setHabits] = useState<LibraryHabit[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<LibraryHabit[]>([]);
  const [adding, setAdding] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [addedIds, setAddedIds] = useState<Set<string>>(new Set());

  // Custom habit form
  const [customName, setCustomName] = useState("");
  const [customDesc, setCustomDesc] = useState("");
  const [customTime, setCustomTime] = useState("");
  const [customCategory, setCustomCategory] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetchCategories().then((cats) => {
      setCategories(cats);
      setLoading(false);
    });
  }, []);

  const handleCategoryClick = useCallback(async (cat: HabitCategory) => {
    setSelectedCategory(cat);
    setView("category-detail");
    setLoading(true);
    const catHabits = await fetchLibraryHabits(cat.id);
    setHabits(catHabits);
    setLoading(false);
  }, []);

  const handleSearch = useCallback(async (query: string) => {
    setSearchQuery(query);
    if (query.trim().length > 0) {
      setView("search");
      const results = await searchLibraryHabits(query);
      setSearchResults(results);
    } else {
      setView("categories");
      setSearchResults([]);
    }
  }, []);

  const handleBack = useCallback(() => {
    setView("categories");
    setSelectedCategory(null);
    setSearchQuery("");
    setSearchResults([]);
  }, []);

  const handleAddLibraryHabit = useCallback(
    async (habit: LibraryHabit) => {
      if (!enabled || adding) return;
      setAdding(habit.id);
      setError("");
      try {
        await onAddHabit({
          name: habit.name,
          description: habit.description,
          preferred_time: null,
          image_url: null,
          image_key: habit.image_key,
          category: habit.category_id,
        });
        setAddedIds((prev) => new Set(prev).add(habit.id));
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to add habit.");
      } finally {
        setAdding(null);
      }
    },
    [enabled, adding, onAddHabit]
  );

  const handleCustomSubmit = useCallback(
    async (e: FormEvent) => {
      e.preventDefault();
      if (!customName.trim()) {
        setError("Please enter a habit name.");
        return;
      }
      setSubmitting(true);
      setError("");
      try {
        await onAddHabit({
          name: customName.trim(),
          description: customDesc.trim() || null,
          preferred_time: customTime || null,
          image_url: null,
          image_key: null,
          category: customCategory || null,
        });
        setCustomName("");
        setCustomDesc("");
        setCustomTime("");
        setCustomCategory("");
        onClose();
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to create habit.");
      } finally {
        setSubmitting(false);
      }
    },
    [customName, customDesc, customTime, customCategory, onAddHabit, onClose]
  );

  const currentHabits = view === "search" ? searchResults : habits;

  return (
    <div
      className="bloom-discover-backdrop"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      role="dialog"
      aria-modal="true"
    >
      <div className="bloom-discover">
        {/* Header */}
        <div className="bloom-discover-header">
          <div className="bloom-discover-header-top">
            {view !== "categories" && (
              <button className="bloom-discover-back" onClick={handleBack} type="button" aria-label="Back">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M19 12H5M12 19l-7-7 7-7" />
                </svg>
              </button>
            )}
            <h2 className="bloom-discover-title">
              {view === "categories" && "Discover Habits"}
              {view === "category-detail" && selectedCategory?.name}
              {view === "search" && `Search: "${searchQuery}"`}
              {view === "custom" && "Create Custom Habit"}
            </h2>
            <button className="bloom-discover-close" onClick={onClose} type="button" aria-label="Close">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M18 6L6 18M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Search bar */}
          {view !== "custom" && (
            <div className="bloom-discover-search">
              <svg className="bloom-discover-search-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8" />
                <path d="M21 21l-4.35-4.35" />
              </svg>
              <input
                ref={searchRef}
                type="text"
                className="bloom-discover-search-input"
                placeholder="Search 177 habits..."
                value={searchQuery}
                onChange={(e) => handleSearch(e.target.value)}
              />
              {searchQuery && (
                <button
                  className="bloom-discover-search-clear"
                  onClick={() => handleSearch("")}
                  type="button"
                  aria-label="Clear search"
                >
                  ✕
                </button>
              )}
            </div>
          )}
        </div>

        {/* Content */}
        <div className="bloom-discover-content">
          {loading && (
            <div className="bloom-discover-loading">
              <div className="bloom-discover-spinner" />
              <p>Loading...</p>
            </div>
          )}

          {/* Categories Grid */}
          {!loading && view === "categories" && (
            <>
              <div className="bloom-discover-categories">
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    className="bloom-discover-category"
                    onClick={() => handleCategoryClick(cat)}
                    type="button"
                  >
                    <div className="bloom-discover-category-img">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={getCategoryImageUrl(cat.image_key) || ""}
                        alt=""
                        loading="lazy"
                      />
                      <div className="bloom-discover-category-scrim" />
                    </div>
                    <div className="bloom-discover-category-info">
                      <span className="bloom-discover-category-icon">{cat.icon}</span>
                      <h3 className="bloom-discover-category-name">{cat.name}</h3>
                      <p className="bloom-discover-category-count">
                        {cat.habit_count} {cat.habit_count === 1 ? "habit" : "habits"}
                      </p>
                    </div>
                  </button>
                ))}
              </div>

              {/* Custom habit link */}
              <button
                className="bloom-discover-custom-link"
                onClick={() => setView("custom")}
                type="button"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 5v14M5 12h14" />
                </svg>
                <span>Create a custom habit</span>
              </button>
            </>
          )}

          {/* Category Detail / Search Results */}
          {!loading && (view === "category-detail" || view === "search") && (
            <>
              {currentHabits.length === 0 ? (
                <div className="bloom-discover-empty">
                  <p>No habits found.</p>
                </div>
              ) : (
                <div className="bloom-discover-habits">
                  {currentHabits.map((habit) => {
                    const isAdded = addedIds.has(habit.id);
                    const isAdding = adding === habit.id;
                    return (
                      <div key={habit.id} className="bloom-discover-habit">
                        <div className="bloom-discover-habit-info">
                          <h4 className="bloom-discover-habit-name">{habit.name}</h4>
                          {habit.description && (
                            <p className="bloom-discover-habit-desc">{habit.description}</p>
                          )}
                          <div className="bloom-discover-habit-tags">
                            {habit.supports_timer && (
                              <span className="bloom-discover-tag">⏱ Timer</span>
                            )}
                          </div>
                        </div>
                        <button
                          className={`bloom-discover-add-btn${isAdded ? " added" : ""}`}
                          onClick={() => handleAddLibraryHabit(habit)}
                          disabled={!enabled || isAdding || isAdded}
                          type="button"
                        >
                          {isAdding ? (
                            <span className="bloom-discover-add-spinner" />
                          ) : isAdded ? (
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M5 12.5l4.5 4.5L19 7.5" />
                            </svg>
                          ) : (
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M12 5v14M5 12h14" />
                            </svg>
                          )}
                          <span>{isAdded ? "Added" : "Add"}</span>
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}

          {/* Custom Habit Form */}
          {!loading && view === "custom" && (
            <form onSubmit={(e) => void handleCustomSubmit(e)} className="bloom-discover-custom-form">
              <div className="bloom-discover-field">
                <label htmlFor="custom-habit-name">Habit Name</label>
                <input
                  id="custom-habit-name"
                  type="text"
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  placeholder="e.g. Morning Run, Read 30 minutes"
                  maxLength={120}
                  autoFocus
                  disabled={!enabled}
                />
              </div>

              <div className="bloom-discover-field">
                <label htmlFor="custom-habit-desc">Description (optional)</label>
                <textarea
                  id="custom-habit-desc"
                  value={customDesc}
                  onChange={(e) => setCustomDesc(e.target.value)}
                  placeholder="What does this habit involve?"
                  maxLength={500}
                  disabled={!enabled}
                />
              </div>

              <div className="bloom-discover-field">
                <label htmlFor="custom-habit-category">Category (optional)</label>
                <select
                  id="custom-habit-category"
                  value={customCategory}
                  onChange={(e) => setCustomCategory(e.target.value)}
                  disabled={!enabled}
                >
                  <option value="">No category</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.icon} {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="bloom-discover-field">
                <label htmlFor="custom-habit-time">Preferred time (optional)</label>
                <input
                  id="custom-habit-time"
                  type="time"
                  value={customTime}
                  onChange={(e) => setCustomTime(e.target.value)}
                  disabled={!enabled}
                />
              </div>

              {error && <p className="bloom-discover-error">{error}</p>}

              <button
                type="submit"
                className="bloom-discover-submit"
                disabled={!enabled || submitting || !customName.trim()}
              >
                {submitting ? "Creating..." : "Create Habit"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
