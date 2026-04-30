"use client";

import type { KeyboardEvent } from "react";

type SwitchProps = {
  checked: boolean;
  onChange: (next: boolean) => void;
  id?: string;
  disabled?: boolean;
  ariaLabel?: string;
  ariaLabelledBy?: string;
};

export const Switch = ({
  checked,
  onChange,
  id,
  disabled = false,
  ariaLabel,
  ariaLabelledBy,
}: SwitchProps) => {
  const handleClick = () => {
    if (disabled) {
      return;
    }
    onChange(!checked);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (disabled) {
      return;
    }
    if (event.key === " " || event.key === "Enter") {
      event.preventDefault();
      onChange(!checked);
    }
  };

  return (
    <button
      type="button"
      role="switch"
      id={id}
      aria-checked={checked}
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledBy}
      disabled={disabled}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border border-[var(--md-sys-color-outline-variant)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--md-sys-color-surface)] ${
        checked
          ? "bg-[var(--md-sys-color-primary)]"
          : "bg-[var(--md-sys-color-surface-container)]"
      } ${disabled ? "cursor-not-allowed opacity-50" : ""}`}
    >
      <span
        aria-hidden="true"
        className={`pointer-events-none inline-block h-4 w-4 transform rounded-full shadow transition-transform ${
          checked
            ? "translate-x-6 bg-[var(--md-sys-color-on-primary)]"
            : "translate-x-1 bg-[var(--md-sys-color-on-surface-variant)]"
        }`}
      />
    </button>
  );
};
