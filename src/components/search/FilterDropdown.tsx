"use client";

import { useEffect, useId, useRef, useState } from "react";
import styles from "./Search.module.css";

export type Option = {
  value: string;
  label: string;
  /** Heading to show the option under, e.g. "Image" for PNG. */
  group?: string;
};

type Props = {
  label: string;
  options: Option[];
  selected: string[];
  onChange: (selected: string[]) => void;
  /** For options longer than the button's own text. */
  wide?: boolean;
  /** Id of a message about a problem with this choice. While it is set, the button is highlighted. */
  problemId?: string;
};

// A dropdown where several options can be ticked. With none ticked it shows "Any".
export default function FilterDropdown({ label, options, selected, onChange, wide, problemId }: Props) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const id = useId();

  useEffect(() => {
    if (!open) return;
    const closeOutside = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, [open]);

  // An option can leave the list when it is unticked. Keep the keyboard focus in the dropdown then.
  useEffect(() => {
    if (open && document.activeElement === document.body) button.current?.focus();
  }, [open, options.length]);

  function close() {
    setOpen(false);
    button.current?.focus();
  }

  const chosen = options.filter((option) => selected.includes(option.value));
  const summary = chosen.length ? chosen.map((option) => option.label).join(", ") : "Any";
  const groups = options[0]?.group ? [...new Set(options.map((option) => option.group))] : null;

  const renderOption = (option: Option) => (
    <label
      key={option.value}
      className={styles.option}
      onKeyDown={(event) => {
        if (event.key === "Enter") close();
      }}
    >
      <input
        type="checkbox"
        checked={selected.includes(option.value)}
        onChange={(event) =>
          onChange(
            event.target.checked
              ? [...selected, option.value]
              : selected.filter((value) => value !== option.value),
          )
        }
      />
      {option.label}
    </label>
  );

  const buttonStyle = chosen.length ? styles.filterButtonActive : styles.filterButton;

  return (
    <div
      ref={root}
      className={wide ? styles.wideFilter : styles.filter}
      onKeyDown={(event) => {
        if (open && event.key === "Escape") close();
      }}
      onBlur={(event) => {
        // Tab moved the keyboard focus to something outside the dropdown.
        if (event.relatedTarget && !root.current?.contains(event.relatedTarget)) setOpen(false);
      }}
    >
      <button
        ref={button}
        type="button"
        className={problemId ? styles.filterButtonProblem : buttonStyle}
        aria-describedby={problemId}
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen(!open)}
      >
        <span className={styles.filterLabel}>{label}:</span>
        <span className={styles.filterValue}>{summary}</span>
        <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
          <path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </button>

      <div id={id} role="group" aria-label={label} className={styles.menu} hidden={!open}>
        {groups
          ? groups.map((group) => (
              <div key={group} role="group" aria-label={group} className={styles.optionGroup}>
                <p className={styles.groupTitle} aria-hidden="true">
                  {group}
                </p>
                {options.filter((option) => option.group === group).map(renderOption)}
              </div>
            ))
          : options.map(renderOption)}
      </div>
    </div>
  );
}
