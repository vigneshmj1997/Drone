import { useEffect, useRef } from 'react'
import { flight } from '../three/store.js'

const MODES = ['Hover', 'Recon', 'Scan', 'Diagnostic', 'Docked', 'Survey', 'Loiter', 'Return']

/** Live flight telemetry, written straight to the DOM each frame. */
export default function Hud() {
  const alt = useRef()
  const spd = useRef()
  const hdg = useRef()
  const mode = useRef()

  useEffect(() => {
    let raf
    const tick = () => {
      alt.current.textContent = flight.altitude.toFixed(1).padStart(5, '0')
      spd.current.textContent = (flight.speed * 9).toFixed(1).padStart(4, '0')
      hdg.current.textContent = String(Math.round(flight.heading)).padStart(3, '0')
      mode.current.textContent = MODES[Math.round(flight.stage)] ?? MODES[0]
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [])

  return (
    <aside className="hud mono" aria-hidden="true">
      <div className="hud__mode">
        <i />
        <span ref={mode}>Hover</span>
      </div>
      <div className="hud__row">
        <span>ALT</span>
        <b ref={alt}>120.0</b>
        <small>m</small>
      </div>
      <div className="hud__row">
        <span>SPD</span>
        <b ref={spd}>00.0</b>
        <small>m/s</small>
      </div>
      <div className="hud__row">
        <span>HDG</span>
        <b ref={hdg}>000</b>
        <small>°</small>
      </div>
    </aside>
  )
}
