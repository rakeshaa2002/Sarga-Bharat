/** The national flag of India, 3:2, with the 24-spoke Ashoka Chakra in navy blue at its centre. */
export function IndiaFlag({ className = '' }: { className?: string }) {
  const spokes = Array.from({ length: 24 }, (_, i) => (i * 360) / 24)
  return (
    <svg viewBox="0 0 30 20" className={className} aria-hidden="true" focusable="false">
      <rect width="30" height="6.667" fill="#ff9933" />
      <rect y="6.667" width="30" height="6.667" fill="#ffffff" />
      <rect y="13.333" width="30" height="6.667" fill="#138808" />
      <g transform="translate(15 10)" stroke="#000080" fill="none">
        <circle r="2.9" strokeWidth="0.45" />
        {spokes.map((a) => (
          <line key={a} x1="0" y1="0" x2="0" y2="-2.75" strokeWidth="0.18" transform={`rotate(${a})`} />
        ))}
        <circle r="0.55" fill="#000080" stroke="none" />
      </g>
    </svg>
  )
}
