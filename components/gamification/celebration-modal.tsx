"use client";

import { useEffect, useState } from "react";

export type CelebrationType = "level_up" | "achievement";

export type CelebrationData = {
  id: string;
  type: CelebrationType;
  title: string;
  subtitle: string;
  icon: string;
  xpAmount?: number;
  newLevel?: number;
};

type CelebrationModalProps = {
  celebration: CelebrationData;
  onClose: () => void;
};

export function CelebrationModal({ celebration, onClose }: CelebrationModalProps) {
  const [visible, setVisible] = useState(false);
  const [showConfetti, setShowConfetti] = useState(true);

  useEffect(() => {
    // Animate in
    setTimeout(() => setVisible(true), 10);

    // Stop confetti after 3 seconds
    const timer = setTimeout(() => setShowConfetti(false), 3000);
    return () => clearTimeout(timer);
  }, []);

  const handleClose = () => {
    setVisible(false);
    setTimeout(onClose, 300);
  };

  return (
    <div 
      className={`bloom-celebration-overlay ${visible ? "bloom-celebration-visible" : ""}`}
      onClick={handleClose}
    >
      <div 
        className={`bloom-celebration-modal ${visible ? "bloom-celebration-modal-visible" : ""}`}
        onClick={(e) => e.stopPropagation()}
      >
        {showConfetti && <div className="bloom-confetti-container">
          {Array.from({ length: 50 }).map((_, i) => (
            <div 
              key={i} 
              className="bloom-confetti-piece"
              style={{
                left: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 0.5}s`,
                animationDuration: `${2 + Math.random() * 2}s`,
              }}
            />
          ))}
        </div>}

        <div className="bloom-celebration-content">
          <div className="bloom-celebration-icon">{celebration.icon}</div>
          
          <h2 className="bloom-celebration-title">{celebration.title}</h2>
          <p className="bloom-celebration-subtitle">{celebration.subtitle}</p>

          {celebration.type === "level_up" && celebration.newLevel && (
            <div className="bloom-celebration-level">
              <div className="bloom-celebration-level-badge">
                <span className="bloom-celebration-level-text">LEVEL</span>
                <span className="bloom-celebration-level-number">{celebration.newLevel}</span>
              </div>
            </div>
          )}

          {celebration.xpAmount && (
            <div className="bloom-celebration-xp">
              <span className="bloom-celebration-xp-amount">+{celebration.xpAmount} XP</span>
            </div>
          )}

          <button 
            className="bloom-celebration-button"
            onClick={handleClose}
          >
            Continue
          </button>
        </div>
      </div>
    </div>
  );
}
