"use client";

import { useState, useRef, useEffect } from "react";
import type { Habit } from "@/lib/sessions/client";
import { getHabitIcon } from "@/lib/habits/icons";

interface HabitSelectorProps {
  habits: Habit[];
  selectedHabit: Habit | null;
  onSelect: (index: number) => void;
  incompleteCount: number;
  disabled?: boolean;
}

export function HabitSelector({ habits, selectedHabit, onSelect, incompleteCount, disabled }: HabitSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Close on escape key
  useEffect(() => {
    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setIsOpen(false);
    }
    if (isOpen) {
      document.addEventListener("keydown", handleEscape);
      return () => document.removeEventListener("keydown", handleEscape);
    }
  }, [isOpen]);

  if (!selectedHabit || habits.length === 0) return null;

  const Icon = getHabitIcon(selectedHabit.name);

  return (
    <div className="bl-habit-selector" ref={dropdownRef}>
      <button
        className="bl-habit-trigger"
        onClick={() => !disabled && setIsOpen(!isOpen)}
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-label={`Selected habit: ${selectedHabit.name}. ${incompleteCount} incomplete.`}
      >
        <div className="bl-habit-trigger-content">
          <Icon width={20} height={20} aria-hidden="true" />
          <span className="bl-habit-trigger-name">{selectedHabit.name}</span>
        </div>
        {incompleteCount > 0 && (
          <span className="bl-habit-badge" aria-label={`${incompleteCount} incomplete habits`}>
            {incompleteCount}
          </span>
        )}
        <svg
          className={`bl-habit-chevron ${isOpen ? "open" : ""}`}
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      {isOpen && (
        <div className="bl-habit-dropdown" role="listbox" aria-label="Select a habit">
          {habits.map((habit, index) => {
            const HabitIcon = getHabitIcon(habit.name);
            const isSelected = habit.id === selectedHabit.id;
            return (
              <button
                key={habit.id}
                className={`bl-habit-option ${isSelected ? "selected" : ""}`}
                onClick={() => {
                  onSelect(index);
                  setIsOpen(false);
                }}
                role="option"
                aria-selected={isSelected}
              >
                <HabitIcon width={18} height={18} aria-hidden="true" />
                <span className="bl-habit-option-name">{habit.name}</span>
                {isSelected && (
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="m5 12 4 4L19 6" />
                  </svg>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
