import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { getUserXP, levelProgress, xpForNextLevel, type UserXP } from "@/lib/gamification/client";

type XPCardProps = {
  userId: string;
  className?: string;
};

export function XPCard({ userId, className = "" }: XPCardProps) {
  const [userXP, setUserXP] = useState<UserXP | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const client = createClient();
        const xp = await getUserXP(client, userId);
        setUserXP(xp);
      } catch (error) {
        console.error("Failed to load XP:", error);
      } finally {
        setLoading(false);
      }
    }
    void load();
  }, [userId]);

  if (loading) {
    return (
      <div className={`bloom-xp-card ${className}`}>
        <div className="bloom-xp-loading">Loading...</div>
      </div>
    );
  }

  if (!userXP) {
    return (
      <div className={`bloom-xp-card ${className}`}>
        <div className="bloom-xp-empty">
          <div className="bloom-xp-icon">⭐</div>
          <div className="bloom-xp-text">Complete habits to earn XP!</div>
        </div>
      </div>
    );
  }

  const progress = levelProgress(userXP.total_xp, userXP.current_level);
  const nextLevelXP = xpForNextLevel(userXP.current_level);
  const currentLevelXP = Math.floor(100 * Math.pow(userXP.current_level, 1.5));
  const xpInLevel = userXP.total_xp - currentLevelXP;
  const xpNeeded = nextLevelXP - currentLevelXP;

  return (
    <div className={`bloom-xp-card ${className}`}>
      <div className="bloom-xp-header">
        <div className="bloom-xp-level">
          <div className="bloom-xp-level-badge">
            <span className="bloom-xp-level-text">LVL</span>
            <span className="bloom-xp-level-number">{userXP.current_level}</span>
          </div>
        </div>
        <div className="bloom-xp-info">
          <div className="bloom-xp-title">Level {userXP.current_level}</div>
          <div className="bloom-xp-subtitle">{userXP.total_xp} total XP</div>
        </div>
      </div>

      <div className="bloom-xp-progress-section">
        <div className="bloom-xp-progress-header">
          <span className="bloom-xp-progress-label">Progress to Level {userXP.current_level + 1}</span>
          <span className="bloom-xp-progress-value">{xpInLevel} / {xpNeeded} XP</span>
        </div>
        <div className="bloom-xp-progress-bar">
          <div 
            className="bloom-xp-progress-fill"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </div>
  );
}
