import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { 
  getAllAchievements, 
  getUserAchievements, 
  type Achievement,
  type UserAchievement 
} from "@/lib/gamification/client";

type AchievementsGalleryProps = {
  userId: string;
  className?: string;
};

type AchievementWithStatus = Achievement & {
  earned: boolean;
  earnedAt?: string;
  xpAwarded?: number;
};

export function AchievementsGallery({ userId, className = "" }: AchievementsGalleryProps) {
  const [achievements, setAchievements] = useState<AchievementWithStatus[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedAchievement, setSelectedAchievement] = useState<AchievementWithStatus | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const client = createClient();
        const [allAchievements, userAchievements] = await Promise.all([
          getAllAchievements(client),
          getUserAchievements(client, userId),
        ]);

        const earnedMap = new Map(userAchievements.map(ua => [ua.achievement_id, ua]));

        const achievementsWithStatus: AchievementWithStatus[] = allAchievements.map(a => {
          const earned = earnedMap.get(a.id);
          return {
            ...a,
            earned: !!earned,
            earnedAt: earned?.earned_at,
            xpAwarded: earned?.xp_awarded,
          };
        });

        setAchievements(achievementsWithStatus);
      } catch (error) {
        console.error("Failed to load achievements:", error);
      } finally {
        setLoading(false);
      }
    }
    void load();
  }, [userId]);

  if (loading) {
    return (
      <div className={`bloom-achievements-gallery ${className}`}>
        <div className="bloom-achievements-loading">Loading achievements...</div>
      </div>
    );
  }

  const earned = achievements.filter(a => a.earned);
  const locked = achievements.filter(a => !a.earned);

  return (
    <div className={`bloom-achievements-gallery ${className}`}>
      <div className="bloom-achievements-header">
        <h3 className="bloom-achievements-title">Achievements</h3>
        <div className="bloom-achievements-stats">
          {earned.length} / {achievements.length} unlocked
        </div>
      </div>

      {earned.length > 0 && (
        <div className="bloom-achievements-section">
          <h4 className="bloom-achievements-section-title">Unlocked</h4>
          <div className="bloom-achievements-grid">
            {earned.map(achievement => (
              <button
                key={achievement.id}
                className="bloom-achievement-card bloom-achievement-earned"
                onClick={() => setSelectedAchievement(achievement)}
              >
                <div className="bloom-achievement-icon">{achievement.icon}</div>
                <div className="bloom-achievement-name">{achievement.name}</div>
                <div className="bloom-achievement-xp">+{achievement.xp_reward} XP</div>
              </button>
            ))}
          </div>
        </div>
      )}

      {locked.length > 0 && (
        <div className="bloom-achievements-section">
          <h4 className="bloom-achievements-section-title">Locked</h4>
          <div className="bloom-achievements-grid">
            {locked.map(achievement => (
              <button
                key={achievement.id}
                className="bloom-achievement-card bloom-achievement-locked"
                onClick={() => setSelectedAchievement(achievement)}
              >
                <div className="bloom-achievement-icon">🔒</div>
                <div className="bloom-achievement-name">{achievement.name}</div>
                <div className="bloom-achievement-description">{achievement.description}</div>
              </button>
            ))}
          </div>
        </div>
      )}

      {selectedAchievement && (
        <div 
          className="bloom-achievement-detail-overlay"
          onClick={() => setSelectedAchievement(null)}
        >
          <div 
            className="bloom-achievement-detail-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button 
              className="bloom-achievement-detail-close"
              onClick={() => setSelectedAchievement(null)}
            >
              ✕
            </button>
            <div className="bloom-achievement-detail-icon">
              {selectedAchievement.earned ? selectedAchievement.icon : "🔒"}
            </div>
            <h3 className="bloom-achievement-detail-name">{selectedAchievement.name}</h3>
            <p className="bloom-achievement-detail-description">
              {selectedAchievement.description}
            </p>
            {selectedAchievement.earned && (
              <div className="bloom-achievement-detail-earned">
                <div className="bloom-achievement-detail-xp">
                  +{selectedAchievement.xp_reward} XP earned
                </div>
                <div className="bloom-achievement-detail-date">
                  Unlocked {new Date(selectedAchievement.earnedAt!).toLocaleDateString()}
                </div>
              </div>
            )}
            {!selectedAchievement.earned && (
              <div className="bloom-achievement-detail-locked">
                <div className="bloom-achievement-detail-reward">
                  Reward: +{selectedAchievement.xp_reward} XP
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
