import { useEffect, useRef, useState } from 'react'
import { asset } from '../asset.js'
import { CONTACT, SERVICES } from '../content.js'
import { onQuoteRequest, submitLead } from '../lead.js'

const STEPS = ['Service', 'Site', 'Contact']
const OTHER = 'Something else'
const TYPES = [...SERVICES.map((s) => s.title), OTHER]
const TIMELINES = ['As soon as possible', 'Within a month', 'In 1–3 months', 'Just exploring']
const SIZE_HINTS = {
  'Solar Plant Inspection': 'e.g. 5 MW or 25 acres',
  'Wind Turbine Inspection': 'e.g. 12 turbines',
  'Thermal Drone Inspection': 'e.g. 20,000 sq ft of roof',
  'Construction Monitoring': 'e.g. 3-acre site, 12 floors',
  'Industrial Inspection': 'e.g. 4 tanks and a 40 m stack',
  'Survey & Mapping': 'e.g. 150 acres',
  'Precision Agriculture': 'e.g. 80 acres',
  'Aerial Survey & Security': 'e.g. 2 km perimeter',
}

const EMPTY = { service: '', location: '', size: '', timeline: '', details: '', name: '', phone: '', email: '', company: '' }

// Only the project details are kept between visits, never the visitor's contact details.
const DRAFT_KEY = 'nekhbet:quote-draft'
const DRAFT_FIELDS = ['service', 'location', 'size', 'timeline', 'details']

function loadDraft() {
  try {
    const d = JSON.parse(localStorage.getItem(DRAFT_KEY))
    if (!d || !TYPES.includes(d.service)) return null
    return d
  } catch {
    return null
  }
}

const Arrow = () => (
  <svg viewBox="0 0 20 20" aria-hidden="true">
    <path d="M4 10h11m-4-4 4 4-4 4" />
  </svg>
)

export default function Contact() {
  const [draft] = useState(loadDraft)
  const [step, setStep] = useState(draft ? Math.min(draft.step ?? 0, 1) : 0)
  const [lead, setLead] = useState(() => ({ ...EMPTY, ...(draft?.fields ?? {}) }))
  const [status, setStatus] = useState('idle') // idle | sending | sent | email | error
  const [error, setError] = useState('')
  const card = useRef()

  const set = (key) => (e) => setLead((l) => ({ ...l, [key]: e.target.value }))
  const focusFirst = () => requestAnimationFrame(() => card.current?.querySelector('input:not([type=radio]), textarea')?.focus({ preventScroll: true }))

  // "Get a quote" buttons elsewhere on the page pre-select a service and skip to the site step.
  useEffect(
    () =>
      onQuoteRequest(({ service }) => {
        setStatus((s) => (s === 'sending' ? s : 'idle'))
        setError('')
        if (service && TYPES.includes(service)) {
          setLead((l) => ({ ...l, service }))
          setStep(1)
        }
      }),
    [],
  )

  useEffect(() => {
    if (status === 'sent' || status === 'email') return
    try {
      const fields = Object.fromEntries(DRAFT_FIELDS.map((k) => [k, lead[k]]))
      if (fields.service) localStorage.setItem(DRAFT_KEY, JSON.stringify({ step: Math.min(step, 1), fields }))
    } catch {
      /* storage unavailable: drafts are a nice-to-have */
    }
  }, [lead, step, status])

  const go = (n) => {
    setError('')
    setStep(n)
    if (n > 0) focusFirst()
  }

  const pickService = (service) => {
    setLead((l) => ({ ...l, service }))
    setError('')
    // Advance on choice: one tap per step keeps the form feeling short.
    setTimeout(() => go(1), 220)
  }

  const next = () => {
    if (step === 0 && !lead.service) return setError('Pick the service you need.')
    if (step === 1 && !lead.location.trim()) return setError('Tell us where the site is.')
    go(step + 1)
  }

  const onSubmit = async (e) => {
    e.preventDefault()
    if (step < 2) return next()
    if (!lead.name.trim()) return setError('Add your name so we know who to ask for.')
    if (lead.phone.replace(/\D/g, '').length < 10) return setError('Add a phone number we can reach you on.')
    if (lead.email && !/^\S+@\S+\.\S+$/.test(lead.email)) return setError('That email address doesn’t look right.')
    setError('')
    setStatus('sending')
    try {
      const via = await submitLead(lead)
      setStatus(via)
      try {
        localStorage.removeItem(DRAFT_KEY)
      } catch {
        /* ignore */
      }
    } catch {
      setStatus('error')
    }
  }

  const reset = () => {
    setLead(EMPTY)
    setStep(0)
    setStatus('idle')
  }

  const done = status === 'sent' || status === 'email'
  const summary = [lead.service, lead.location, lead.size].filter(Boolean)

  return (
    <section className="section contact" id="contact" data-stage>
      <div className="container split split--left">
        <div>
          <header className="section__head reveal">
            <p className="eyebrow">Free quote</p>
            <h2>
              Get your
              <br />
              flight plan.
            </h2>
            <p className="section__lede">
              Three quick steps, under a minute. A mission planner replies within one working day with a scoped plan and a fixed
              quote.
            </p>
            <ul className="assure">
              {['No obligation', 'Fixed quote', 'DGCA-certified crew'].map((t) => (
                <li key={t} className="mono">
                  <svg viewBox="0 0 16 16" aria-hidden="true">
                    <path d="M3.5 8.5l3 3 6-7" />
                  </svg>
                  {t}
                </li>
              ))}
            </ul>
          </header>

          <div className="form-card reveal" ref={card}>
            {done ? (
              <div className="form-done" role="status">
                <img src={asset('/assets/emblem.png')} alt="" />
                {status === 'sent' ? (
                  <>
                    <h3>Request received.</h3>
                    <p>A mission planner will call or email you within one working day with a plan and a fixed quote.</p>
                  </>
                ) : (
                  <>
                    <h3>Almost done: press send.</h3>
                    <p>
                      Your email app has opened with your request filled in. If it didn’t, email{' '}
                      <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a> or call <a href={CONTACT.phoneHref}>{CONTACT.phone}</a>.
                    </p>
                  </>
                )}
                <button type="button" className="btn btn--ghost" onClick={reset}>
                  Start another request
                </button>
              </div>
            ) : (
              <form onSubmit={onSubmit} noValidate>
                <ol className="wizard__steps" aria-label="Progress">
                  {STEPS.map((s, i) => (
                    <li key={s} className={i === step ? 'is-on' : i < step ? 'is-done' : ''} aria-current={i === step ? 'step' : undefined}>
                      <button type="button" onClick={() => i < step && go(i)} disabled={i >= step} className="mono">
                        <span>{i < step ? '✓' : i + 1}</span>
                        {s}
                      </button>
                    </li>
                  ))}
                </ol>
                <div className="wizard__bar" aria-hidden="true">
                  <i style={{ width: `${((step + 1) / STEPS.length) * 100}%` }} />
                </div>

                {step > 0 && summary.length > 0 && (
                  <p className="wizard__summary">
                    {summary.map((s) => (
                      <span key={s}>{s}</span>
                    ))}
                  </p>
                )}

                <div className="wizard__pane" key={step}>
                  {step === 0 && (
                    <fieldset className="chips">
                      <legend className="wizard__q">What do you need?</legend>
                      {TYPES.map((t) => (
                        <label key={t} className={`chip ${lead.service === t ? 'chip--on' : ''}`}>
                          <input type="radio" name="service" value={t} checked={lead.service === t} onChange={() => pickService(t)} />
                          {t}
                        </label>
                      ))}
                    </fieldset>
                  )}

                  {step === 1 && (
                    <>
                      <p className="wizard__q">Tell us about the site.</p>
                      <div className="fields">
                        <label className="field">
                          <span className="mono">Site location *</span>
                          <input value={lead.location} onChange={set('location')} autoComplete="address-level2" placeholder="City or site address" />
                        </label>
                        <label className="field">
                          <span className="mono">Site size</span>
                          <input value={lead.size} onChange={set('size')} placeholder={SIZE_HINTS[lead.service] ?? 'Acres, MW, floors or assets'} />
                        </label>
                        <fieldset className="chips chips--sm field--full">
                          <legend className="mono">When do you need it?</legend>
                          {TIMELINES.map((t) => (
                            <label key={t} className={`chip ${lead.timeline === t ? 'chip--on' : ''}`}>
                              <input type="radio" name="timeline" value={t} checked={lead.timeline === t} onChange={set('timeline')} />
                              {t}
                            </label>
                          ))}
                        </fieldset>
                        <label className="field field--full">
                          <span className="mono">Anything else? (optional)</span>
                          <textarea value={lead.details} onChange={set('details')} rows="3" placeholder="Known issues, access constraints, the report format you need" />
                        </label>
                      </div>
                    </>
                  )}

                  {step === 2 && (
                    <>
                      <p className="wizard__q">Where should we send your plan?</p>
                      <div className="fields">
                        <label className="field">
                          <span className="mono">Name *</span>
                          <input value={lead.name} onChange={set('name')} autoComplete="name" placeholder="Your name" />
                        </label>
                        <label className="field">
                          <span className="mono">Phone *</span>
                          <input
                            value={lead.phone}
                            onChange={set('phone')}
                            type="tel"
                            inputMode="tel"
                            autoComplete="tel"
                            placeholder="+91 98765 43210"
                          />
                        </label>
                        <label className="field">
                          <span className="mono">Email</span>
                          <input value={lead.email} onChange={set('email')} type="email" autoComplete="email" placeholder="you@company.com" />
                        </label>
                        <label className="field">
                          <span className="mono">Company</span>
                          <input value={lead.company} onChange={set('company')} autoComplete="organization" placeholder="Optional" />
                        </label>
                      </div>
                    </>
                  )}
                </div>

                {error && (
                  <p className="form-error" role="alert">
                    {error}
                  </p>
                )}
                {status === 'error' && (
                  <p className="form-error" role="alert">
                    We couldn’t send that just now. Please try again, or email <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>.
                  </p>
                )}

                <div className="wizard__nav">
                  {step > 0 && (
                    <button type="button" className="btn btn--ghost" onClick={() => go(step - 1)}>
                      Back
                    </button>
                  )}
                  {step < 2 ? (
                    <button type="submit" className="btn btn--navy wizard__next">
                      Continue
                      <Arrow />
                    </button>
                  ) : (
                    <button type="submit" className="btn btn--navy wizard__next" disabled={status === 'sending'}>
                      {status === 'sending' ? 'Sending…' : 'Get my free quote'}
                      <Arrow />
                    </button>
                  )}
                </div>
                <p className="wizard__fine">
                  {step === 2 ? 'We use these details only to reply to your request.' : `Step ${step + 1} of 3 · takes under a minute`}
                </p>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
