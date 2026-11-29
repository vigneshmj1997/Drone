const ITEMS = ['Solar Energy', 'Wind Energy', 'Construction', 'Oil & Gas', 'Manufacturing', 'Power & Utilities', 'Security', 'Agriculture', 'Mining', 'Film & TV']

export default function Marquee() {
  const row = ITEMS.map((t) => (
    <span key={t} className="marquee__item">
      {t}
      <svg viewBox="0 0 12 12" aria-hidden="true">
        <path d="M6 0 7.4 4.6 12 6 7.4 7.4 6 12 4.6 7.4 0 6 4.6 4.6Z" />
      </svg>
    </span>
  ))
  return (
    <div className="marquee" aria-label={`Industries served: ${ITEMS.join(', ')}`}>
      <div className="marquee__track" aria-hidden="true">
        <div>{row}</div>
        <div>{row}</div>
      </div>
    </div>
  )
}
