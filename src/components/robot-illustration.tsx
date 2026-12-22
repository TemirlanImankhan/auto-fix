export function RobotIllustration({ variant = 0 }: { variant?: number }) {
  return <svg aria-hidden="true" viewBox="0 0 160 120" className="robot-illustration">
    <ellipse cx="80" cy="108" rx="44" ry="6" fill="var(--color-primary)" opacity=".12"/>
    <g className="robot-body">
      <path d="M80 23V12" stroke="var(--color-primary)" strokeWidth="3"/>
      <circle cx="80" cy="10" r="5" fill="var(--color-accent-blue)"/>
      <rect x="39" y="23" width="82" height="49" rx={variant === 1 ? 5 : variant === 2 ? 24 : 17} fill="var(--color-surface-2)" stroke="var(--color-primary)" strokeWidth="2"/>
      <rect x="48" y="33" width="64" height="28" rx="10" fill="var(--color-bg)"/>
      <g className="robot-eyes" fill="var(--color-primary)"><rect x="59" y="40" width="10" height="13" rx="5"/><rect x="91" y="40" width="10" height="13" rx="5"/></g>
      <rect x="56" y="75" width="48" height="26" rx="9" fill="var(--color-surface-2)" stroke="var(--color-primary)" strokeWidth="2"/>
      <circle cx="80" cy="87" r="5" fill="var(--color-accent-violet)"/>
      {variant === 1 && <path d="M43 26 32 13m85 13 11-13" stroke="var(--color-accent-blue)" strokeWidth="4" strokeLinecap="round"/>}
      {variant === 2 && <circle cx="80" cy="47" r="8" fill="var(--color-accent-violet)"/>}
      <path className="robot-arm" d="M109 79l16 9 12-9" stroke="var(--color-primary)" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
      <path d="M51 80 38 92" stroke="var(--color-primary)" strokeWidth="7" strokeLinecap="round"/>
    </g>
  </svg>;
}
