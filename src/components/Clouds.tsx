import { Cloud } from "./Logo";
import styles from "./Clouds.module.css";

// Background clouds, same shape as in the logo (STY-3). Where each cloud stands is set in Clouds.module.css.
// "sky" is behind every page; "search" and "login" fill the free space in the middle of those pages.
const COUNT = { sky: 18, search: 9, login: 6 };

export default function Clouds({ place }: { place: keyof typeof COUNT }) {
  return (
    <div className={`${styles.clouds} ${styles[place]}`} aria-hidden="true" data-testid={`clouds-${place}`}>
      {Array.from({ length: COUNT[place] }, (_, i) => (
        <svg key={i} viewBox="-17 -16 36 24">
          <Cloud x={0} y={0} scale={1} fill="currentColor" />
        </svg>
      ))}
    </div>
  );
}
