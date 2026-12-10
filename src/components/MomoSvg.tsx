type MomoPose = "idle" | "curious" | "happy" | "deliver";

export function MomoSvg({ pose = "idle" }: { pose?: MomoPose }) {
  return (
    <svg className={`momo momo--${pose}`} viewBox="0 0 180 180" role="img" aria-label="Momo, mensajero de los momentitos">
      <g className="momo__shadow" opacity=".14"><ellipse cx="91" cy="161" rx="45" ry="8" /></g>
      <g className="momo__body">
        <path d="M91 18c13 3 15 17 25 22 11 5 28-3 34 9 6 12-8 22-6 34 2 12 18 21 11 33-7 12-23 5-34 13-10 7-11 25-25 25-14 0-18-17-29-23-11-6-28 1-34-11-6-12 8-23 6-35-2-12-18-21-11-33 7-12 23-5 34-13 10-7 15-24 29-21Z" fill="#FFF5E5" stroke="#253D33" strokeWidth="4" strokeLinejoin="round" />
        <path d="M54 81c-20 10-26 27-20 44" fill="none" stroke="#253D33" strokeWidth="7" strokeLinecap="round" />
        <path d="M126 81c20 10 26 27 20 44" fill="none" stroke="#253D33" strokeWidth="7" strokeLinecap="round" />
        <circle cx="48" cy="123" r="7" fill="#F5A994" /><circle cx="132" cy="123" r="7" fill="#F5A994" />
        <ellipse cx="70" cy="92" rx="7" ry="12" fill="#242424" /><ellipse cx="110" cy="92" rx="7" ry="12" fill="#242424" />
        <path d="M78 115q13 11 25 0" fill="none" stroke="#242424" strokeWidth="4" strokeLinecap="round" />
        <path d="M47 124q20 15 70 10l18-6-6 22q-53 13-84-8Z" fill="#E74749" stroke="#253D33" strokeWidth="3" />
        <path d="M121 139l19 23" fill="none" stroke="#E74749" strokeWidth="9" strokeLinecap="round" />
      </g>
      <g className="momo__sparkles" fill="#E74749"><path d="M25 35l3 8 8 3-8 3-3 8-3-8-8-3 8-3Z" /><path d="M153 38l2 6 6 2-6 2-2 6-2-6-6-2 6-2Z" /></g>
    </svg>
  );
}
