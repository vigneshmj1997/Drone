import { useEffect, useState } from 'react'
import { asset } from '../asset.js'

export default function Loader({ onDone }) {
  const [phase, setPhase] = useState('in') // in -> out -> gone

  useEffect(() => {
    const t1 = setTimeout(() => setPhase('out'), 1700)
    const t2 = setTimeout(() => {
      setPhase('gone')
      onDone()
    }, 2500)
    return () => {
      clearTimeout(t1)
      clearTimeout(t2)
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  if (phase === 'gone') return null
  return (
    <div className={`loader ${phase === 'out' ? 'loader--out' : ''}`} role="status" aria-label="Loading NEKHBET">
      <img src={asset('/assets/logo.png')} alt="NEKHBET Aerial Solution" className="loader__logo" />
      <div className="loader__bar">
        <span />
      </div>
      <p className="loader__label mono">Pre-flight checks · systems nominal</p>
    </div>
  )
}
