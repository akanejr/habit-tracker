"use client";

import { useState, useEffect, useCallback, useRef, type FormEvent } from "react";
import { getCategoryImageUrl } from "@/lib/habits/category-images";
import {
  getCategories,
  getHabitsByCategory,
  searchHabits,
  getPopularHabits,
  getCategoryById,
  filterHabits,
  getSearchSuggestions,
  type CatalogCategory,
  type CatalogHabit,
} from "@/lib/habits/catalog";
import { getHabitPhotoUrl } from "@/lib/habits/images";

type FilterState = {
  timerSupport?: boolean;
  timeRequired?: "quick" | "medium" | "long";
  difficulty?: "easy" | "moderate" | "challenging";
  tags?: string[];
};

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

type View = "categories" | "category-detail" | "search" | "custom" | "habit-detail" | "configure";

type HabitConfig = {
  frequency: "daily" | "weekly" | "custom";
  customDays: string[];
  preferredTime: string;
  weeklyGoal: number;
  goalType: "minutes" | "sessions";
};

export function DiscoverHabitsModal({
  userId,
  demo,
  enabled,
  onClose,
  onAddHabit,
}: DiscoverHabitsModalProps) {
  const [view, setView] = useState<View>("categories");
  const [categories] = useState<CatalogCategory[]>(getCategories());
  const [popularHabits] = useState<CatalogHabit[]>(getPopularHabits(8));
  const [selectedCategory, setSelectedCategory] = useState<CatalogCategory | null>(null);
  const [selectedHabit, setSelectedHabit] = useState<CatalogHabit | null>(null);
  const [habits, setHabits] = useState<CatalogHabit[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<CatalogHabit[]>([]);
  const [searchSuggestions, setSearchSuggestions] = useState<string[]>([]);
  const [searchHistory, setSearchHistory] = useState<string[]>([]);
  const [adding, setAdding] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [addedIds, setAddedIds] = useState<Set<string>>(new Set());
  
  // Filter state
  const [filters, setFilters] = useState<FilterState>({});
  const [showFilters, setShowFilters] = useState(false);

  // Configuration state
  const [habitToConfigure, setHabitToConfigure] = useState<CatalogHabit | null>(null);
  const [habitConfig, setHabitConfig] = useState<HabitConfig>({
    frequency: "daily",
    customDays: [],
    preferredTime: "",
    weeklyGoal: 3,
    goalType: "sessions",
  });

  // Custom habit form
  const [customName, setCustomName] = useState("");
  const [customDesc, setCustomDesc] = useState("");
  const [customTime, setCustomTime] = useState("");
  const [customCategory, setCustomCategory] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const searchRef = useRef<HTMLInputElement>(null);

  const handleCategoryClick = useCallback((cat: CatalogCategory) => {
    setSelectedCategory(cat);
    setView("category-detail");
    const catHabits = getHabitsByCategory(cat.id);
    setHabits(catHabits);
  }, []);

  const handleSearch = useCallback((query: string) => {
    setSearchQuery(query);
    
    // Update suggestions
    if (query.trim().length >= 2) {
      const suggestions = getSearchSuggestions(query, 5);
      setSearchSuggestions(suggestions);
    } else {
      setSearchSuggestions([]);
    }
    
    if (query.trim().length > 0) {
      setView("search");
      const results = searchHabits(query);
      setSearchResults(results);
    } else {
      setView("categories");
      setSearchResults([]);
    }
  }, []);

  const handleSuggestionClick = useCallback((suggestion: string) => {
    handleSearch(suggestion);
    
    // Add to search history
    setSearchHistory(prev => {
      const filtered = prev.filter(s => s.toLowerCase() !== suggestion.toLowerCase());
      return [suggestion, ...filtered].slice(0, 10); // Keep last 10
    });
  }, [handleSearch]);

  const handleSearchSubmit = useCallback(() => {
    if (searchQuery.trim()) {
      // Add to search history
      setSearchHistory(prev => {
        const filtered = prev.filter(s => s.toLowerCase() !== searchQuery.toLowerCase());
        return [searchQuery, ...filtered].slice(0, 10); // Keep last 10
      });
    }
    setSearchSuggestions([]);
  }, [searchQuery]);

  const clearSearchHistory = useCallback(() => {
    setSearchHistory([]);
  }, []);

  const handleBack = useCallback(() => {
    if (view === "habit-detail") {
      // Go back to previous view (category-detail or search)
      setView(selectedCategory ? "category-detail" : searchQuery ? "search" : "categories");
      setSelectedHabit(null);
    } else if (view === "configure") {
      // Go back to habit detail
      setView("habit-detail");
      setHabitToConfigure(null);
    } else {
      setView("categories");
      setSelectedCategory(null);
      setSearchQuery("");
      setSearchResults([]);
    }
  }, [view, selectedCategory, searchQuery]);

  const handleHabitClick = useCallback((habit: CatalogHabit) => {
    setSelectedHabit(habit);
    setView("habit-detail");
  }, []);

  const handleFilterToggle = useCallback((key: keyof FilterState, value: any) => {
    setFilters((prev) => {
      const newFilters = { ...prev };
      
      if (key === "tags") {
        // Handle tags array
        const tags = newFilters.tags || [];
        const tagIndex = tags.indexOf(value);
        if (tagIndex >= 0) {
          tags.splice(tagIndex, 1);
          if (tags.length === 0) {
            delete newFilters.tags;
          }
        } else {
          tags.push(value);
          newFilters.tags = tags;
        }
      } else {
        // Handle single value filters (toggle on/off)
        if (newFilters[key] === value) {
          delete newFilters[key];
        } else {
          newFilters[key] = value;
        }
      }
      
      return newFilters;
    });
  }, []);

  const handleClearFilters = useCallback(() => {
    setFilters({});
  }, []);

  const hasActiveFilters = Object.keys(filters).length > 0;

  const handleAddLibraryHabit = useCallback(
    (habit: CatalogHabit) => {
      if (!enabled || adding) return;
      
      // Pre-fill configuration based on habit metadata
      const defaultConfig: HabitConfig = {
        frequency: "daily",
        customDays: [],
        preferredTime: "",
        weeklyGoal: habit.supports_timer ? 3 : 5,
        goalType: habit.supports_timer ? "minutes" : "sessions",
      };
      
      setHabitToConfigure(habit);
      setHabitConfig(defaultConfig);
      setView("configure");
    },
    [enabled, adding]
  );

  const handleQuickAdd = useCallback(
    async (habit: CatalogHabit) => {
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

  const handleConfigSubmit = useCallback(
    async (e: FormEvent) => {
      e.preventDefault();
      if (!habitToConfigure || !enabled) return;
      
      setAdding(habitToConfigure.id);
      setError("");
      
      try {
        await onAddHabit({
          name: habitToConfigure.name,
          description: habitToConfigure.description,
          preferred_time: habitConfig.preferredTime || null,
          image_url: null,
          image_key: habitToConfigure.image_key,
          category: habitToConfigure.category_id,
        });
        
        setAddedIds((prev) => new Set(prev).add(habitToConfigure.id));
        setHabitToConfigure(null);
        setView("categories");
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to add habit.");
      } finally {
        setAdding(null);
      }
    },
    [habitToConfigure, habitConfig, enabled, onAddHabit]
  );

  const handleDayToggle = useCallback((day: string) => {
    setHabitConfig((prev) => {
      const days = prev.customDays.includes(day)
        ? prev.customDays.filter(d => d !== day)
        : [...prev.customDays, day];
      return { ...prev, customDays: days };
    });
  }, []);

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

  // Apply filters to current habits
  const applyFilters = useCallback((habitsList: CatalogHabit[]) => {
    if (!hasActiveFilters) return habitsList;
    
    return habitsList.filter((habit) => {
      // Filter by timer support
      if (filters.timerSupport !== undefined && habit.supports_timer !== filters.timerSupport) {
        return false;
      }
      
      // Filter by time required
      if (filters.timeRequired && habit.time_required !== filters.timeRequired) {
        return false;
      }
      
      // Filter by difficulty
      if (filters.difficulty && habit.difficulty !== filters.difficulty) {
        return false;
      }
      
      // Filter by tags (habit must have at least one of the selected tags)
      if (filters.tags && filters.tags.length > 0) {
        if (!habit.tags || !filters.tags.some(tag => habit.tags!.includes(tag))) {
          return false;
        }
      }
      
      return true;
    });
  }, [filters, hasActiveFilters]);

  const currentHabits = applyFilters(view === "search" ? searchResults : habits);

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
              {view === "habit-detail" && selectedHabit?.name}
              {view === "configure" && "Configure Habit"}
            </h2>
            <button className="bloom-discover-close" onClick={onClose} type="button" aria-label="Close">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M18 6L6 18M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Search bar */}
          {view !== "custom" && (
            <div className="bloom-discover-search-wrapper">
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
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      handleSearchSubmit();
                    }
                  }}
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
              
              {/* Search suggestions dropdown */}
              {searchSuggestions.length > 0 && (
                <div className="bloom-discover-suggestions">
                  {searchSuggestions.map((suggestion, idx) => (
                    <button
                      key={idx}
                      className="bloom-discover-suggestion"
                      onClick={() => handleSuggestionClick(suggestion)}
                      type="button"
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="11" cy="11" r="8" />
                        <path d="M21 21l-4.35-4.35" />
                      </svg>
                      <span>{suggestion}</span>
                    </button>
                  ))}
                </div>
              )}
              
              {/* Search history (shown when input is empty and history exists) */}
              {!searchQuery && searchHistory.length > 0 && searchRef.current === document.activeElement && (
                <div className="bloom-discover-suggestions">
                  <div className="bloom-discover-suggestions-header">
                    <span>Recent searches</span>
                    <button
                      className="bloom-discover-suggestions-clear"
                      onClick={clearSearchHistory}
                      type="button"
                    >
                      Clear
                    </button>
                  </div>
                  {searchHistory.slice(0, 5).map((historyItem, idx) => (
                    <button
                      key={idx}
                      className="bloom-discover-suggestion"
                      onClick={() => handleSuggestionClick(historyItem)}
                      type="button"
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="12" cy="12" r="10" />
                        <polyline points="12 6 12 12 16 14" />
                      </svg>
                      <span>{historyItem}</span>
                    </button>
                  ))}
                </div>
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
              {/* Popular Habits Section */}
              <div className="bloom-discover-popular">
                <h3 className="bloom-discover-section-title">Popular Habits</h3>
                <div className="bloom-discover-popular-grid">
                  {popularHabits.map((habit) => {
                    const isAdded = addedIds.has(habit.id);
                    const isAdding = adding === habit.id;
                    const category = getCategoryById(habit.category_id);
                    const imageUrl = getHabitPhotoUrl({
                      image_key: habit.image_key,
                      name: habit.name,
                      category: habit.category_id,
                    });
                    
                    return (
                      <div key={habit.id} className="bloom-discover-popular-card">
                        <button
                          className="bloom-discover-popular-content"
                          onClick={() => handleHabitClick(habit)}
                          type="button"
                        >
                          <div className="bloom-discover-popular-img">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={imageUrl} alt="" loading="lazy" />
                            <div className="bloom-discover-popular-scrim" />
                          </div>
                          <div className="bloom-discover-popular-info">
                            {category && (
                              <span className="bloom-discover-popular-category">
                                {category.icon} {category.name}
                              </span>
                            )}
                            <h4 className="bloom-discover-popular-name">{habit.name}</h4>
                            {habit.description && (
                              <p className="bloom-discover-popular-desc">{habit.description}</p>
                            )}
                          </div>
                        </button>
                        <button
                          className={`bloom-discover-popular-add${isAdded ? " added" : ""}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleAddLibraryHabit(habit);
                          }}
                          disabled={!enabled || isAdding || isAdded}
                          type="button"
                          aria-label={isAdded ? "Added" : `Add ${habit.name}`}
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
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* All Categories */}
              <h3 className="bloom-discover-section-title">All Categories</h3>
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
              {/* Filter Controls */}
              <div className="bloom-discover-filters">
                <button
                  className={`bloom-discover-filter-toggle${showFilters ? " active" : ""}`}
                  onClick={() => setShowFilters(!showFilters)}
                  type="button"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
                  </svg>
                  <span>Filters</span>
                  {hasActiveFilters && (
                    <span className="bloom-discover-filter-badge">
                      {Object.keys(filters).length}
                    </span>
                  )}
                </button>
                
                {hasActiveFilters && (
                  <button
                    className="bloom-discover-filter-clear"
                    onClick={handleClearFilters}
                    type="button"
                  >
                    Clear all
                  </button>
                )}
              </div>

              {/* Filter Chips */}
              {showFilters && (
                <div className="bloom-discover-filter-panel">
                  {/* Timer Support */}
                  <div className="bloom-discover-filter-group">
                    <label className="bloom-discover-filter-label">Timer Support</label>
                    <div className="bloom-discover-filter-chips">
                      <button
                        className={`bloom-discover-filter-chip${filters.timerSupport === true ? " active" : ""}`}
                        onClick={() => handleFilterToggle("timerSupport", true)}
                        type="button"
                      >
                        ⏱ With Timer
                      </button>
                      <button
                        className={`bloom-discover-filter-chip${filters.timerSupport === false ? " active" : ""}`}
                        onClick={() => handleFilterToggle("timerSupport", false)}
                        type="button"
                      >
                        ✓ Quick Complete
                      </button>
                    </div>
                  </div>

                  {/* Time Required */}
                  <div className="bloom-discover-filter-group">
                    <label className="bloom-discover-filter-label">Time Required</label>
                    <div className="bloom-discover-filter-chips">
                      <button
                        className={`bloom-discover-filter-chip${filters.timeRequired === "quick" ? " active" : ""}`}
                        onClick={() => handleFilterToggle("timeRequired", "quick")}
                        type="button"
                      >
                        ⚡ Quick
                      </button>
                      <button
                        className={`bloom-discover-filter-chip${filters.timeRequired === "medium" ? " active" : ""}`}
                        onClick={() => handleFilterToggle("timeRequired", "medium")}
                        type="button"
                      >
                        ⏰ Medium
                      </button>
                      <button
                        className={`bloom-discover-filter-chip${filters.timeRequired === "long" ? " active" : ""}`}
                        onClick={() => handleFilterToggle("timeRequired", "long")}
                        type="button"
                      >
                        📅 Long
                      </button>
                    </div>
                  </div>

                  {/* Difficulty */}
                  <div className="bloom-discover-filter-group">
                    <label className="bloom-discover-filter-label">Difficulty</label>
                    <div className="bloom-discover-filter-chips">
                      <button
                        className={`bloom-discover-filter-chip${filters.difficulty === "easy" ? " active" : ""}`}
                        onClick={() => handleFilterToggle("difficulty", "easy")}
                        type="button"
                      >
                        Easy
                      </button>
                      <button
                        className={`bloom-discover-filter-chip${filters.difficulty === "moderate" ? " active" : ""}`}
                        onClick={() => handleFilterToggle("difficulty", "moderate")}
                        type="button"
                      >
                        Moderate
                      </button>
                      <button
                        className={`bloom-discover-filter-chip${filters.difficulty === "challenging" ? " active" : ""}`}
                        onClick={() => handleFilterToggle("difficulty", "challenging")}
                        type="button"
                      >
                        Challenging
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Results count */}
              {hasActiveFilters && (
                <p className="bloom-discover-results-count">
                  {currentHabits.length} {currentHabits.length === 1 ? "habit" : "habits"} found
                </p>
              )}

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
                        <button
                          className="bloom-discover-habit-info"
                          onClick={() => handleHabitClick(habit)}
                          type="button"
                        >
                          <h4 className="bloom-discover-habit-name">{habit.name}</h4>
                          {habit.description && (
                            <p className="bloom-discover-habit-desc">{habit.description}</p>
                          )}
                          <div className="bloom-discover-habit-tags">
                            {habit.supports_timer && (
                              <span className="bloom-discover-tag">⏱ Timer</span>
                            )}
                            {habit.time_required && (
                              <span className="bloom-discover-tag">
                                {habit.time_required === "quick" ? "⚡ Quick" : 
                                 habit.time_required === "medium" ? "⏰ Medium" : "📅 Long"}
                              </span>
                            )}
                          </div>
                        </button>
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

          {/* Habit Detail View */}
          {!loading && view === "habit-detail" && selectedHabit && (() => {
            const category = getCategoryById(selectedHabit.category_id);
            const imageUrl = getHabitPhotoUrl({
              image_key: selectedHabit.image_key,
              name: selectedHabit.name,
              category: selectedHabit.category_id,
            });
            const isAdded = addedIds.has(selectedHabit.id);
            const isAdding = adding === selectedHabit.id;

            return (
              <div className="bloom-discover-detail">
                <div className="bloom-discover-detail-image">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={imageUrl} alt={selectedHabit.name} />
                  <div className="bloom-discover-detail-scrim" />
                </div>
                
                <div className="bloom-discover-detail-content">
                  {category && (
                    <div className="bloom-discover-detail-category">
                      <span className="bloom-discover-detail-category-icon">{category.icon}</span>
                      <span>{category.name}</span>
                    </div>
                  )}
                  
                  <h3 className="bloom-discover-detail-title">{selectedHabit.name}</h3>
                  
                  {selectedHabit.description && (
                    <p className="bloom-discover-detail-description">{selectedHabit.description}</p>
                  )}

                  <div className="bloom-discover-detail-meta">
                    {selectedHabit.supports_timer && (
                      <div className="bloom-discover-detail-meta-item">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <circle cx="12" cy="12" r="10" />
                          <polyline points="12 6 12 12 16 14" />
                        </svg>
                        <span>Timer supported</span>
                      </div>
                    )}
                    
                    {selectedHabit.time_required && (
                      <div className="bloom-discover-detail-meta-item">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
                        </svg>
                        <span>
                          {selectedHabit.time_required === "quick" ? "Quick (5-10 min)" :
                           selectedHabit.time_required === "medium" ? "Medium (15-30 min)" :
                           "Long (30+ min)"}
                        </span>
                      </div>
                    )}

                    {selectedHabit.difficulty && (
                      <div className="bloom-discover-detail-meta-item">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                        </svg>
                        <span>
                          {selectedHabit.difficulty === "easy" ? "Easy" :
                           selectedHabit.difficulty === "moderate" ? "Moderate" :
                           "Challenging"}
                        </span>
                      </div>
                    )}
                  </div>

                  {selectedHabit.tags && selectedHabit.tags.length > 0 && (
                    <div className="bloom-discover-detail-tags">
                      {selectedHabit.tags.map((tag) => (
                        <span key={tag} className="bloom-discover-detail-tag">
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}

                  <button
                    className={`bloom-discover-detail-add${isAdded ? " added" : ""}`}
                    onClick={() => handleAddLibraryHabit(selectedHabit)}
                    disabled={!enabled || isAdding || isAdded}
                    type="button"
                  >
                    {isAdding ? (
                      <>
                        <span className="bloom-discover-add-spinner" />
                        <span>Adding...</span>
                      </>
                    ) : isAdded ? (
                      <>
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M5 12.5l4.5 4.5L19 7.5" />
                        </svg>
                        <span>Added to Your Habits</span>
                      </>
                    ) : (
                      <>
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M12 5v14M5 12h14" />
                        </svg>
                        <span>Add to My Habits</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })()}

          {/* Configure Habit View */}
          {!loading && view === "configure" && habitToConfigure && (() => {
            const category = getCategoryById(habitToConfigure.category_id);
            const imageUrl = getHabitPhotoUrl({
              image_key: habitToConfigure.image_key,
              name: habitToConfigure.name,
              category: habitToConfigure.category_id,
            });
            const isAdding = adding === habitToConfigure.id;
            const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

            return (
              <div className="bloom-discover-configure">
                <div className="bloom-discover-configure-header">
                  <div className="bloom-discover-configure-image">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={imageUrl} alt={habitToConfigure.name} />
                  </div>
                  <div className="bloom-discover-configure-info">
                    {category && (
                      <span className="bloom-discover-configure-category">
                        {category.icon} {category.name}
                      </span>
                    )}
                    <h3 className="bloom-discover-configure-title">{habitToConfigure.name}</h3>
                  </div>
                </div>

                <form onSubmit={(e) => void handleConfigSubmit(e)} className="bloom-discover-configure-form">
                  {/* Frequency */}
                  <div className="bloom-discover-configure-section">
                    <label className="bloom-discover-configure-label">How often?</label>
                    <div className="bloom-discover-configure-options">
                      <button
                        type="button"
                        className={`bloom-discover-configure-option${habitConfig.frequency === "daily" ? " active" : ""}`}
                        onClick={() => setHabitConfig(prev => ({ ...prev, frequency: "daily" }))}
                      >
                        Daily
                      </button>
                      <button
                        type="button"
                        className={`bloom-discover-configure-option${habitConfig.frequency === "weekly" ? " active" : ""}`}
                        onClick={() => setHabitConfig(prev => ({ ...prev, frequency: "weekly" }))}
                      >
                        Weekly
                      </button>
                      <button
                        type="button"
                        className={`bloom-discover-configure-option${habitConfig.frequency === "custom" ? " active" : ""}`}
                        onClick={() => setHabitConfig(prev => ({ ...prev, frequency: "custom" }))}
                      >
                        Custom
                      </button>
                    </div>
                  </div>

                  {/* Custom Days */}
                  {habitConfig.frequency === "custom" && (
                    <div className="bloom-discover-configure-section">
                      <label className="bloom-discover-configure-label">Select days</label>
                      <div className="bloom-discover-configure-days">
                        {days.map(day => (
                          <button
                            key={day}
                            type="button"
                            className={`bloom-discover-configure-day${habitConfig.customDays.includes(day) ? " active" : ""}`}
                            onClick={() => handleDayToggle(day)}
                          >
                            {day}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Preferred Time */}
                  <div className="bloom-discover-configure-section">
                    <label className="bloom-discover-configure-label" htmlFor="config-time">
                      Preferred time (optional)
                    </label>
                    <input
                      id="config-time"
                      type="time"
                      className="bloom-discover-configure-input"
                      value={habitConfig.preferredTime}
                      onChange={(e) => setHabitConfig(prev => ({ ...prev, preferredTime: e.target.value }))}
                      disabled={!enabled}
                    />
                  </div>

                  {/* Weekly Goal */}
                  <div className="bloom-discover-configure-section">
                    <label className="bloom-discover-configure-label">
                      Weekly goal
                    </label>
                    <div className="bloom-discover-configure-goal">
                      <input
                        type="number"
                        min="1"
                        max="60"
                        className="bloom-discover-configure-input bloom-discover-configure-goal-input"
                        value={habitConfig.weeklyGoal}
                        onChange={(e) => setHabitConfig(prev => ({ ...prev, weeklyGoal: parseInt(e.target.value) || 1 }))}
                        disabled={!enabled}
                      />
                      <div className="bloom-discover-configure-goal-type">
                        <button
                          type="button"
                          className={`bloom-discover-configure-option${habitConfig.goalType === "minutes" ? " active" : ""}`}
                          onClick={() => setHabitConfig(prev => ({ ...prev, goalType: "minutes" }))}
                          disabled={!habitToConfigure.supports_timer}
                        >
                          minutes
                        </button>
                        <button
                          type="button"
                          className={`bloom-discover-configure-option${habitConfig.goalType === "sessions" ? " active" : ""}`}
                          onClick={() => setHabitConfig(prev => ({ ...prev, goalType: "sessions" }))}
                        >
                          times
                        </button>
                      </div>
                    </div>
                  </div>

                  {error && <p className="bloom-discover-error">{error}</p>}

                  <div className="bloom-discover-configure-actions">
                    <button
                      type="button"
                      className="bloom-discover-configure-skip"
                      onClick={() => handleQuickAdd(habitToConfigure)}
                      disabled={!enabled || isAdding}
                    >
                      {isAdding ? "Adding..." : "Quick Add"}
                    </button>
                    <button
                      type="submit"
                      className="bloom-discover-configure-submit"
                      disabled={!enabled || isAdding}
                    >
                      {isAdding ? (
                        <>
                          <span className="bloom-discover-add-spinner" />
                          <span>Adding...</span>
                        </>
                      ) : (
                        "Add Habit"
                      )}
                    </button>
                  </div>
                </form>
              </div>
            );
          })()}
        </div>
      </div>
    </div>
  );
}
