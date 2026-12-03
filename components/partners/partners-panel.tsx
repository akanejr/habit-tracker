"use client";

import { useState, useEffect, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Habit } from "@/lib/habits/progress";
import type { SessionRow } from "@/lib/sessions/client";
import {
  createInvitation,
  getPartnerships,
  getPartnerInfo,
  shareHabit,
  unshareHabit,
  removePartnership,
  type PartnerInfo,
} from "@/lib/partners/client";

type PartnersPanelProps = {
  userId: string;
  habits: Habit[];
  sessions: SessionRow[];
};

export function PartnersPanel({ userId, habits, sessions }: PartnersPanelProps) {
  const [partners, setPartners] = useState<PartnerInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [inviteLink, setInviteLink] = useState<string>("");
  const [copied, setCopied] = useState(false);
  const [selectedPartner, setSelectedPartner] = useState<PartnerInfo | null>(null);
  const [removing, setRemoving] = useState<string | null>(null);
  const [confirmRemove, setConfirmRemove] = useState<string | null>(null);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string>("");

  const loadPartners = useCallback(async () => {
    try {
      const client = createClient();
      const partnerships = await getPartnerships(client, userId);
      const partnerInfos = await getPartnerInfo(client, partnerships, userId);
      setPartners(partnerInfos);
    } catch (error) {
      console.error("Failed to load partners:", error);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    void loadPartners();
  }, [loadPartners]);

  const handleGenerateInvite = async () => {
    try {
      setGenerating(true);
      setError("");
      const client = createClient();
      const token = await createInvitation(client);
      const baseUrl = window.location.origin;
      const link = `${baseUrl}/invite/${token}`;
      setInviteLink(link);
      setCopied(false);
    } catch (error: any) {
      console.error("Failed to generate invite:", error);
      setError(error.message || "Failed to generate invite link. Please try again.");
    } finally {
      setGenerating(false);
    }
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(inviteLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error("Failed to copy:", error);
    }
  };

  const handleToggleShare = async (
    partnershipId: string,
    habitId: string,
    isShared: boolean
  ) => {
    try {
      const client = createClient();
      if (isShared) {
        await unshareHabit(client, partnershipId, userId, habitId);
      } else {
        await shareHabit(client, partnershipId, userId, habitId);
      }
      await loadPartners();
    } catch (error) {
      console.error("Failed to toggle share:", error);
    }
  };

  const handleRemovePartner = async (partnershipId: string) => {
    try {
      setRemoving(partnershipId);
      const client = createClient();
      await removePartnership(client, partnershipId);
      setPartners((prev) => prev.filter((p) => p.partnership.id !== partnershipId));
      setConfirmRemove(null);
      if (selectedPartner?.partnership.id === partnershipId) {
        setSelectedPartner(null);
      }
    } catch (error) {
      console.error("Failed to remove partner:", error);
    } finally {
      setRemoving(null);
    }
  };

  const getPartnerStreak = (partnerUserId: string, habitId: string): number => {
    const partnerSessions = sessions
      .filter((s) => s.habit_id === habitId && s.user_id === partnerUserId && s.status === "completed" && s.completed_on)
      .map((s) => s.completed_on!)
      .sort((a, b) => b.localeCompare(a));

    if (partnerSessions.length === 0) return 0;

    let streak = 0;
    const today = new Date();
    for (let i = 0; i < partnerSessions.length; i++) {
      const sessionDate = new Date(partnerSessions[i]);
      const daysDiff = Math.floor((today.getTime() - sessionDate.getTime()) / (1000 * 60 * 60 * 24));
      
      if (i === 0) {
        if (daysDiff === 0 || daysDiff === 1) {
          streak = 1;
        } else {
          break;
        }
      } else {
        const prevDate = new Date(partnerSessions[i - 1]);
        const diff = Math.floor((prevDate.getTime() - sessionDate.getTime()) / (1000 * 60 * 60 * 24));
        if (diff === 1) {
          streak++;
        } else {
          break;
        }
      }
    }

    return streak;
  };

  if (loading) {
    return (
      <div className="bloom-partners-loading">
        <p>Loading partners...</p>
      </div>
    );
  }

  return (
    <div className="bloom-partners-panel">
      {/* Invite Section */}
      <div className="bloom-partners-card">
        <h3 className="bloom-partners-title">Invite a Partner</h3>
        <p className="bloom-partners-subtitle">
          Share your progress with a friend for mutual accountability
        </p>
        {error && (
          <div className="bloom-partners-error">
            {error}
          </div>
        )}
        <button
          className="bloom-partners-invite-btn"
          onClick={handleGenerateInvite}
          disabled={generating}
          type="button"
        >
          {generating ? "Generating..." : "Generate Invite Link"}
        </button>
        {inviteLink && (
          <div className="bloom-partners-link-box">
            <input
              type="text"
              value={inviteLink}
              readOnly
              className="bloom-partners-link-input"
            />
            <button
              className="bloom-partners-copy-btn"
              onClick={handleCopyLink}
              type="button"
            >
              {copied ? "✓ Copied" : "Copy"}
            </button>
          </div>
        )}
      </div>

      {/* Partners List */}
      {partners.length > 0 ? (
        <div className="bloom-partners-list">
          <h3 className="bloom-partners-title">Your Partners</h3>
          {partners.map((partner) => (
            <div key={partner.partnership.id} className="bloom-partners-partner-card">
              <div className="bloom-partners-partner-header">
                <div className="bloom-partners-partner-info">
                  <div className="bloom-partners-partner-avatar">
                    {partner.partnerName?.[0]?.toUpperCase() || "?"}
                  </div>
                  <div>
                    <div className="bloom-partners-partner-name">
                      {partner.partnerName || "Partner"}
                    </div>
                    <div className="bloom-partners-partner-status">
                      {partner.sharedHabits.filter(sh => sh.user_id === userId).length} shared habits
                    </div>
                  </div>
                </div>
                <div className="bloom-partners-partner-actions">
                  <button
                    className="bloom-partners-view-btn"
                    onClick={() => setSelectedPartner(partner)}
                    type="button"
                  >
                    {selectedPartner?.partnership.id === partner.partnership.id
                      ? "Hide"
                      : "Manage"}
                  </button>
                  <button
                    className="bloom-partners-remove-btn"
                    onClick={() => setConfirmRemove(partner.partnership.id)}
                    disabled={removing === partner.partnership.id}
                    type="button"
                  >
                    {removing === partner.partnership.id ? "..." : "×"}
                  </button>
                </div>
              </div>

              {confirmRemove === partner.partnership.id && (
                <div className="bloom-partners-confirm">
                  <p>Remove this partner?</p>
                  <button
                    onClick={() => setConfirmRemove(null)}
                    type="button"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => handleRemovePartner(partner.partnership.id)}
                    disabled={removing === partner.partnership.id}
                    type="button"
                  >
                    Yes, remove
                  </button>
                </div>
              )}

              {selectedPartner?.partnership.id === partner.partnership.id && (
                <div className="bloom-partners-manage">
                  <h4>Shared Habits</h4>
                  <p className="bloom-partners-manage-subtitle">
                    Choose which habits to share with {partner.partnerName || "your partner"}
                  </p>
                  <div className="bloom-partners-habits-list">
                    {habits.map((habit) => {
                      const isShared = partner.sharedHabits.some(
                        (sh) => sh.habit_id === habit.id && sh.user_id === userId
                      );
                      const partnerShared = partner.sharedHabits.some(
                        (sh) => sh.habit_id === habit.id && sh.user_id === partner.partnerUserId
                      );
                      const streak = partnerShared ? getPartnerStreak(partner.partnerUserId, habit.id) : 0;

                      return (
                        <div key={habit.id} className="bloom-partners-habit-item">
                          <div className="bloom-partners-habit-info">
                            <div className="bloom-partners-habit-name">{habit.name}</div>
                            {partnerShared && streak > 0 && (
                              <div className="bloom-partners-habit-streak">
                                🔥 {streak} day streak
                              </div>
                            )}
                          </div>
                          <label className="bloom-partners-toggle">
                            <input
                              type="checkbox"
                              checked={isShared}
                              onChange={(e) =>
                                handleToggleShare(
                                  partner.partnership.id,
                                  habit.id,
                                  !e.target.checked
                                )
                              }
                            />
                            <span>{isShared ? "Shared" : "Share"}</span>
                          </label>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="bloom-partners-empty">
          <div className="bloom-partners-empty-icon">🤝</div>
          <h3>No partners yet</h3>
          <p>Generate an invite link to start sharing your progress with a friend</p>
        </div>
      )}
    </div>
  );
}
