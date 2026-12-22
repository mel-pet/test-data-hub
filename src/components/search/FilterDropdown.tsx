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
  /** Several options can be ticked. Otherwise one, with "Any" to clear it. */
  multiple?: boolean;
};

export default function FilterDropdown({ label, options, selected, onChange, multiple }: Props) {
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

  function close() {
    setOpen(false);
    button.current?.focus();
  }

  const chosen = options.filter((option) => selected.includes(option.value));
  const summary = chosen.length ? chosen.map((option) => option.label).join(", ") : "Any";
  const rows: Option[] = multiple ? options : [{ value: "", label: "Any" }, ...options];
  const groups = options[0]?.group ? [...new Set(options.map((option) => option.group))] : null;

  const renderOption = (option: Option) => (
    <label
      key={option.value}
      className={styles.option}
      onClick={(event) => {
        // detail is 0 when an option is chosen with the arrow keys: then the list stays open.
        if (!multiple && event.detail > 0) setOpen(false);
      }}
      onKeyDown={(event) => {
        if (event.key === "Enter") close();
      }}
    >
      <input
        type={multiple ? "checkbox" : "radio"}
        name={id}
        checked={option.value ? selected.includes(option.value) : selected.length === 0}
        onChange={(event) => {
          if (!multiple) onChange(option.value ? [option.value] : []);
          else if (event.target.checked) onChange([...selected, option.value]);
          else onChange(selected.filter((value) => value !== option.value));
        }}
      />
      {option.label}
    </label>
  );

  return (
    <div
      ref={root}
      className={styles.filter}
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
        className={chosen.length ? styles.filterButtonActive : styles.filterButton}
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

      {/* Hidden, not removed, so that a click on an option finishes before the list closes. */}
      <div id={id} role="group" aria-label={label} className={styles.menu} hidden={!open}>
        {groups
          ? groups.map((group) => (
              <div key={group} role="group" aria-label={group} className={styles.optionGroup}>
                <p className={styles.groupTitle} aria-hidden="true">
                  {group}
                </p>
                {rows.filter((option) => option.group === group).map(renderOption)}
              </div>
            ))
          : rows.map(renderOption)}
      </div>
    </div>
  );
}
