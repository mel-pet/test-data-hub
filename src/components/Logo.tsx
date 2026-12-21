// Placeholder logo: lavender folder with up/down arrows on light-blue clouds.
// See docs/requirements.md, LOGO-1..LOGO-4.
export default function Logo() {
  return (
    <svg width="44" height="36" viewBox="0 0 44 36" aria-hidden="true">
      <circle cx="6" cy="8" r="3" fill="#cfe6fb" />
      <circle cx="40" cy="6" r="2.5" fill="#cfe6fb" />
      <ellipse cx="22" cy="30" rx="19" ry="5" fill="#cfe6fb" />
      <path d="M9 8h9l3 3h14v17H9z" fill="#b39ddf" />
      <path d="M17 22v-8m-3 3 3-3 3 3" stroke="#4b2a86" strokeWidth="2" fill="none" strokeLinecap="round" />
      <path d="M27 14v8m-3-3 3 3 3-3" stroke="#4b2a86" strokeWidth="2" fill="none" strokeLinecap="round" />
      <circle cx="34" cy="29" r="5" fill="#e3f0fc" />
      <circle cx="39" cy="30" r="4" fill="#e3f0fc" />
    </svg>
  );
}
