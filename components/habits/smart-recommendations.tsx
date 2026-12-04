import { useMemo, useState } from "react";
import {
  generateRecommendations,
  getRecommendationIcon,
  getRecommendationLabel,
  type Recommendation,
} from "@/lib/habits/recommendations";
import { getHabitPhotoUrl } from "@/lib/habits/images";
import type { Habit } from "@/lib/habits/progress";
import type { SessionRow } from "@/lib/sessions/client";

type SmartRecommendationsProps = {
  userId: string;
  userHabits: Habit[];
  sessions: SessionRow[];
  onAddHabit: (habit: Recommendation["habit"]) => void;
  className?: string;
};

export function SmartRecommendations({
  userId,
  userHabits,
  sessions,
  onAddHabit,
  className = "",
}: SmartRecommendationsProps) {
  const [dismissed, setDismissed] = useState<Set<string>>(new Set());
  const [adding, setAdding] = useState<string | null>(null);

  const recommendations = useMemo(
    () => generateRecommendations(userHabits, sessions, 8),
    [userHabits, sessions]
  );

  const visibleRecommendations = recommendations.filter(
    (r) => !dismissed.has(r.id)
  );

  if (userHabits.length === 0 || visibleRecommendations.length === 0) {
    return null;
  }

  const handleAdd = async (recommendation: Recommendation) => {
    setAdding(recommendation.id);
    try {
      onAddHabit(recommendation.habit);
      setDismissed((prev) => new Set([...prev, recommendation.id]));
    } catch (error) {
      console.error("Failed to add habit:", error);
    } finally {
      setAdding(null);
    }
  };

  const handleDismiss = (id: string) => {
    setDismissed((prev) => new Set([...prev, id]));
  };

  return (
    <div className={`bloom-recommendations ${className}`}>
      <div className="bloom-recommendations-header">
        <h3 className="bloom-recommendations-title">
          <span className="bloom-recommendations-icon">✨</span>
          Smart Recommendations
        </h3>
        <p className="bloom-recommendations-subtitle">
          Based on your habit patterns
        </p>
      </div>

      <div className="bloom-recommendations-list">
        {visibleRecommendations.map((recommendation) => (
          <div
            key={recommendation.id}
            className="bloom-recommendation-card"
          >
            <div className="bloom-recommendation-image">
              <img
                src={getHabitPhotoUrl({
                  image_key: recommendation.habit.image_key,
                  name: recommendation.habit.name,
                  category: recommendation.habit.category_id,
                })}
                alt={recommendation.habit.name}
              />
            </div>

            <div className="bloom-recommendation-content">
              <div className="bloom-recommendation-badge">
                <span className="bloom-recommendation-badge-icon">
                  {getRecommendationIcon(recommendation.type)}
                </span>
                <span className="bloom-recommendation-badge-label">
                  {getRecommendationLabel(recommendation.type)}
                </span>
              </div>

              <h4 className="bloom-recommendation-name">
                {recommendation.habit.name}
              </h4>

              <p className="bloom-recommendation-reason">
                {recommendation.reason}
              </p>

              <div className="bloom-recommendation-actions">
                <button
                  className="bloom-recommendation-add"
                  onClick={() => handleAdd(recommendation)}
                  disabled={adding === recommendation.id}
                >
                  {adding === recommendation.id ? "Adding..." : "Add Habit"}
                </button>
                <button
                  className="bloom-recommendation-dismiss"
                  onClick={() => handleDismiss(recommendation.id)}
                  aria-label="Dismiss recommendation"
                >
                  ✕
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
