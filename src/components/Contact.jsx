import { useState } from 'react'
import { asset } from '../asset.js'

const TYPES = ['Cinematography', 'Survey & Mapping', 'Inspection', 'Agriculture', 'Something else']

export default function Contact() {
  const [sent, setSent] = useState(false)
  const [type, setType] = useState(TYPES[0])

  const onSubmit = (e) => {
    e.preventDefault()
    // No backend is wired yet: connect this to your form service or API.
    setSent(true)
  }

  return (
    <section className="section contact" id="contact" data-stage>
      <div className="container split split--left">
        <div>
          <header className="section__head reveal">
            <p className="eyebrow">Book a flight</p>
            <h2>
              Ready for
              <br />
              take-off?
            </h2>
            <p className="section__lede">Share a few details and a mission planner will get back to you within one working day.</p>
          </header>

          <div className="form-card reveal">
            {sent ? (
              <div className="form-done" role="status">
                <img src={asset('/assets/emblem.png')} alt="" />
                <h3>Mission request received.</h3>
                <p>We'll review your brief and reply shortly with a flight plan.</p>
                <button className="btn btn--ghost" onClick={() => setSent(false)}>
                  Send another
                </button>
              </div>
            ) : (
              <form onSubmit={onSubmit}>
                <fieldset className="chips">
                  <legend className="mono">Mission type</legend>
                  {TYPES.map((t) => (
                    <label key={t} className={`chip ${type === t ? 'chip--on' : ''}`}>
                      <input type="radio" name="type" value={t} checked={type === t} onChange={() => setType(t)} />
                      {t}
                    </label>
                  ))}
                </fieldset>
                <div className="fields">
                  <label className="field">
                    <span className="mono">Name</span>
                    <input name="name" required autoComplete="name" placeholder="Your name" />
                  </label>
                  <label className="field">
                    <span className="mono">Email</span>
                    <input name="email" type="email" required autoComplete="email" placeholder="you@company.com" />
                  </label>
                  <label className="field field--full">
                    <span className="mono">Project details</span>
                    <textarea name="message" rows="4" placeholder="Location, dates and what you need delivered" />
                  </label>
                </div>
                <button type="submit" className="btn btn--navy btn--block">
                  Request a flight plan
                  <svg viewBox="0 0 20 20" aria-hidden="true">
                    <path d="M4 10h11m-4-4 4 4-4 4" />
                  </svg>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
