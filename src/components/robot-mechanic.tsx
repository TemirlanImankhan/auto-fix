export function RobotMechanic() {
  return <svg aria-hidden="true" viewBox="0 0 220 96" className="robot-mechanic">
    <g fill="none" stroke="var(--color-primary)" strokeWidth="2.5" strokeLinejoin="round">
      <path d="M13 70h194" opacity=".45"/>
      <path d="m103 57 9-19 21-4 13-14h31l18 18 13 5 4 17-5 5H104Z" fill="var(--color-surface-2)"/>
      <path d="m137 35 12-12h25l13 15Z" fill="var(--color-bg)"/>
      <circle cx="126" cy="62" r="9" fill="var(--color-bg)"/>
      <circle cx="190" cy="62" r="9" fill="var(--color-bg)"/>
      <g className="mechanic-body">
        <rect x="22" y="15" width="48" height="29" rx="10" fill="var(--color-surface-2)"/>
        <path d="M46 15V8" />
        <circle cx="46" cy="6" r="3" fill="var(--color-accent-blue)"/>
        <path d="M32 29h8m12 0h8" strokeWidth="4" strokeLinecap="round"/>
        <rect x="32" y="48" width="30" height="21" rx="6" fill="var(--color-surface-2)"/>
        <path d="m38 69-3 10m21-10 5 10" strokeWidth="5" strokeLinecap="round"/>
        <g className="mechanic-arm">
          <path d="m62 51 16 5 15-13" strokeWidth="5" strokeLinecap="round"/>
          <path d="m92 44 9-10m-4-4 8 7" strokeWidth="4" strokeLinecap="round"/>
        </g>
      </g>
      <path className="mechanic-spark" d="m100 26 2-5m5 9 5-3m-13 3-4-4" stroke="var(--color-accent-amber)" strokeLinecap="round"/>
    </g>
  </svg>;
}
