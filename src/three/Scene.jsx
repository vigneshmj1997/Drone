import { useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Sparkles } from '@react-three/drei'
import * as THREE from 'three'
import Drone, { GOLD } from './Drone.jsx'
import Studio from './Studio.jsx'
import { flight, reducedMotion } from './store.js'

/*
 * One keyframe per page section. x / y are fractions of the half-viewport,
 * so the drone lands in the same visual spot at any screen size.
 */
const DESKTOP = [
  { x: 0.4, y: -0.02, z: 0, rx: 0.32, ry: -0.55, rz: 0, s: 0.92, explode: 0, beam: 0, spin: 0 }, // hero
  { x: -0.48, y: 0.0, z: -0.6, rx: 0.75, ry: 0.7, rz: 0.08, s: 0.82, explode: 0, beam: 0, spin: 0 }, // services
  { x: -0.95, y: 1.6, z: -1, rx: 0.3, ry: 0.4, rz: 0, s: 0.6, explode: 0, beam: 0, spin: 0 }, // inspections (docked: own viewer)
  { x: 0.46, y: -0.02, z: -0.4, rx: 0.5, ry: -0.4, rz: 0, s: 0.74, explode: 1, beam: 0, spin: 1 }, // engineering
  { x: 0.95, y: 1.6, z: -1, rx: 0.3, ry: -0.3, rz: 0, s: 0.6, explode: 0, beam: 0, spin: 0 }, // hangar (docked: off-frame)
  { x: -0.48, y: 0.38, z: -1.2, rx: 0.18, ry: 0.5, rz: 0, s: 0.75, explode: 0, beam: 1, spin: 0 }, // process
  { x: -0.46, y: 0.02, z: -0.6, rx: 0.42, ry: 0.65, rz: 0.06, s: 0.8, explode: 0, beam: 0, spin: 0 }, // faq
  { x: 0.45, y: 0.05, z: -0.4, rx: 0.28, ry: -0.85, rz: 0, s: 0.82, explode: 0, beam: 0, spin: 0 }, // contact
]
// On narrow screens text fills the width, so the drone climbs out of frame
// for text-heavy sections and returns for the hero and the exploded view.
const MOBILE = [
  { x: 0, y: 0.56, z: 0, rx: 0.4, ry: -0.5, rz: 0, s: 0.8, explode: 0, beam: 0, spin: 0 },
  { x: 0.6, y: 1.7, z: -1, rx: 0.6, ry: 0.7, rz: 0, s: 0.6, explode: 0, beam: 0, spin: 0 },
  { x: -0.6, y: 1.7, z: -1, rx: 0.3, ry: 0.4, rz: 0, s: 0.6, explode: 0, beam: 0, spin: 0 },
  { x: 0, y: 0.58, z: -0.5, rx: 0.5, ry: -0.4, rz: 0, s: 0.62, explode: 1, beam: 0, spin: 1 },
  { x: 0.6, y: 1.7, z: -1, rx: 0.3, ry: -0.3, rz: 0, s: 0.6, explode: 0, beam: 0, spin: 0 },
  { x: -0.6, y: 1.7, z: -1, rx: 0.2, ry: 0.5, rz: 0, s: 0.6, explode: 0, beam: 0, spin: 0 },
  { x: -0.6, y: 1.7, z: -1, rx: 0.2, ry: 0.5, rz: 0, s: 0.6, explode: 0, beam: 0, spin: 0 },
  { x: 0.6, y: 1.7, z: -1, rx: 0.3, ry: -0.8, rz: 0, s: 0.6, explode: 0, beam: 0, spin: 0 },
]
const KEYS = Object.keys(DESKTOP[0])

function sample(frames, stage) {
  const i = Math.max(0, Math.min(frames.length - 1, Math.floor(stage)))
  const j = Math.min(frames.length - 1, i + 1)
  const t = stage - i
  const out = {}
  for (const k of KEYS) out[k] = THREE.MathUtils.lerp(frames[i][k], frames[j][k], t)
  return out
}

/** Surveying scan cone projected from the gimbal. */
function Beam({ amount }) {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.NormalBlending,
        uniforms: { uTime: { value: 0 }, uAmount: { value: 0 }, uColor: { value: new THREE.Color(GOLD) } },
        vertexShader: /* glsl */ `
          varying float vH;
          void main() {
            vH = position.y / 4.0 + 0.5; // 1 at apex, 0 at base
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }`,
        fragmentShader: /* glsl */ `
          uniform float uTime; uniform float uAmount; uniform vec3 uColor;
          varying float vH;
          void main() {
            float fade = smoothstep(0.0, 0.9, vH) * smoothstep(1.0, 0.94, vH);
            float lines = smoothstep(0.86, 1.0, sin((vH * 26.0) + uTime * 5.0));
            float a = (0.13 * fade + lines * 0.22 * fade) * uAmount;
            gl_FragColor = vec4(uColor, a);
          }`,
      }),
    [],
  )
  const ref = useRef()
  useFrame(({ clock }) => {
    mat.uniforms.uTime.value = clock.elapsedTime
    mat.uniforms.uAmount.value = amount.current
    ref.current.visible = amount.current > 0.01
  })
  return (
    <mesh ref={ref} material={mat} position={[0, -2.42, 0.56]}>
      <coneGeometry args={[1.7, 4, 64, 1, true]} />
    </mesh>
  )
}

function Rig() {
  const outer = useRef()
  const inner = useRef()
  const explode = useRef(0)
  const beam = useRef(0)
  const cur = useRef(null)
  const prev = useRef(new THREE.Vector3())
  const bank = useRef({ roll: 0, pitch: 0 })
  const { viewport, size } = useThree()

  useFrame(({ clock }, rawDt) => {
    const dt = Math.min(rawDt, 0.05)
    const t = clock.elapsedTime
    const narrow = size.width < 1024
    const frames = narrow ? MOBILE : DESKTOP
    const target = sample(frames, flight.stage)

    // Intro: descend from above the viewport once the loader lifts.
    if (!flight.ready) target.y = 1.6
    if (!cur.current) cur.current = { ...target }
    const c = cur.current
    const lambda = flight.ready ? 3.2 : 50
    for (const k of KEYS) c[k] = THREE.MathUtils.damp(c[k], target[k], lambda, dt)

    const hw = viewport.width / 2
    const hh = viewport.height / 2
    const px = reducedMotion ? 0 : flight.pointer.x
    const py = reducedMotion ? 0 : flight.pointer.y
    const bob = reducedMotion ? 0 : Math.sin(t * 1.7) * 0.06 + Math.sin(t * 0.9) * 0.03

    const x = c.x * hw + px * 0.18
    const y = c.y * hh + bob + py * 0.12
    outer.current.position.set(x, y, c.z)
    // Narrower desktops (e.g. 1024×768 tablets) get a proportionally smaller drone so it stays beside the copy.
    outer.current.scale.setScalar(c.s * Math.min(1.1, viewport.width / (narrow ? 3.6 : 6.8)))

    // Bank into the direction of travel, like a real multirotor.
    const vel = new THREE.Vector3(x, y, c.z).sub(prev.current).divideScalar(Math.max(dt, 1e-4))
    prev.current.set(x, y, c.z)
    flight.speed = THREE.MathUtils.damp(flight.speed, vel.length(), 4, dt)
    bank.current.roll = THREE.MathUtils.damp(bank.current.roll, THREE.MathUtils.clamp(-vel.x * 0.09, -0.45, 0.45), 4, dt)
    bank.current.pitch = THREE.MathUtils.damp(bank.current.pitch, THREE.MathUtils.clamp(vel.y * 0.05, -0.3, 0.3), 4, dt)

    const spin = c.spin * t * 0.35
    inner.current.rotation.set(
      c.rx + bank.current.pitch - py * 0.18 + Math.sin(t * 1.3) * 0.02,
      c.ry + spin + px * 0.35,
      c.rz + bank.current.roll - px * 0.1 + Math.cos(t * 1.1) * 0.02,
    )

    explode.current = c.explode
    beam.current = c.beam
    flight.altitude = 120 + y * 18 - c.z * 10
    flight.heading = ((((c.ry + spin) * 180) / Math.PI) % 360 + 360) % 360
  })

  return (
    <group ref={outer}>
      <group ref={inner}>
        <Drone explode={explode} />
        <Beam amount={beam} />
      </group>
    </group>
  )
}

const SMALL = typeof window !== 'undefined' && window.matchMedia('(max-width: 1023px)').matches

export default function Scene() {
  return (
    <div className="scene" aria-hidden="true">
      <Canvas
        dpr={SMALL ? [1, 1.5] : [1, 2]}
        camera={{ position: [0, 0, 7], fov: 35 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping
          gl.toneMappingExposure = 1.05
        }}
      >
        <Studio />
        <Rig />
        {!reducedMotion && <Sparkles count={SMALL ? 24 : 60} scale={[14, 8, 4]} size={1.6} speed={0.25} opacity={0.35} color="#0a2448" />}
      </Canvas>
    </div>
  )
}
