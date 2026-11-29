import { useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { ContactShadows, OrbitControls } from '@react-three/drei'
import * as THREE from 'three'
import Drone from './Drone.jsx'
import Studio from './Studio.jsx'
import { reducedMotion } from './store.js'

function HoverDrone({ exploded, spinning }) {
  const g = useRef()
  const explode = useRef(0)
  const propScale = useRef(1)
  const width = useThree((s) => s.size.width)
  useFrame(({ clock }, dt) => {
    explode.current = THREE.MathUtils.damp(explode.current, exploded ? 1 : 0, 3, dt)
    propScale.current = THREE.MathUtils.damp(propScale.current, spinning ? 1 : 0, 1.6, dt)
    g.current.position.y = reducedMotion ? 0 : Math.sin(clock.elapsedTime * 1.6) * 0.05 * propScale.current
    // Fill the frame when assembled; pull back so the exploded parts stay in view.
    g.current.scale.setScalar(THREE.MathUtils.lerp(1.22, 0.92, explode.current) * Math.min(1, width / 560))
  })
  return (
    <group ref={g}>
      <Drone explode={explode} propScale={propScale} />
    </group>
  )
}

/** OrbitControls sets touch-action: none, which traps page scrolling on phones. */
function AllowVerticalScroll() {
  const controls = useThree((s) => s.controls)
  useFrame(() => {
    const el = controls?.domElement
    if (el && el.style.touchAction !== 'pan-y') el.style.touchAction = 'pan-y'
  })
  return null
}

const SMALL = typeof window !== 'undefined' && window.matchMedia('(max-width: 1023px)').matches

export default function HangarViewer({ exploded, spinning }) {
  return (
    <Canvas
      className="viewer__canvas"
      dpr={SMALL ? [1, 1.5] : [1, 2]}
      camera={{ position: [4.3, 2.3, 4.5], fov: 34 }}
      gl={{ antialias: true, alpha: true }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping
        gl.toneMappingExposure = 1.05
      }}
    >
      <Studio />
      <HoverDrone exploded={exploded} spinning={spinning} />
      <ContactShadows position={[0, -0.95, 0]} opacity={0.42} scale={7} blur={2.6} far={2.4} color="#031c39" />
      <OrbitControls
        makeDefault
        target={[0, -0.05, 0]}
        enablePan={false}
        enableZoom={false}
        enableDamping
        autoRotate={!reducedMotion}
        autoRotateSpeed={0.7}
        minPolarAngle={0.35}
        maxPolarAngle={1.62}
      />
      <AllowVerticalScroll />
    </Canvas>
  )
}
