import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import SafeCanvas from './SafeCanvas.jsx'
import { asset } from '../asset.js'
import { onShowInLab, requestQuote } from '../lead.js'
import { INSPECTIONS, SEVERITY } from '../content.js'
import { reducedMotion } from '../three/store.js'

const InspectionViewer = lazy(() => import('../three/InspectionViewer.jsx'))

const TAGS = { thermal: 'IR', ndvi: 'NDVI', map: 'Elevation', plan: 'Shot plan', progress: 'Progress' }

const Arrow = () => (
  <svg viewBox="0 0 20 20" aria-hidden="true">
    <path d="M4 10h11m-4-4 4 4-4 4" />
  </svg>
)

function Legend({ kind }) {
  if (kind === 'thermal')
    return (
      <div className="legend legend--thermal mono" aria-hidden="true">
        <span>Cool</span>
        <i />
        <span>Hot</span>
      </div>
    )
  if (kind === 'progress')
    return (
      <div className="legend mono" aria-hidden="true">
        <span className="legend__key" style={{ '--c': '#1f3f6e' }}>Complete</span>
        <span className="legend__key" style={{ '--c': '#cd9b3e' }}>In progress</span>
        <span className="legend__key legend__key--outline">Planned</span>
      </div>
    )
  if (kind === 'ndvi')
    return (
      <div className="legend legend--ndvi mono" aria-hidden="true">
        <span>Stressed</span>
        <i />
        <span>Healthy</span>
      </div>
    )
  if (kind === 'map')
    return (
      <div className="legend legend--map mono" aria-hidden="true">
        <span>Low</span>
        <i />
        <span>High</span>
        <span className="legend__key legend__key--line">Contour</span>
      </div>
    )
  if (kind === 'plan')
    return (
      <div className="legend mono" aria-hidden="true">
        <span className="legend__key legend__key--line">Flight path</span>
        <span className="legend__key" style={{ '--c': '#cd9b3e' }}>Shot</span>
      </div>
    )
  return (
    <div className="legend mono" aria-hidden="true">
      <span className="legend__key" style={{ '--c': '#d9434a' }}>Critical</span>
      <span className="legend__key" style={{ '--c': '#f39a2b' }}>Major</span>
      <span className="legend__key" style={{ '--c': '#cd9b3e' }}>Minor</span>
    </div>
  )
}

export default function Inspections({ has3d }) {
  const [idx, setIdx] = useState(0)
  const [analysis, setAnalysis] = useState(false)
  const [scanning, setScanning] = useState(false)
  const [active, setActive] = useState(null)
  const [inView, setInView] = useState(false)
  const stage = useRef()
  const timer = useRef()
  const tabs = useRef([])
  const item = INSPECTIONS[idx]

  // Only run the viewer's WebGL context while it is near the viewport.
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { rootMargin: '200px 0px' })
    io.observe(stage.current)
    return () => io.disconnect()
  }, [])
  useEffect(() => () => clearTimeout(timer.current), [])

  // "View in 3D" on a service card opens that service's scene.
  useEffect(
    () =>
      onShowInLab(({ service }) => {
        const i = INSPECTIONS.findIndex((s) => s.service === service)
        if (i >= 0) choose(i)
      }),
    [], // eslint-disable-line react-hooks/exhaustive-deps
  )

  const choose = (i) => {
    clearTimeout(timer.current)
    setIdx(i)
    setAnalysis(false)
    setScanning(false)
    setActive(null)
  }

  const onTabKey = (e) => {
    const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
    if (!step) return
    e.preventDefault()
    const next = (idx + step + INSPECTIONS.length) % INSPECTIONS.length
    choose(next)
    tabs.current[next]?.focus()
  }

  const toggleScan = () => {
    if (scanning) return
    if (analysis) {
      setAnalysis(false)
      setActive(null)
      return
    }
    setScanning(true)
    timer.current = setTimeout(
      () => {
        setScanning(false)
        setAnalysis(true)
        setActive(item.findings[0].id)
      },
      reducedMotion ? 0 : 1300,
    )
  }

  const fallback = <img className="viewer__fallback" src={asset('/assets/emblem.png')} alt="" />

  return (
    <section className="section inspect" id="inspections" data-stage>
      <div className="container">
        <header className="inspect__head reveal">
          <p className="eyebrow">Inspection lab</p>
          <h2>
            See what our
            <br />
            drones see.
          </h2>
          <p className="section__lede">
            Every capability, in 3D. Pick one and run the scan. The sites are simulated, but the findings are the kind our pilots
            deliver on real ones.
          </p>
        </header>

        <div className="inspect__tabs reveal" role="tablist" aria-label="Inspection type" onKeyDown={onTabKey}>
          {INSPECTIONS.map((s, i) => (
            <button
              key={s.id}
              ref={(el) => (tabs.current[i] = el)}
              role="tab"
              id={`tab-${s.id}`}
              aria-selected={i === idx}
              aria-controls="inspect-panel"
              tabIndex={i === idx ? 0 : -1}
              className={`tab ${i === idx ? 'tab--on' : ''}`}
              onClick={() => choose(i)}
            >
              <span className="mono">{String(i + 1).padStart(2, '0')}</span>
              {s.tab}
            </button>
          ))}
        </div>

        <div className="inspect__body" id="inspect-panel" role="tabpanel" aria-labelledby={`tab-${item.id}`}>
          <div className="inspect__info reveal">
            <div className="inspect__pane" key={item.id}>
              <h3>{item.title}</h3>
              <p className="inspect__lede">{item.body}</p>

              {analysis ? (
                <>
                  <p className="inspect__label mono" role="status">
                    {item.findings.length} {item.label ?? 'findings'} · simulated data
                  </p>
                  <ol className="findings">
                    {item.findings.map((f, i) => (
                      <li key={f.id}>
                        <button
                          type="button"
                          className={`finding ${active === f.id ? 'finding--on' : ''}`}
                          aria-expanded={active === f.id}
                          onClick={() => setActive(active === f.id ? null : f.id)}
                        >
                          <span className={`sev sev--${f.sev}`}>{i + 1}</span>
                          <span className="finding__title">{f.title}</span>
                          <span className="finding__sev mono">{SEVERITY[f.sev]}</span>
                        </button>
                        {active === f.id && <p className="finding__detail">{f.detail}</p>}
                      </li>
                    ))}
                  </ol>
                  <div className="nudge">
                    <p>{item.nudge}</p>
                    <button type="button" className="btn btn--navy" onClick={() => requestQuote(item.service)}>
                      Get a free quote
                      <Arrow />
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <p className="inspect__label mono">{item.detectsLabel ?? 'What we detect'}</p>
                  <ul className="detects">
                    {item.detects.map((d) => (
                      <li key={d}>{d}</li>
                    ))}
                  </ul>
                  <p className="inspect__label mono">You receive</p>
                  <p className="inspect__deliver">{item.deliver}</p>
                  <div className="inspect__ctas">
                    <button type="button" className="btn btn--navy" onClick={toggleScan} disabled={scanning}>
                      {scanning ? 'Scanning…' : item.scan}
                    </button>
                    <button type="button" className="btn btn--ghost" onClick={() => requestQuote(item.service)}>
                      Get a quote
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>

          <div className="inspect__stage reveal">
            <div className={`viewer viewer--lab ${analysis && item.kind === 'thermal' ? 'viewer--thermal' : ''}`} ref={stage}>
              {has3d
                ? inView && (
                    <SafeCanvas fallback={fallback}>
                      <Suspense fallback={null}>
                        <InspectionViewer
                          scene={item.id}
                          kind={item.kind}
                          analysis={analysis}
                          findings={item.findings}
                          active={active}
                          setActive={setActive}
                        />
                      </Suspense>
                    </SafeCanvas>
                  )
                : fallback}
              <i className="viewer__corner viewer__corner--tl" />
              <i className="viewer__corner viewer__corner--tr" />
              <i className="viewer__corner viewer__corner--bl" />
              <i className="viewer__corner viewer__corner--br" />
              <span className="viewer__tag mono">
                {analysis ? (TAGS[item.kind] ?? 'Analysis') : 'RGB'} · {item.tab}
              </span>
              {has3d && <span className="viewer__hint mono">{analysis ? 'Tap a pin' : 'Drag to orbit'}</span>}
              {scanning && <div className="viewer__scan" aria-hidden="true" />}
              {analysis && <Legend kind={item.kind} />}
              <div className="viewer__controls">
                <button
                  type="button"
                  className={`toggle ${analysis ? 'toggle--on' : ''}`}
                  aria-pressed={analysis}
                  onClick={toggleScan}
                  disabled={scanning}
                >
                  {scanning ? 'Scanning…' : analysis ? 'Camera view' : item.scan}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
