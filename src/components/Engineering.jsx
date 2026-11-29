const SPECS = [
  ['Flight time', '42', 'min'],
  ['Control range', '15', 'km'],
  ['Sensor', '1″', 'CMOS · 6K'],
  ['Positioning', '±2', 'cm RTK'],
  ['Wind resistance', '12', 'm/s'],
  ['Weather sealing', 'IP55', ''],
]

export default function Engineering() {
  return (
    <section className="section engineering" id="engineering" data-stage>
      <div className="container split split--left">
        <div>
          <header className="section__head reveal">
            <p className="eyebrow">Engineering</p>
            <h2>
              Built like
              <br />a raptor.
            </h2>
            <p className="section__lede">
              Named for the vulture goddess who spread her wings over Egypt, our airframes are carbon-armed, redundant
              and tuned for stable flight in harsh desert wind.
            </p>
          </header>
          <dl className="specs">
            {SPECS.map(([label, value, unit], i) => (
              <div key={label} className="spec reveal" style={{ '--d': `${i * 60}ms` }}>
                <dt className="mono">{label}</dt>
                <dd>
                  {value}
                  {unit && <small>{unit}</small>}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  )
}
