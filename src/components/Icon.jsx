const drawings = {
  house: (
    <>
      <path d="m3 10 9-7 9 7v10H3z" />
      <path d="M9 20v-7h6v7" />
    </>
  ),
  grid: (
    <>
      <rect height="7" rx="1" width="7" x="3" y="3" />
      <rect height="7" rx="1" width="7" x="14" y="3" />
      <rect height="7" rx="1" width="7" x="3" y="14" />
      <rect height="7" rx="1" width="7" x="14" y="14" />
    </>
  ),
  calendar: (
    <>
      <rect height="16" rx="2" width="18" x="3" y="5" />
      <path d="M7 3v4M17 3v4M3 10h18" />
    </>
  ),
  chart: (
    <>
      <path d="M4 20V4M4 20h16M9 17v-5M13 17V8M17 17V5" />
    </>
  ),
  file: (
    <>
      <path d="M6 3h9l4 4v14H6z" />
      <path d="M15 3v5h4M9 12h7M9 16h7" />
    </>
  ),
  bell: (
    <>
      <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" />
    </>
  ),
  sun: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4m0-14.2-1.4 1.4M6.3 17.7l-1.4 1.4" />
    </>
  ),
  moon: <path d="M20.9 13.3A9 9 0 0 1 10.7 3.1a9 9 0 1 0 10.2 10.2Z" />,
  play: (
    <>
      <path d="m8 5 11 7-11 7z" />
    </>
  ),
  pause: <path d="M9 6v12m6-12v12" strokeWidth="2.5" />,
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  check: (
    <>
      <path d="m4 12 5 5L20 6" />
    </>
  ),
  eye: (
    <>
      <path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7" />
      <circle cx="12" cy="12" r="3" />
    </>
  ),
  monitor: (
    <>
      <rect height="14" rx="2" width="20" x="2" y="3" />
      <path d="M8 21h8M12 17v4" />
    </>
  ),
  activity: (
    <>
      <path d="M2 12h4l3-8 6 16 3-8h4" />
    </>
  ),
  move: (
    <>
      <path d="M12 2v20M2 12h20M12 2l-3 3M12 2l3 3M2 12l3-3M2 12l3 3M22 12l-3-3M22 12l-3 3M12 22l-3-3M12 22l3-3" />
    </>
  ),
};

export default function Icon({ name }) {
  return (
    <svg aria-hidden="true" className="svg-icon" viewBox="0 0 24 24">
      {drawings[name]}
    </svg>
  );
}
