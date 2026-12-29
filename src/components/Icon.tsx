// Inline stroke icons (no emoji, no icon font). 24px grid, currentColor.
const P: Record<string, string> = {
  home: "M3 11l9-7 9 7v9a1 1 0 01-1 1h-5v-6H9v6H4a1 1 0 01-1-1z",
  flask: "M9 3h6M10 3v6l-5 9a2 2 0 002 3h10a2 2 0 002-3l-5-9V3",
  check: "M4 12l5 5L20 6",
  wand: "M14 7l3-3 3 3-3 3M3 21l11-11",
  book: "M4 5a2 2 0 012-2h13v16H6a2 2 0 00-2 2zM4 19V5",
  tag: "M3 12l9-9h9v9l-9 9z",
  user: "M12 12a4 4 0 100-8 4 4 0 000 8zM4 21a8 8 0 0116 0",
  flame: "M12 3c1 4 5 5 5 10a5 5 0 01-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 1-9z",
  arrow: "M5 12h14M13 6l6 6-6 6",
  back: "M19 12H5M11 18l-6-6 6-6",
  chat: "M4 5h16v11H9l-5 4z",
  bell: "M6 16V11a6 6 0 1112 0v5l2 2H4zM10 21h4",
  lock: "M6 11h12v10H6zM8 11V8a4 4 0 118 0v3",
  play: "M7 4l13 8-13 8z",
  bookmark: "M6 3h12v18l-6-4-6 4z",
  note: "M5 3h10l4 4v14H5zM14 3v5h5",
  calendar: "M4 6h16v15H4zM4 10h16M9 3v5M15 3v5",
  inbox: "M3 13l3-9h12l3 9v7H3zM3 13h5l1 3h6l1-3h5",
  chart: "M4 20V10M10 20V4M16 20v-7M22 20H2",
  coin: "M12 21a9 9 0 100-18 9 9 0 000 18zM9 9h4.5a1.5 1.5 0 010 3h-3a1.5 1.5 0 000 3H15M12 7v2M12 15v2",
  users: "M9 11a4 4 0 100-8 4 4 0 000 8zM2 21a7 7 0 0114 0M16 3a4 4 0 010 8M22 21a7 7 0 00-5-6.7",
  layers: "M12 3l9 5-9 5-9-5zM3 13l9 5 9-5",
  shield: "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z",
  search: "M11 18a7 7 0 100-14 7 7 0 000 14zM21 21l-5-5",
  x: "M6 6l12 12M18 6L6 18",
  plus: "M12 5v14M5 12h14",
  menu: "M4 7h16M4 12h16M4 17h16",
  download: "M12 4v11M7 10l5 5 5-5M4 20h16",
  share: "M14 4h6v6M20 4l-9 9M18 14v6H4V6h6",
  spark: "M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M6 18l2.5-2.5M15.5 8.5L18 6",
  gauge: "M12 14l4-4M3 14a9 9 0 0118 0M5 20h14",
  alert: "M12 4l9 16H3zM12 10v4M12 17v.5",
  settings: "M12 15a3 3 0 100-6 3 3 0 000 6zM19 12l2-1-1-3-2 .2-1.3-1.3.2-2-3-1-1 2h-1.8l-1-2-3 1 .2 2L6 7.2 4 7l-1 3 2 1v2l-2 1 1 3 2-.2 1.3 1.3-.2 2 3 1 1-2h1.8l1 2 3-1-.2-2 1.3-1.3 2 .2 1-3-2-1z",
  logout: "M15 4h5v16h-5M10 8l-4 4 4 4M6 12h10",
  file: "M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h7",
  video: "M3 6h13v12H3zM16 10l5-3v10l-5-3z",
  target: "M12 21a9 9 0 100-18 9 9 0 000 18zM12 16a4 4 0 100-8 4 4 0 000 8zM12 12h.01",
  sun: "M12 17a5 5 0 100-10 5 5 0 000 10zM12 1v2M12 21v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M1 12h2M21 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4",
  grad: "M2 9l10-5 10 5-10 5zM6 11v5c3 2 9 2 12 0v-5",
  gate: "M4 21V5a2 2 0 012-2h12a2 2 0 012 2v16M4 12h16M12 3v18",
  rocket: "M5 15c-1.5 1.5-2 5-2 5s3.5-.5 5-2M9 15l-3-3c1-4 4-8 12-9-1 8-5 11-9 12zM15 9.5a1 1 0 100-2 1 1 0 000 2",
  copy: "M8 8h12v12H8zM4 16V4h12",
  refresh: "M20 11a8 8 0 10-2.3 5.7M20 4v7h-7",
  eye: "M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 15a3 3 0 100-6 3 3 0 000 6z",
  scale: "M12 3v18M5 21h14M6 7h12M6 7l-3 7a3 3 0 006 0zM18 7l-3 7a3 3 0 006 0z",
};
export type IconName = keyof typeof P;
export default function Icon({ name, size = 18, className, style, title }: { name: IconName | string; size?: number; className?: string; style?: React.CSSProperties; title?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round"
      aria-hidden={title ? undefined : true} role={title ? "img" : undefined} aria-label={title} className={className} style={{ flex: "none", ...style }}>
      <path d={P[name] ?? P.spark} />
    </svg>
  );
}
