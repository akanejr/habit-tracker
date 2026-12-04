"use client";

import { useState, useRef, useCallback, type FormEvent } from "react";
import { createClient } from "@/lib/supabase/client";

type AddHabitModalProps = {
  userId: string;
  demo: boolean;
  enabled: boolean;
  onClose: () => void;
  onSubmit: (data: {
    name: string;
    description: string | null;
    preferred_time: string | null;
    image_url: string | null;
    image_key: string | null;
  }) => Promise<void>;
};

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ALLOWED_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp"];

export function AddHabitModal({
  userId,
  demo,
  enabled,
  onClose,
  onSubmit,
}: AddHabitModalProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [preferredTime, setPreferredTime] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate type
    if (!ALLOWED_TYPES.includes(file.type)) {
      setError("Please select a JPG, PNG or WebP image.");
      return;
    }

    // Validate size
    if (file.size > MAX_FILE_SIZE) {
      setError("Image must be smaller than 5MB.");
      return;
    }

    setError("");
    setImageFile(file);

    // Create preview
    const reader = new FileReader();
    reader.onload = (event) => {
      setImagePreview(event.target?.result as string);
    };
    reader.readAsDataURL(file);
  }, []);

  const removeImage = useCallback(() => {
    setImageFile(null);
    setImagePreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }, []);

  const uploadImage = async (): Promise<string | null> => {
    if (!imageFile || demo) return null;

    const supabase = createClient();
    const ext = imageFile.name.split(".").pop() || "jpg";
    const filePath = `${userId}/${crypto.randomUUID()}.${ext}`;

    const { error: uploadError } = await supabase.storage
      .from("habit-photos")
      .upload(filePath, imageFile, {
        cacheControl: "3600",
        upsert: false,
      });

    if (uploadError) {
      throw new Error(`Upload failed: ${uploadError.message}`);
    }

    // Get signed URL (valid for 1 year, renew on access)
    const { data: urlData, error: urlError } = await supabase.storage
      .from("habit-photos")
      .createSignedUrl(filePath, 365 * 24 * 60 * 60);

    if (urlError) {
      throw new Error(`Could not generate image URL: ${urlError.message}`);
    }

    return urlData.signedUrl;
  };

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      setError("Please enter a habit name.");
      return;
    }
    if (name.trim().length > 120) {
      setError("Name must be 120 characters or less.");
      return;
    }

    setUploading(true);
    setError("");

    try {
      const imageUrl = await uploadImage();

      await onSubmit({
        name: name.trim(),
        description: description.trim() || null,
        preferred_time: preferredTime || null,
        image_url: imageUrl,
        image_key: null,
      });

      // Success — reset and close
      setName("");
      setDescription("");
      setPreferredTime("");
      removeImage();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create habit. Please try again.");
    } finally {
      setUploading(false);
    }
  }

  function handleBackdropClick(e: React.MouseEvent) {
    if (e.target === e.currentTarget) {
      onClose();
    }
  }

  return (
    <div className="bloom-modal-backdrop" onClick={handleBackdropClick} role="dialog" aria-modal="true" aria-labelledby="add-habit-modal-title">
      <div className="bloom-modal">
        <div className="bloom-modal-header">
          <h2 id="add-habit-modal-title" className="bloom-modal-title">Add New Habit</h2>
          <button className="bloom-modal-close" onClick={onClose} aria-label="Close" type="button">✕</button>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="bloom-modal-body">
          {/* Photo upload */}
          <div
            className={`bloom-photo-upload${imagePreview ? " has-image" : ""}`}
            onClick={() => fileInputRef.current?.click()}
          >
            {imagePreview && (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={imagePreview} alt="Habit photo preview" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
                <div className="bloom-photo-upload-overlay">
                  <span>Change photo</span>
                </div>
                <button
                  className="bloom-photo-remove"
                  type="button"
                  onClick={(e) => { e.stopPropagation(); removeImage(); }}
                  aria-label="Remove photo"
                >
                  ✕
                </button>
              </>
            )}
            {!imagePreview && (
              <>
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ color: "var(--muted)" }}>
                  <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                  <circle cx="8.5" cy="8.5" r="1.5" />
                  <polyline points="21 15 16 10 5 21" />
                </svg>
                <span className="bloom-photo-upload-text">Upload Photo</span>
                <span className="bloom-photo-upload-hint">JPG, PNG or WebP · Max 5MB</span>
              </>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/jpg,image/png,image/webp"
              onChange={handleFileSelect}
              style={{ display: "none" }}
            />
          </div>

          {/* Habit Name */}
          <div className="bloom-modal-field">
            <label htmlFor="habit-name-input">Habit Name</label>
            <input
              id="habit-name-input"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Morning Run, Read 30 minutes"
              maxLength={120}
              autoFocus
              disabled={!enabled}
            />
          </div>

          {/* Description */}
          <div className="bloom-modal-field">
            <label htmlFor="habit-desc-input">Description (optional)</label>
            <textarea
              id="habit-desc-input"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What does this habit involve?"
              maxLength={500}
              disabled={!enabled}
            />
          </div>

          {/* Preferred time */}
          <div className="bloom-modal-field">
            <label htmlFor="habit-time-input">Preferred time (optional)</label>
            <input
              id="habit-time-input"
              type="time"
              value={preferredTime}
              onChange={(e) => setPreferredTime(e.target.value)}
              disabled={!enabled}
            />
          </div>

          {error && <p role="alert" style={{ color: "var(--danger)", fontSize: "14px", margin: 0 }}>{error}</p>}

          {/* Actions */}
          <div className="bloom-modal-actions">
            <button type="button" className="bloom-modal-cancel" onClick={onClose} disabled={uploading}>
              Cancel
            </button>
            <button type="submit" className="bloom-modal-submit" disabled={!enabled || uploading || !name.trim()}>
              {uploading ? "Saving…" : "Add Habit"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
