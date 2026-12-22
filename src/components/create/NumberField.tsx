"use client";

import { useEffect, useRef, type InputHTMLAttributes } from "react";
import styles from "./CreateForm.module.css";

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, "onChange" | "value"> & {
  /** What the arrows change, for screen readers, e.g. "size". */
  what: string;
  value: string;
  onChange: (value: string) => void;
  /** Adds this much to the number; negative makes it smaller. */
  onStep: (change: number) => void;
};

const HOLD_DELAY = 400; // ms before a held arrow starts to repeat
const REPEAT_EVERY = 60;
const FAST_AFTER = 15; // repeats, about a second; then the number changes by 10

// A field for a number with arrows on the right (CRT-9). A text field, and not type="number",
// because that one does not accept a comma in every browser and has no arrows on phones.
export default function NumberField({ what, onChange, onStep, ...input }: Props) {
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const stop = () => clearTimeout(timer.current);
  useEffect(() => stop, []);

  function hold(direction: 1 | -1) {
    stop();
    onStep(direction);
    let repeats = 0;
    const repeat = () => {
      onStep(repeats++ < FAST_AFTER ? direction : direction * 10);
      timer.current = setTimeout(repeat, REPEAT_EVERY);
    };
    timer.current = setTimeout(repeat, HOLD_DELAY);
  }

  const arrow = (direction: 1 | -1) => (
    <button
      type="button"
      // The keyboard has its own arrows, so Tab does not stop here.
      tabIndex={-1}
      aria-label={`${direction > 0 ? "Increase" : "Decrease"} ${what}`}
      onPointerDown={(event) => {
        if (event.button === 0) hold(direction);
      }}
      onPointerUp={stop}
      onPointerLeave={stop}
      onPointerCancel={stop}
      // A long press on a phone would open a menu.
      onContextMenu={(event) => event.preventDefault()}
      // Screen readers click without a pointer.
      onClick={(event) => {
        if (event.detail === 0) onStep(direction);
      }}
    >
      <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
        <path
          d={direction > 0 ? "M2 8l4-4 4 4" : "M2 4l4 4 4-4"}
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    </button>
  );

  return (
    <div className={styles.number}>
      <input
        {...input}
        className={styles.input}
        autoComplete="off"
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
          event.preventDefault(); // otherwise the cursor jumps to the start or the end
          onStep(event.key === "ArrowUp" ? 1 : -1);
        }}
      />
      <div className={styles.arrows}>
        {arrow(1)}
        {arrow(-1)}
      </div>
    </div>
  );
}
