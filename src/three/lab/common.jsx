import { createContext, useContext, useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import * as THREE from 'three'
import Drone, { GOLD } from '../Drone.jsx'
import { reducedMotion } from '../store.js'

/** Inspection Lab state shared with every scene: { analysis, kind, findings, active, setActive }. */
export const Lab = createContext({ analysis: false, kind: 'thermal', findings: [], active: null, setActive() {} })
export const useLab = () => useContext(Lab)

/* ───────── thermal palette (ironbow, as on most radiometric cameras) ───────── */

const STOPS = [
  [0, '#0c0a2e'],
  [0.22, '#33157a'],
  [0.42, '#8a2391'],
  [0.6, '#d6404c'],
  [0.78, '#f59a2c'],
  [0.92, '#ffe066'],
  [1, '#fffbe6'],
].map(([t, hex]) => [t, new THREE.Color(hex)])

export function ironbow(t) {
  const v = THREE.MathUtils.clamp(t, 0, 1)
  for (let i = 1; i < STOPS.length; i++) {
    if (v <= STOPS[i][0]) {
      const [a, ca] = STOPS[i - 1]
      const [b, cb] = STOPS[i]
      return ca.clone().lerp(cb, (v - a) / (b - a))
    }
  }
  return STOPS.at(-1)[1].clone()
}

const MUTED = '#cdd3dc'

/**
 * A mesh whose material follows the lab mode.
 *  color/map/rough/metal: normal camera view
 *  heat (0..1):           colour in a thermal scan
 *  flag:                  highlight colour in defect / progress views (others are muted)
 *  only:                  'analysis' or 'normal' to show the mesh in one mode only
 *  wire:                  draw as wireframe (lattice towers)
 * In 'plan' scenes (cinematography) the analysis view only adds overlays, so meshes keep their colours.
 */
export function T({ color = '#cccccc', map = null, rough = 0.65, metal = 0.05, heat = 0.3, flag, only, wire = false, children, ...props }) {
  const lab = useLab()
  const { kind } = lab
  const analysis = lab.analysis && kind !== 'plan'
  const thermal = useMemo(() => ironbow(heat), [heat])
  if (only === 'analysis' && !lab.analysis) return null
  if (only === 'normal' && lab.analysis) return null

  let material
  if (analysis && kind === 'thermal') {
    material = (
      <meshStandardMaterial
        key="thermal"
        color={thermal.clone().multiplyScalar(0.3)}
        emissive={thermal}
        emissiveIntensity={0.85}
        roughness={1}
        metalness={0}
        toneMapped={false}
        wireframe={wire}
      />
    )
  } else if (analysis) {
    material = (
      <meshStandardMaterial
        key="flag"
        color={flag ?? MUTED}
        emissive={flag ?? '#000000'}
        emissiveIntensity={flag ? 0.35 : 0}
        roughness={0.8}
        metalness={0}
        wireframe={wire}
      />
    )
  } else {
    material = <meshStandardMaterial key="normal" color={color} map={map} roughness={rough} metalness={metal} wireframe={wire} />
  }

  return (
    <mesh castShadow receiveShadow {...props}>
      {children}
      {material}
    </mesh>
  )
}

/** A thin cylinder between two points (cables, pipes). */
export function Span({ a, b, r = 0.012, ...props }) {
  const { position, quaternion, length } = useMemo(() => {
    const va = new THREE.Vector3(...a)
    const vb = new THREE.Vector3(...b)
    const dir = vb.clone().sub(va)
    return {
      position: va.clone().add(vb).multiplyScalar(0.5),
      length: dir.length(),
      quaternion: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize()),
    }
  }, [a, b])
  return (
    <T position={position} quaternion={quaternion} {...props}>
      <cylinderGeometry args={[r, r, length, 8]} />
    </T>
  )
}

/** Soft-edged ground disc that fades into the viewer background. */
export function Ground({ radius = 7.5, color = '#ddd6c6', heat = 0.1 }) {
  const { analysis, kind } = useLab()
  const alpha = useMemo(() => {
    const c = document.createElement('canvas')
    c.width = c.height = 128
    const g = c.getContext('2d')
    const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64)
    grd.addColorStop(0, '#fff')
    grd.addColorStop(0.62, '#fff')
    grd.addColorStop(1, '#000')
    g.fillStyle = grd
    g.fillRect(0, 0, 128, 128)
    return new THREE.CanvasTexture(c)
  }, [])
  useEffect(() => () => alpha.dispose(), [alpha])
  const thermal = analysis && kind === 'thermal'
  const muted = analysis && !thermal && kind !== 'plan'
  return (
    <mesh rotation-x={-Math.PI / 2} receiveShadow>
      <circleGeometry args={[radius, 72]} />
      <meshStandardMaterial
        color={thermal ? ironbow(heat) : muted ? '#e6e9ee' : color}
        alphaMap={alpha}
        transparent
        depthWrite={false}
        roughness={1}
      />
    </mesh>
  )
}

/* ───────── drone on an inspection path, with its sensor footprint ───────── */

// Unit cone: apex at the origin, opening along +z to radius 1 at z = 1.
const BEAM_GEO = new THREE.ConeGeometry(1, 1, 40, 1, true).translate(0, -0.5, 0).rotateX(-Math.PI / 2)

function beamMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: { uTime: { value: 0 }, uColor: { value: new THREE.Color(GOLD) } },
    vertexShader: /* glsl */ `
      varying float vZ;
      void main() {
        vZ = position.z;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      uniform float uTime; uniform vec3 uColor;
      varying float vZ;
      void main() {
        float fade = smoothstep(0.0, 0.25, vZ) * (1.0 - 0.4 * vZ);
        float lines = smoothstep(0.8, 1.0, sin(vZ * 30.0 - uTime * 6.0));
        gl_FragColor = vec4(uColor, (0.1 + lines * 0.2) * fade);
      }`,
  })
}

/**
 * path(t) → { pos: [x, y, z], look: [x, y, z] }: where the drone is and what its sensor points at.
 * The nose follows the direction of travel.
 */
export function Flier({ path, scale = 0.17, spread = 0.3 }) {
  const body = useRef()
  const cone = useRef()
  const state = useRef({ yaw: 0, prev: null })
  const mat = useMemo(beamMaterial, [])
  const { analysis, kind } = useLab()
  const v = useMemo(() => ({ p: new THREE.Vector3(), l: new THREE.Vector3() }), [])

  useEffect(() => () => mat.dispose(), [mat])
  useEffect(() => {
    mat.uniforms.uColor.value.set(analysis && kind === 'thermal' ? '#bfe9ff' : GOLD)
  }, [mat, analysis, kind])

  useFrame(({ clock }, rawDt) => {
    const dt = Math.min(rawDt, 0.05)
    const t = reducedMotion ? 4 : clock.elapsedTime
    const { pos, look } = path(t)
    v.p.set(...pos)
    v.l.set(...look)

    const s = state.current
    if (s.prev) {
      const dx = v.p.x - s.prev.x
      const dz = v.p.z - s.prev.z
      if (dx * dx + dz * dz > 1e-8) {
        const target = Math.atan2(dx, dz)
        const diff = ((((target - s.yaw + Math.PI) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)) - Math.PI
        s.yaw += diff * (1 - Math.exp(-4 * dt))
      }
    } else {
      s.prev = new THREE.Vector3()
    }
    s.prev.copy(v.p)

    const bob = reducedMotion ? 0 : Math.sin(t * 2.1) * 0.03
    body.current.position.set(v.p.x, v.p.y + bob, v.p.z)
    body.current.rotation.set(0.1, s.yaw, Math.sin(t * 1.3) * 0.03)

    cone.current.position.copy(body.current.position)
    cone.current.position.y -= scale * 0.35
    cone.current.lookAt(v.l)
    const d = cone.current.position.distanceTo(v.l)
    const r = d * spread
    cone.current.scale.set(r, r, d)
    mat.uniforms.uTime.value = clock.elapsedTime
  })

  return (
    <>
      <group ref={body} rotation-order="YXZ" scale={scale}>
        <Drone />
      </group>
      <mesh ref={cone} geometry={BEAM_GEO} material={mat} renderOrder={2} />
    </>
  )
}

/** Numbered marker for a finding, shown once the scan has run. */
export function Pin({ id, position }) {
  const { analysis, findings, active, setActive } = useLab()
  const i = findings.findIndex((f) => f.id === id)
  if (!analysis || i < 0) return null
  const f = findings[i]
  return (
    <Html position={position} center zIndexRange={[6, 0]}>
      <button
        type="button"
        className={`pin pin--${f.sev} ${active === id ? 'pin--on' : ''}`}
        onClick={() => setActive(active === id ? null : id)}
        aria-label={`Finding ${i + 1}: ${f.title}`}
      >
        {i + 1}
      </button>
    </Html>
  )
}

/** Small looping rotation helper for moving parts (crane jib, etc.). */
export function useSway(ref, fn) {
  useFrame(({ clock }) => {
    if (ref.current && !reducedMotion) fn(ref.current, clock.elapsedTime)
  })
}
