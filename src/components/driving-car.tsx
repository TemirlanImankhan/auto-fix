export function DrivingCar({ alternate = false }: { alternate?: boolean }) {
  return (
    <div aria-hidden="true" className={alternate ? "driving-scene driving-scene-alternate" : "driving-scene"}>
      <div className="driving-road" />
      <div className="driving-car">
        <svg viewBox="0 0 120 48" fill="none" className="block w-full">
          <path d={alternate ? "M7 32 12 16 24 8h53l17 15 17 5 4 10H7Z" : "M8 31 15 21 34 18 48 6h29l17 14 15 4 5 11-5 4H10Z"} fill="var(--color-surface-2)" stroke="var(--color-primary)" strokeWidth="2" strokeLinejoin="round"/>
          <path d="m39 18 12-9h23l12 11Z" fill="var(--color-bg)" stroke="var(--color-primary)" strokeOpacity=".55"/>
          <path d="M12 27h12m78 1h9" stroke="var(--color-primary)" strokeWidth="3" strokeLinecap="round"/>
          <circle cx="30" cy="36" r="8" fill="var(--color-bg)" stroke="var(--color-primary)" strokeWidth="2"/>
          <circle cx="91" cy="36" r="8" fill="var(--color-bg)" stroke="var(--color-primary)" strokeWidth="2"/>
          <circle cx="30" cy="36" r="3" fill="var(--color-primary)"/>
          <circle cx="91" cy="36" r="3" fill="var(--color-primary)"/>
        </svg>
      </div>
    </div>
  );
}
