import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import * as THREE from 'three'
import Studio from './Studio.jsx'
import { Lab } from './lab/common.jsx'
import { SCENES as BASE_SCENES } from './lab/scenes.jsx'
import { MORE_SCENES } from './lab/scenes2.jsx'

const SCENES = { ...BASE_SCENES, ...MORE_SCENES }

/** Glides the camera to each scene's framing until the visitor grabs the controls. */
function CameraRig({ cam, target }) {
  const camera = useThree((s) => s.camera)
  const controls = useThree((s) => s.controls)
  const aspect = useThree((s) => s.size.width / s.size.height)
  const flying = useRef(true)
  const goal = useMemo(() => {
    // Pull back on narrow (portrait) viewers so the whole site stays in frame.
    const k = THREE.MathUtils.clamp(4 / 3 / aspect, 1, 1.6)
    const t = new THREE.Vector3(...target)
    return { t, p: new THREE.Vector3(...cam).sub(t).multiplyScalar(k).add(t) }
  }, [cam, target, aspect])

  useEffect(() => {
    flying.current = true
    if (!controls) return
    const stop = () => (flying.current = false)
    controls.addEventListener('start', stop)
    return () => controls.removeEventListener('start', stop)
  }, [controls, goal])

  useFrame((_, dt) => {
    if (!flying.current || !controls) return
    const k = 1 - Math.exp(-3.5 * Math.min(dt, 0.05))
    camera.position.lerp(goal.p, k)
    controls.target.lerp(goal.t, k)
    controls.update()
    if (camera.position.distanceTo(goal.p) < 0.005) flying.current = false
  })
  return null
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

export default function InspectionViewer({ scene, kind, analysis, findings, active, setActive }) {
  const cfg = SCENES[scene]
  const Model = cfg.Model
  const lab = useMemo(() => ({ analysis, kind, findings, active, setActive }), [analysis, kind, findings, active, setActive])

  return (
    <Canvas
      className="viewer__canvas"
      shadows
      dpr={SMALL ? [1, 1.5] : [1, 2]}
      camera={{ position: cfg.cam, fov: 34 }}
      gl={{ antialias: true, alpha: true }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping
        gl.toneMappingExposure = 1.0
      }}
    >
      <Lab.Provider value={lab}>
        <Studio />
        <directionalLight
          castShadow
          position={[5, 10, 6]}
          intensity={0.9}
          shadow-mapSize={[1024, 1024]}
          shadow-camera-left={-8}
          shadow-camera-right={8}
          shadow-camera-top={8}
          shadow-camera-bottom={-8}
          shadow-bias={-0.0004}
        />
        <Model key={scene} />
        <CameraRig cam={cfg.cam} target={cfg.target} />
      </Lab.Provider>
      <OrbitControls
        makeDefault
        enablePan={false}
        enableZoom={false}
        enableDamping
        minPolarAngle={0.3}
        maxPolarAngle={1.42}
      />
      <AllowVerticalScroll />
    </Canvas>
  )
}
