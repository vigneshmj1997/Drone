import { SERVICES } from '../content.js'
import { requestQuote } from '../lead.js'

export default function Services() {
  return (
    <section className="section services" id="services" data-stage>
      <div className="container split split--right">
        <div>
          <header className="section__head reveal">
            <p className="eyebrow">Capabilities</p>
            <h2>
              One fleet.
              <br />
              Every angle.
            </h2>
            <p className="section__lede">
              Each mission is planned, permitted and flown by DGCA-certified pilots, then delivered in the format your
              team already works with.
            </p>
          </header>
          <div className="cards">
            {SERVICES.map((s, i) => (
              <article key={s.title} className="card reveal" style={{ '--d': `${(i % 2) * 80}ms` }}>
                <span className="card__n mono">{String(i + 1).padStart(2, '0')}</span>
                <h3>{s.title}</h3>
                <p>{s.body}</p>
                <ul className="tags">
                  {s.tags.map((t) => (
                    <li key={t} className="mono">
                      {t}
                    </li>
                  ))}
                </ul>
                <button type="button" className="card__cta" onClick={() => requestQuote(s.title)}>
                  Get a quote
                  <svg viewBox="0 0 20 20" aria-hidden="true">
                    <path d="M4 10h11m-4-4 4 4-4 4" />
                  </svg>
                </button>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
