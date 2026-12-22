import { Cloud } from "./Logo";
import styles from "./CloudBackground.module.css";

// Small pale clouds behind every page, same shape as in the logo (STY-3).
export default function CloudBackground() {
  return (
    <div className={styles.sky} aria-hidden="true" data-testid="cloud-background">
      {Array.from({ length: 10 }, (_, i) => (
        <svg key={i} className={styles.cloud} viewBox="-17 -16 36 24">
          <Cloud x={0} y={0} scale={1} fill="currentColor" />
        </svg>
      ))}
    </div>
  );
}
