import { FAQS } from '../content.js'
import { requestQuote } from '../lead.js'

export default function Faq() {
  return (
    <section className="section faq" id="faq" data-stage>
      <div className="container split split--right">
        <div>
          <header className="section__head reveal">
            <p className="eyebrow">FAQ</p>
            <h2>
              Before you
              <br />
              book.
            </h2>
          </header>
          <div className="faq__list">
            {FAQS.map(([q, a], i) => (
              <details key={q} className="faq__item reveal" style={{ '--d': `${i * 60}ms` }} open={i === 0}>
                <summary>
                  {q}
                  <i aria-hidden="true" />
                </summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
          <div className="faq__more reveal">
            <p>Have a question we haven’t answered? Add it to your request and a mission planner will reply.</p>
            <button type="button" className="btn btn--ghost" onClick={() => requestQuote()}>
              Ask us
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
