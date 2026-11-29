/*
 * Procedural inspection sites for the Inspection Lab. Each scene places <Pin id> markers whose ids
 * match the findings in src/content.js (INSPECTIONS). Units are roughly metres scaled down.
 */
import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Edges } from '@react-three/drei'
import * as THREE from 'three'
import { Flier, Ground, Pin, Span, T, useLab, useSway } from './common.jsx'
import { GOLD } from '../Drone.jsx'
import { reducedMotion } from '../store.js'

/* ═════════════════════════ Solar plant ═════════════════════════ */

function cellTexture() {
  const W = 96
  const H = 160
  const c = document.createElement('canvas')
  c.width = W
  c.height = H
  const g = c.getContext('2d')
  g.fillStyle = '#d3d7dc'
  g.fillRect(0, 0, W, H)
  const cols = 6
  const rows = 10
  const pad = 4
  const cw = (W - pad * 2) / cols
  const ch = (H - pad * 2) / rows
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const px = pad + x * cw
      const py = pad + y * ch
      const grd = g.createLinearGradient(px, py, px + cw, py + ch)
      grd.addColorStop(0, '#1c3468')
      grd.addColorStop(1, '#284a8c')
      g.fillStyle = grd
      g.fillRect(px + 0.8, py + 0.8, cw - 1.6, ch - 1.6)
      g.fillStyle = 'rgba(255,255,255,0.12)'
      g.fillRect(px + cw / 2 - 0.4, py + 0.8, 0.8, ch - 1.6)
    }
  }
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  return t
}

const ROWS = 4
const MODULES = 8
const TILT = 0.42

function Panel({ position, map, heat, children }) {
  return (
    <group position={position} rotation-x={TILT}>
      <T color="#ffffff" map={map} rough={0.22} metal={0.35} heat={heat}>
        <boxGeometry args={[0.9, 0.035, 1.5]} />
      </T>
      {children}
    </group>
  )
}

function Solar() {
  const map = useMemo(cellTexture, [])
  useEffect(() => () => map.dispose(), [map])
  const rowZ = (r) => -2.7 + r * 1.8
  const modX = (i) => -3.5 + i * 1.0

  const path = useMemo(
    () => (t) => {
      const x = 3.6 * Math.sin(t * 0.32)
      const z = 2.6 * Math.sin(t * 0.11 + 0.6)
      return { pos: [x, 2.7, z], look: [x * 0.97, 0.85, z + 0.25] }
    },
    [],
  )

  const special = (r, i) => {
    if (r === 0 && i === 2)
      return (
        <>
          <T only="analysis" heat={1} position={[0.18, 0.022, -0.3]}>
            <boxGeometry args={[0.15, 0.01, 0.15]} />
          </T>
          <Pin id="s1" position={[0.18, 0.3, -0.3]} />
        </>
      )
    if (r === 1 && i === 5) return <Pin id="s2" position={[0, 0.3, 0]} />
    if (r === 2 && i === 6)
      return (
        <>
          <T color="#8f7d5c" rough={1} heat={0.62} position={[0, 0.021, 0.6]}>
            <boxGeometry args={[0.82, 0.008, 0.22]} />
          </T>
          <Pin id="s3" position={[0, 0.3, 0.6]} />
        </>
      )
    return null
  }

  return (
    <>
      <Ground color="#ddd5c2" heat={0.12} />
      <PanelRows
        rowZ={Array.from({ length: ROWS }, (_, r) => rowZ(r))}
        modX={modX}
        map={map}
        heatFor={(r, i) => (r === 1 && i === 5 ? 0.74 : 0.3 + (((i * 7 + r * 13) % 5) - 2) * 0.012)}
        special={special}
      />
      <Flier path={path} />
    </>
  )
}

/** Rows of tilted modules on posts. */
function PanelRows({ rowZ, modX, map, heatFor, special = () => null, structHeat = 0.28 }) {
  return rowZ.map((z, r) => (
    <group key={r}>
      {[-3.6, -1.2, 1.2, 3.6].map((x) => (
        <group key={x}>
          <T color="#8a929c" metal={0.6} rough={0.4} heat={structHeat} position={[x, 0.3, z + 0.5]}>
            <boxGeometry args={[0.05, 0.6, 0.05]} />
          </T>
          <T color="#8a929c" metal={0.6} rough={0.4} heat={structHeat} position={[x, 0.55, z - 0.5]}>
            <boxGeometry args={[0.05, 1.1, 0.05]} />
          </T>
        </group>
      ))}
      {Array.from({ length: MODULES }, (_, i) => (
        <Panel key={i} position={[modX(i), 0.85, z]} map={map} heat={heatFor(r, i)}>
          {special(r, i)}
        </Panel>
      ))}
    </group>
  ))
}

/* ═════════════════════════ Security: intruder on a solar site at night ═════════════════════════ */

/** Builds walk(t) for a looping route of [x, z] points: position, heading and distance walked (drives the gait). */
function makeWalk(route, speed) {
  const segments = route.map((a, i) => {
    const b = route[(i + 1) % route.length]
    const dx = b[0] - a[0]
    const dz = b[1] - a[1]
    const len = Math.hypot(dx, dz)
    return { a, dx: dx / len, dz: dz / len, len }
  })
  const total = segments.reduce((sum, g) => sum + g.len, 0)
  return (t) => {
    const dist = t * speed
    let s = dist % total
    for (const g of segments) {
      if (s <= g.len) return { x: g.a[0] + g.dx * s, z: g.a[1] + g.dz * s, yaw: Math.atan2(g.dx, g.dz), dist }
      s -= g.len
    }
    return { x: route[0][0], z: route[0][1], yaw: 0, dist }
  }
}

// Solar intruder: in through the cut fence, along aisle B, back along aisle C, and out again.
const walkSolar = makeWalk(
  [
    [4.6, -5.0],
    [4.6, -2.2],
    [-4.4, -2.2],
    [-4.4, 0],
    [4.6, 0],
  ],
  0.55,
)

/** Limb that swings from a joint (hip or shoulder). */
function Limb({ limbRef, position, length, radius, color, heat }) {
  return (
    <group ref={limbRef} position={position}>
      <T color={color} rough={0.9} heat={heat} position={[0, -length / 2 - radius, 0]}>
        <capsuleGeometry args={[radius, length, 4, 10]} />
      </T>
    </group>
  )
}

/** Low-poly person in dark clothing, walking a route; glows in thermal and gets a tracking box. */
function Intruder({ walk, pin, scale = 1, stride = 5.2 }) {
  const { analysis } = useLab()
  const body = useRef()
  const legL = useRef()
  const legR = useRef()
  const armL = useRef()
  const armR = useRef()
  const yaw = useRef(null)

  useFrame(({ clock }, dt) => {
    const t = reducedMotion ? 9 : clock.elapsedTime
    const p = walk(t)
    if (yaw.current === null) yaw.current = p.yaw
    const diff = ((((p.yaw - yaw.current + Math.PI) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)) - Math.PI
    yaw.current += diff * (1 - Math.exp(-8 * Math.min(dt, 0.05)))
    const phase = (p.dist / scale) * stride
    const swing = reducedMotion ? 0 : Math.sin(phase) * 0.55
    body.current.position.set(p.x, Math.abs(Math.cos(phase)) * 0.025, p.z)
    body.current.rotation.y = yaw.current
    legL.current.rotation.x = swing
    legR.current.rotation.x = -swing
    armL.current.rotation.x = -swing * 0.8
    armR.current.rotation.x = swing * 0.8
  })

  const CLOTH = '#262b33'
  return (
    <group ref={body} scale={scale}>
      <Limb limbRef={legL} position={[-0.07, 0.62, 0]} length={0.46} radius={0.055} color="#1d2128" heat={0.82} />
      <Limb limbRef={legR} position={[0.07, 0.62, 0]} length={0.46} radius={0.055} color="#1d2128" heat={0.82} />
      <T color={CLOTH} rough={0.9} heat={0.9} position={[0, 0.86, 0]}>
        <capsuleGeometry args={[0.13, 0.26, 4, 12]} />
      </T>
      <Limb limbRef={armL} position={[-0.17, 1.04, 0]} length={0.36} radius={0.042} color={CLOTH} heat={0.86} />
      <Limb limbRef={armR} position={[0.17, 1.04, 0]} length={0.36} radius={0.042} color={CLOTH} heat={0.86} />
      <T color="#33302e" rough={0.9} heat={1} position={[0, 1.2, 0]}>
        <sphereGeometry args={[0.1, 16, 12]} />
      </T>
      {analysis && (
        <mesh position={[0, 0.66, 0]}>
          <boxGeometry args={[0.62, 1.42, 0.62]} />
          <meshBasicMaterial color="#7fdcff" transparent opacity={0.06} depthWrite={false} toneMapped={false} />
          <Edges color="#7fdcff" />
        </mesh>
      )}
      <Pin id={pin} position={[0, 1.6, 0]} />
    </group>
  )
}

function Security() {
  const map = useMemo(cellTexture, [])
  useEffect(() => () => map.dispose(), [map])
  const modX = (i) => -3.5 + i * 1.0

  // The drone holds station behind and above the intruder, sensor locked on.
  const path = useMemo(
    () => (t) => {
      const p = walkSolar(reducedMotion ? 9 : t)
      return {
        pos: [p.x + 0.9 + Math.sin(t * 0.4) * 0.3, 3.0, p.z + 1.7],
        look: [p.x, 0.7, p.z],
      }
    },
    [],
  )

  // Perimeter fence along the north edge, cut open where the intruder gets in.
  const fence = []
  for (let x = -5.2; x <= 3.9; x += 0.65) fence.push(x)

  return (
    <>
      <Ground color="#d3cfbf" heat={0.12} radius={8} />
      <PanelRows rowZ={[-3.3, -1.1, 1.1, 3.3]} modX={modX} map={map} heatFor={() => 0.2} structHeat={0.18} />

      {fence.map((x) => (
        <T key={x} color="#7d858f" metal={0.5} rough={0.5} heat={0.16} position={[x, 0.35, -4.4]}>
          <boxGeometry args={[0.04, 0.7, 0.04]} />
        </T>
      ))}
      {[0.25, 0.5, 0.68].map((y) => (
        <Span key={y} a={[-5.2, y, -4.4]} b={[3.9, y, -4.4]} r={0.008} color="#9aa1a9" metal={0.6} heat={0.16} />
      ))}
      {/* Cut wire hanging at the breach */}
      <Span a={[3.9, 0.5, -4.4]} b={[4.15, 0.12, -4.25]} r={0.008} color="#9aa1a9" metal={0.6} heat={0.16} />
      <Pin id="p2" position={[4.45, 0.9, -4.4]} />

      {/* Security cabin */}
      <group position={[-5.4, 0, -2.6]}>
        <T color="#eceae4" rough={0.7} heat={0.36} position={[0, 0.4, 0]}>
          <boxGeometry args={[0.9, 0.8, 0.7]} />
        </T>
        <T color="#5b7da3" rough={0.2} metal={0.4} heat={0.55} position={[0.455, 0.5, 0]}>
          <boxGeometry args={[0.02, 0.28, 0.4]} />
        </T>
        <Pin id="p3" position={[0, 1.15, 0]} />
      </group>

      <Intruder walk={walkSolar} pin="p1" />
      <Flier path={path} />
    </>
  )
}

/* ═════════════════════════ Wind turbine ═════════════════════════ */

function bladeGeometry() {
  const s = new THREE.Shape()
  s.moveTo(-0.09, 0)
  s.lineTo(0.09, 0)
  s.quadraticCurveTo(0.3, 0.5, 0.2, 1.1)
  s.quadraticCurveTo(0.09, 2.6, 0.025, 3.6)
  s.lineTo(-0.025, 3.6)
  s.quadraticCurveTo(-0.08, 2.2, -0.1, 1.0)
  s.quadraticCurveTo(-0.12, 0.4, -0.09, 0)
  const g = new THREE.ExtrudeGeometry(s, {
    depth: 0.06,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.015,
    bevelSegments: 2,
    curveSegments: 14,
  })
  g.translate(0, 0, -0.03)
  return g
}

const HUB_Y = 6.2
const HUB_Z = 0.78
const WIND_SCALE = 0.75

function Blade({ angle, geo, children }) {
  return (
    <group rotation-z={angle}>
      <T color="#f4f5f6" rough={0.45} heat={0.3} geometry={geo} />
      {children}
    </group>
  )
}

/** Defect marking on the blade's front face (z ≈ 0.06 in blade space). */
function Mark({ y, x = 0, w, h, color, flag, rot = 0 }) {
  return (
    <T color={color} rough={1} flag={flag} heat={0.5} position={[x, y, 0.06]} rotation-z={rot}>
      <boxGeometry args={[w, h, 0.012]} />
    </T>
  )
}

function Wind() {
  const geo = useMemo(bladeGeometry, [])
  useEffect(() => () => geo.dispose(), [geo])
  const hub = [0, HUB_Y * WIND_SCALE, HUB_Z * WIND_SCALE]
  const path = useMemo(
    () => (t) => {
      const a = t * 0.22 - Math.PI / 2
      return {
        pos: [hub[0] + Math.cos(a) * 2.1, hub[1] + Math.sin(a) * 2.1, 1.9],
        look: [hub[0] + Math.cos(a) * 1.7, hub[1] + Math.sin(a) * 1.7, hub[2]],
      }
    },
    [], // eslint-disable-line react-hooks/exhaustive-deps
  )
  const third = (2 * Math.PI) / 3

  return (
    <>
      <Ground color="#d9d6c4" heat={0.1} />
      <group scale={WIND_SCALE}>
        <T color="#c9c3b6" rough={1} position={[0, 0.08, 0]}>
          <cylinderGeometry args={[0.7, 0.8, 0.16, 32]} />
        </T>
        <T color="#eef0f1" rough={0.5} position={[0, 3, 0]}>
          <cylinderGeometry args={[0.16, 0.3, 6, 32]} />
        </T>
        <T color="#e9ebec" rough={0.5} position={[0, HUB_Y, -0.1]}>
          <boxGeometry args={[0.56, 0.56, 1.4]} />
        </T>
        <T color="#e9ebec" rough={0.5} position={[0, HUB_Y, HUB_Z - 0.02]} scale={[1, 1, 1.35]}>
          <sphereGeometry args={[0.25, 24, 16]} />
        </T>
        <group position={[0, HUB_Y, HUB_Z]}>
          {/* Blade A points straight down (parked for inspection), B up-right, C up-left. */}
          <Blade angle={Math.PI} geo={geo}>
            <Mark y={0.75} x={0.02} w={0.012} h={0.26} rot={0.25} color="#555a60" flag="#f39a2b" />
            <Pin id="w2" position={[0.02, 0.75, 0.2]} />
          </Blade>
          <Blade angle={Math.PI + third} geo={geo}>
            <Mark y={3.05} x={0.06} w={0.05} h={0.42} color="#9fa5ab" flag={GOLD} />
            <Pin id="w3" position={[0.06, 3.05, 0.2]} />
          </Blade>
          <Blade angle={Math.PI - third} geo={geo}>
            <Mark y={3.46} w={0.07} h={0.16} color="#2c2c2e" flag="#d9434a" />
            <Pin id="w1" position={[0, 3.46, 0.2]} />
          </Blade>
        </group>
      </group>
      <Flier path={path} scale={0.15} />
    </>
  )
}

/* ═════════════════════════ Wind farm: night surveillance patrol ═════════════════════════ */

/** A complete turbine whose rotor spins (speed 0 = stopped). Children sit in its scaled local space. */
function Turbine({ position, geo, scale = 0.5, speed = 0.7, phase = 0, nacelleHeat = 0.4, children }) {
  const rotor = useRef()
  useFrame((_, dt) => {
    if (rotor.current && !reducedMotion) rotor.current.rotation.z -= speed * Math.min(dt, 0.05)
  })
  return (
    <group position={position} scale={scale}>
      <T color="#c9c3b6" rough={1} heat={0.18} position={[0, 0.08, 0]}>
        <cylinderGeometry args={[0.7, 0.8, 0.16, 32]} />
      </T>
      <T color="#eef0f1" rough={0.5} heat={0.26} position={[0, 3, 0]}>
        <cylinderGeometry args={[0.16, 0.3, 6, 32]} />
      </T>
      <T color="#e9ebec" rough={0.5} heat={nacelleHeat} position={[0, HUB_Y, -0.1]}>
        <boxGeometry args={[0.56, 0.56, 1.4]} />
      </T>
      <T color="#e9ebec" rough={0.5} heat={nacelleHeat * 0.8} position={[0, HUB_Y, HUB_Z - 0.02]} scale={[1, 1, 1.35]}>
        <sphereGeometry args={[0.25, 24, 16]} />
      </T>
      <group ref={rotor} position={[0, HUB_Y, HUB_Z]} rotation-z={phase}>
        {[0, 1, 2].map((k) => (
          <group key={k} rotation-z={(k * 2 * Math.PI) / 3}>
            <T color="#f4f5f6" rough={0.45} heat={0.22} geometry={geo} />
          </group>
        ))}
      </group>
      {children}
    </group>
  )
}

/** Flat gravel strip between two ground points. */
function Road({ a, b, width = 0.32 }) {
  const dx = b[0] - a[0]
  const dz = b[1] - a[1]
  return (
    <T
      color="#cbbfa5"
      rough={1}
      heat={0.15}
      position={[(a[0] + b[0]) / 2, 0.006, (a[1] + b[1]) / 2]}
      rotation-y={Math.atan2(dx, dz)}
    >
      <boxGeometry args={[width, 0.012, Math.hypot(dx, dz)]} />
    </T>
  )
}

/** Pickup parked after hours: the engine bay is still warm in thermal. */
function Pickup({ position, rotation = 0 }) {
  return (
    <group position={position} rotation-y={rotation}>
      <T color="#3b4a3f" rough={0.5} metal={0.3} heat={0.45} position={[0, 0.2, -0.08]}>
        <boxGeometry args={[0.36, 0.18, 0.62]} />
      </T>
      <T color="#3b4a3f" rough={0.5} metal={0.3} heat={0.82} position={[0, 0.19, 0.3]}>
        <boxGeometry args={[0.36, 0.16, 0.18]} />
      </T>
      <T color="#2b3540" rough={0.3} metal={0.5} heat={0.5} position={[0, 0.36, 0.07]}>
        <boxGeometry args={[0.34, 0.16, 0.24]} />
      </T>
      {[
        [-0.18, 0.22],
        [0.18, 0.22],
        [-0.18, -0.25],
        [0.18, -0.25],
      ].map(([x, z]) => (
        <T key={`${x}${z}`} color="#1c1f24" rough={0.9} heat={0.4} position={[x, 0.08, z]} rotation-z={Math.PI / 2}>
          <cylinderGeometry args={[0.08, 0.08, 0.06, 16]} />
        </T>
      ))}
    </group>
  )
}

const WTG = [
  [-3.2, -0.6],
  [0.2, -3.0],
  [3.3, 0.2],
]

// Someone circling the base of WTG-03 next to their parked pickup.
const walkFarm = makeWalk(
  [
    [2.55, 0.95],
    [4.05, 0.95],
    [4.05, -0.55],
    [2.55, -0.55],
  ],
  0.32,
)

function WindFarm() {
  const geo = useMemo(bladeGeometry, [])
  useEffect(() => () => geo.dispose(), [geo])

  // Patrol loop above the blade tips, sensor sweeping the ground inside the farm.
  const path = useMemo(
    () => (t) => {
      const a = t * 0.16
      const x = Math.cos(a) * 4.6
      const z = -1.1 + Math.sin(a) * 3.4
      return { pos: [x, 5.9, z], look: [x * 0.55, 0.2, -1.1 + (z + 1.1) * 0.55] }
    },
    [],
  )

  return (
    <>
      <Ground color="#d4d6c2" heat={0.1} radius={8.5} />
      <Road a={WTG[0]} b={WTG[1]} />
      <Road a={WTG[1]} b={WTG[2]} />
      <Road a={WTG[2]} b={[4.6, 3.6]} />

      <Turbine position={[WTG[0][0], 0, WTG[0][1]]} geo={geo} speed={0.75} phase={0.4} />
      <Turbine position={[WTG[1][0], 0, WTG[1][1]]} geo={geo} speed={0} phase={0.2} nacelleHeat={0.96}>
        <Pin id="f1" position={[0, HUB_Y + 0.9, -0.1]} />
      </Turbine>
      <Turbine position={[WTG[2][0], 0, WTG[2][1]]} geo={geo} speed={0.65} phase={1.3} />

      {/* Pad-mount transformer at WTG-01, one hot joint */}
      <group position={[WTG[0][0] + 0.75, 0, WTG[0][1] + 0.45]}>
        <T color="#7d8a80" metal={0.3} rough={0.6} heat={0.4} position={[0, 0.18, 0]}>
          <boxGeometry args={[0.42, 0.36, 0.32]} />
        </T>
        <T color="#8c8f93" metal={0.7} rough={0.3} heat={1} position={[0.1, 0.4, 0]}>
          <sphereGeometry args={[0.04, 12, 10]} />
        </T>
        <Pin id="f3" position={[0.1, 0.75, 0]} />
      </group>

      <Pickup position={[4.35, 0, 1.7]} rotation={-0.5} />
      <Intruder walk={walkFarm} pin="f2" scale={0.55} />

      <Flier path={path} scale={0.2} spread={0.14} />
    </>
  )
}

/* ═════════════════════════ Thermal: building + substation ═════════════════════════ */

function Thermal() {
  const path = useMemo(
    () => (t) => {
      const a = t * 0.2
      return {
        pos: [0.3 + Math.cos(a) * 4.2, 3.2 + Math.sin(t * 0.5) * 0.3, 0.2 + Math.sin(a) * 4.2],
        look: [0.3 + Math.cos(a) * 0.9, 0.9, 0.2 + Math.sin(a) * 0.9],
      }
    },
    [],
  )
  const bushX = [-0.25, 0, 0.25]

  return (
    <>
      <Ground color="#ddd6c6" heat={0.1} />

      {/* Building */}
      <group position={[-1.3, 0, -0.2]}>
        <T color="#e9e3d7" rough={0.9} heat={0.3} position={[0, 0.9, 0]}>
          <boxGeometry args={[3.2, 1.8, 2.2]} />
        </T>
        <T color="#c8c1b3" rough={0.95} heat={0.27} position={[0, 1.84, 0]}>
          <boxGeometry args={[3.3, 0.08, 2.3]} />
        </T>
        {[0.5, 1.3].flatMap((y, row) =>
          [-1.2, -0.6, 0, 0.6, 1.2].map((x, col) => (
            <T
              key={`${row}-${col}`}
              color="#5b7da3"
              rough={0.15}
              metal={0.4}
              heat={row === 1 && col === 3 ? 0.86 : 0.4}
              position={[x, y, 1.105]}
            >
              <boxGeometry args={[0.38, 0.42, 0.02]} />
            </T>
          )),
        )}
        <Pin id="t4" position={[0.6, 1.3, 1.25]} />
        {/* Rooftop HVAC */}
        {[
          [-0.6, 0.55],
          [0.6, 0.97],
        ].map(([x, heat]) => (
          <group key={x} position={[x, 2.08, -0.35]}>
            <T color="#b9bec4" metal={0.4} rough={0.5} heat={heat}>
              <boxGeometry args={[0.6, 0.4, 0.5]} />
            </T>
            <T color="#3c4148" rough={0.6} heat={heat * 0.9} position={[0, 0.22, 0]}>
              <cylinderGeometry args={[0.17, 0.17, 0.04, 24]} />
            </T>
          </group>
        ))}
        <Pin id="t3" position={[0.6, 2.6, -0.35]} />
        {/* Moisture under the roof membrane: only visible in thermal */}
        <T only="analysis" heat={0.6} position={[0.9, 1.886, 0.55]}>
          <boxGeometry args={[0.8, 0.01, 0.5]} />
        </T>
        <T only="analysis" heat={0.56} position={[0.55, 1.887, 0.72]}>
          <boxGeometry args={[0.5, 0.01, 0.38]} />
        </T>
        <Pin id="t2" position={[0.8, 2.1, 0.6]} />
      </group>

      {/* Substation */}
      <group position={[2.1, 0, 0.7]}>
        <T color="#bdb6a8" rough={1} heat={0.25} position={[0, 0.06, 0]}>
          <boxGeometry args={[1.5, 0.12, 1.2]} />
        </T>
        <T color="#7d8a80" metal={0.3} rough={0.6} heat={0.45} position={[0, 0.52, 0]}>
          <boxGeometry args={[0.9, 0.8, 0.6]} />
        </T>
        {[-0.18, -0.06, 0.06, 0.18].flatMap((z) =>
          [-0.5, 0.5].map((x) => (
            <T key={`${x}${z}`} color="#6e7b71" metal={0.3} rough={0.6} heat={0.42} position={[x, 0.5, z]}>
              <boxGeometry args={[0.12, 0.6, 0.03]} />
            </T>
          )),
        )}
        {bushX.map((x, i) => (
          <group key={x} position={[x, 1.1, 0]}>
            <T color="#a3593a" rough={0.4} heat={0.5}>
              <cylinderGeometry args={[0.045, 0.06, 0.36, 16]} />
            </T>
            <T color="#8c8f93" metal={0.7} rough={0.3} heat={i === 1 ? 1 : 0.52} position={[0, 0.2, 0]}>
              <sphereGeometry args={[0.05, 16, 12]} />
            </T>
          </group>
        ))}
        <Pin id="t1" position={[0, 1.55, 0]} />
        {/* Gantry and conductors */}
        {[-0.65, 0.65].map((x) => (
          <T key={x} color="#8a929c" metal={0.6} rough={0.4} heat={0.3} position={[x, 1, -0.55]}>
            <boxGeometry args={[0.08, 2, 0.08]} />
          </T>
        ))}
        <T color="#8a929c" metal={0.6} rough={0.4} heat={0.3} position={[0, 1.96, -0.55]}>
          <boxGeometry args={[1.45, 0.08, 0.08]} />
        </T>
        {bushX.map((x, i) => (
          <Span key={x} a={[x, 1.92, -0.55]} b={[x, 1.3, 0]} color="#5b5f66" metal={0.6} heat={i === 1 ? 0.7 : 0.45} />
        ))}
      </group>

      <Flier path={path} />
    </>
  )
}

/* ═════════════════════════ Construction site ═════════════════════════ */

const FLOOR_H = 0.62
const COL_X = [-1.5, -0.5, 0.5, 1.5]
const COL_Z = [-1, 0, 1]
const DONE = '#1f3f6e'

function Crane() {
  const jib = useRef()
  useSway(jib, (g, t) => (g.rotation.y = 0.35 + Math.sin(t * 0.18) * 0.5))
  return (
    <group position={[2.6, 0, -1.7]}>
      <T color="#e0a526" metal={0.3} rough={0.5} position={[0, 2.15, 0]}>
        <boxGeometry args={[0.16, 4.3, 0.16]} />
      </T>
      <group ref={jib} position={[0, 4.3, 0]} rotation-y={0.35}>
        <T color="#e0a526" metal={0.3} rough={0.5} position={[-1.3, 0, 0]}>
          <boxGeometry args={[4.4, 0.12, 0.12]} />
        </T>
        <T color="#e0a526" metal={0.3} rough={0.5} position={[0, 0.3, 0]}>
          <boxGeometry args={[0.1, 0.5, 0.1]} />
        </T>
        <T color="#8b8f94" rough={0.8} position={[0.7, -0.15, 0]}>
          <boxGeometry args={[0.4, 0.3, 0.3]} />
        </T>
        <T color="#f3f1ec" rough={0.5} position={[-0.05, -0.2, 0.16]}>
          <boxGeometry args={[0.24, 0.24, 0.2]} />
        </T>
        <T color="#3c4148" position={[-2.6, -0.8, 0]}>
          <boxGeometry args={[0.015, 1.6, 0.015]} />
        </T>
        <T color="#3c4148" position={[-2.6, -1.65, 0]}>
          <boxGeometry args={[0.12, 0.12, 0.12]} />
        </T>
      </group>
    </group>
  )
}

function Construction() {
  const { analysis } = useLab()
  const path = useMemo(
    () => (t) => {
      const a = t * 0.17 + 1
      return {
        pos: [Math.cos(a) * 4.3, 4.3 + Math.sin(t * 0.4) * 0.2, Math.sin(a) * 4.3],
        look: [Math.cos(a) * 0.6, 1.4, Math.sin(a) * 0.6],
      }
    },
    [],
  )
  return (
    <>
      <Ground color="#d8ccb3" radius={8} />
      {/* Completed structure: ground slab + levels 1–3 */}
      {[0, 1, 2, 3].map((i) => (
        <T key={i} color="#c9c4ba" rough={0.95} flag={DONE} position={[0, i * FLOOR_H + 0.06, 0]}>
          <boxGeometry args={[3.4, 0.12, 2.4]} />
        </T>
      ))}
      {[0, 1, 2, 3].flatMap((i) =>
        COL_X.flatMap((x) =>
          COL_Z.map((z) => (
            <T key={`${i}${x}${z}`} color="#bdb8ad" rough={0.95} flag={DONE} position={[x, i * FLOOR_H + 0.12 + 0.25, z]}>
              <boxGeometry args={[0.1, 0.5, 0.1]} />
            </T>
          )),
        ),
      )}
      {/* Level 4: west half poured, east half on formwork */}
      <T color="#c9c4ba" rough={0.95} flag={GOLD} position={[-0.85, 4 * FLOOR_H + 0.06, 0]}>
        <boxGeometry args={[1.7, 0.12, 2.4]} />
      </T>
      <T color="#b8864e" rough={0.9} flag="#e6c98f" position={[0.85, 4 * FLOOR_H + 0.02, 0]}>
        <boxGeometry args={[1.7, 0.04, 2.4]} />
      </T>
      <Pin id="c1" position={[0.85, 4 * FLOOR_H + 0.35, 0.4]} />
      <Pin id="c3" position={[-1.75, 1.3, 1.25]} />
      {/* Level 5 as designed: drawn only in the progress overlay */}
      {analysis && (
        <mesh position={[0, 4 * FLOOR_H + 0.12 + FLOOR_H / 2, 0]}>
          <boxGeometry args={[3.4, FLOOR_H, 2.4]} />
          <meshBasicMaterial color={GOLD} transparent opacity={0.1} depthWrite={false} />
          <Edges color={GOLD} />
        </mesh>
      )}
      {/* Stockpiles and site cabins */}
      <T color="#cbb48a" rough={1} flag="#5b84b1" position={[-3, 0.375, 1.6]}>
        <coneGeometry args={[1, 0.75, 40]} />
      </T>
      <Pin id="c2" position={[-3, 1.05, 1.6]} />
      <T color="#9c9a94" rough={1} position={[-2.0, 0.25, 2.7]}>
        <coneGeometry args={[0.65, 0.5, 32]} />
      </T>
      {[-1.8, -2.4].map((z) => (
        <T key={z} color="#f3f1ec" rough={0.6} position={[-3.2, 0.25, z]}>
          <boxGeometry args={[1.1, 0.5, 0.5]} />
        </T>
      ))}
      <Crane />
      <Flier path={path} />
    </>
  )
}

/* ═════════════════════════ Industrial plant ═════════════════════════ */

/** Storage tank whose product level shows as a warm lower band in thermal. */
function Tank({ position, r, h, level, pin }) {
  const low = h * level
  const high = h - low
  return (
    <group position={position}>
      <T color="#eef0f2" rough={0.5} metal={0.2} heat={0.62} position={[0, low / 2, 0]}>
        <cylinderGeometry args={[r, r, low, 40]} />
      </T>
      <T color="#eef0f2" rough={0.5} metal={0.2} heat={0.33} position={[0, low + high / 2, 0]}>
        <cylinderGeometry args={[r, r, high, 40]} />
      </T>
      <T color="#e2e5e8" rough={0.5} metal={0.2} heat={0.3} position={[0, h + 0.12, 0]}>
        <coneGeometry args={[r * 1.02, 0.24, 40]} />
      </T>
      {pin && <Pin id={pin} position={[0, low, r + 0.05]} />}
    </group>
  )
}

function Industrial() {
  const STACK = [2.1, 0, 0.5]
  const path = useMemo(
    () => (t) => {
      const a = t * 0.35
      const y = 1.2 + (1 - Math.cos(t * 0.12)) * 1.9
      return {
        pos: [STACK[0] + Math.cos(a) * 1.5, y, STACK[2] + Math.sin(a) * 1.5],
        look: [STACK[0], y - 0.15, STACK[2]],
      }
    },
    [], // eslint-disable-line react-hooks/exhaustive-deps
  )
  return (
    <>
      <Ground color="#d6d1c5" heat={0.1} />
      <Tank position={[-1.7, 0, -0.4]} r={0.95} h={1.9} level={0.58} pin="i3" />
      <Tank position={[0.4, 0, -1.7]} r={0.75} h={1.5} level={0.3} />

      {/* Stack with aviation bands */}
      <group position={STACK}>
        <T color="#d9d4ca" rough={0.9} heat={0.36} position={[0, 2.6, 0]}>
          <cylinderGeometry args={[0.2, 0.32, 5.2, 40]} />
        </T>
        {[4.35, 4.85].map((y) => (
          <T key={y} color="#b5392f" rough={0.8} heat={0.46} position={[0, y, 0]}>
            <cylinderGeometry args={[0.218, 0.226, 0.26, 40]} />
          </T>
        ))}
        <T only="analysis" heat={0.97} position={[0, 2.6, 0]}>
          <cylinderGeometry args={[0.264, 0.272, 0.45, 40]} />
        </T>
        <Pin id="i1" position={[0, 2.6, 0.45]} />
      </group>

      {/* Pipe rack between the tanks and the stack */}
      {[-1.2, 0, 1.2].map((x) => (
        <T key={x} color="#8a929c" metal={0.6} rough={0.4} heat={0.3} position={[x, 0.5, 0.95]}>
          <boxGeometry args={[0.08, 1, 0.5]} />
        </T>
      ))}
      <Span a={[-1.9, 1.06, 0.85]} b={[1.9, 1.06, 0.85]} r={0.07} color="#9aa3ad" metal={0.5} rough={0.4} heat={0.55} />
      <Span a={[-1.9, 1.06, 1.08]} b={[1.9, 1.06, 1.08]} r={0.06} color="#7f8893" metal={0.5} rough={0.4} heat={0.34} />
      <T only="analysis" heat={0.92} position={[0.45, 1.06, 0.85]} rotation-z={Math.PI / 2}>
        <cylinderGeometry args={[0.075, 0.075, 0.6, 16]} />
      </T>
      <Pin id="i2" position={[0.45, 1.35, 0.85]} />

      <Flier path={path} />
    </>
  )
}

export const SCENES = {
  solar: { Model: Solar, cam: [8.4, 7.2, 10.2], target: [0, 0.6, 0] },
  security: { Model: Security, cam: [3, 14.4, 12.6], target: [-0.2, 0, -1.1] },
  wind: { Model: Wind, cam: [9.2, 5.2, 13.4], target: [0, 3.6, 0] },
  windfarm: { Model: WindFarm, cam: [8.6, 10.4, 15.6], target: [0, 2.0, -1.0] },
  thermal: { Model: Thermal, cam: [6.8, 4.8, 8], target: [0.3, 0.9, 0.2] },
  construction: { Model: Construction, cam: [9.2, 7, 10.8], target: [0.2, 1.8, 0] },
  industrial: { Model: Industrial, cam: [10.2, 6.4, 11.6], target: [0.5, 3.0, 0] },
}
