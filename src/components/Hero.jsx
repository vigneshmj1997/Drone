import { asset } from '../asset.js'
const SPECS = [
  ['6K', 'Cinema capture'],
  ['±2 cm', 'RTK accuracy'],
  ['42 min', 'Flight endurance'],
  ['15 km', 'Control range'],
]

const TRUST = ['DGCA-certified pilots', 'DigitalSky compliant', 'Fully insured']

export default function Hero({ has3d }) {
  return (
    <section className="hero" id="top" data-stage>
      <div className="hero__grid" aria-hidden="true" />
      <div className="hero__coords mono" aria-hidden="true">
        <span>25°07′N 32°48′E</span>
        <span>El Kab · Origin of Nekhbet</span>
      </div>

      <div className="container hero__inner">
        <div className="hero__copy">
          <p className="eyebrow reveal">Aerial Solution</p>
          <h1 className="hero__title reveal">
            Precision
            <br />
            from <em>above.</em>
          </h1>
          <p className="hero__lede reveal">
            NEKHBET flies DGCA-certified drone missions for solar, wind, thermal and industrial inspection, construction,
            survey and film — turning altitude into imagery and data you can act on.
          </p>
          <div className="hero__ctas reveal">
            <a href="#contact" className="btn btn--navy">
              Get a free quote
              <svg viewBox="0 0 20 20" aria-hidden="true">
                <path d="M4 10h11m-4-4 4 4-4 4" />
              </svg>
            </a>
            <a href="#inspections" className="btn btn--ghost">
              Inspection lab
            </a>
          </div>
          <ul className="hero__trust reveal" aria-label="Credentials">
            {TRUST.map((t) => (
              <li key={t} className="mono">
                <svg viewBox="0 0 16 16" aria-hidden="true">
                  <path d="M3.5 8.5l3 3 6-7" />
                </svg>
                {t}
              </li>
            ))}
          </ul>
        </div>
        {!has3d && <img className="hero__fallback" src={asset('/assets/emblem.png')} alt="" />}
      </div>

      <div className="container">
        <dl className="hero__specs reveal">
          {SPECS.map(([v, l]) => (
            <div key={l}>
              <dt>{v}</dt>
              <dd className="mono">{l}</dd>
            </div>
          ))}
        </dl>
      </div>

    </section>
  )
}
