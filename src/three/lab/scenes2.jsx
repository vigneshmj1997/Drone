/*
 * Inspection Lab scenes for the remaining capabilities: cinematography, survey & mapping,
 * precision agriculture and transmission-line (infrastructure) inspection.
 * Pin ids match the findings in src/content.js.
 */
import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Line } from '@react-three/drei'
import * as THREE from 'three'
import { Flier, Ground, Pin, T, useLab } from './common.jsx'
import { GOLD } from '../Drone.jsx'
import { reducedMotion } from '../store.js'

const V = (x, y, z) => new THREE.Vector3(x, y, z)
const gauss = (dx, dz, s) => Math.exp(-(dx * dx + dz * dz) / s)

function ramp(stops, t) {
  const v = THREE.MathUtils.clamp(t, 0, 1)
  for (let i = 1; i < stops.length; i++) {
    if (v <= stops[i][0]) {
      const [a, ca] = stops[i - 1]
      const [b, cb] = stops[i]
      return new THREE.Color(ca).lerp(new THREE.Color(cb), (v - a) / (b - a))
    }
  }
  return new THREE.Color(stops.at(-1)[1])
}

function Tree({ position, s = 1, flag }) {
  return (
    <group position={position} scale={s}>
      <T color="#6b5134" rough={1} heat={0.3} position={[0, 0.2, 0]}>
        <cylinderGeometry args={[0.04, 0.06, 0.4, 8]} />
      </T>
      <T color="#4f7a3a" rough={1} heat={0.32} flag={flag} position={[0, 0.65, 0]}>
        <coneGeometry args={[0.3, 0.8, 10]} />
      </T>
    </group>
  )
}

/* ═════════════════════════ Aerial cinematography: tracking a car on a winding road ═════════════════════════ */

const ROAD = new THREE.CatmullRomCurve3(
  [V(-4.5, 0, 1.4), V(-2, 0, 3), V(1, 0, 2.3), V(3.9, 0, 2.8), V(4.7, 0, 0), V(2.6, 0, -1.4), V(0, 0, -0.5), V(-2.5, 0, -2.6), V(-4.8, 0, -1.3)],
  true,
  'catmullrom',
  0.5,
)
const CAR_SPEED = 0.042 // loops per second

/** Flat strip following a curve (the road surface). */
function ribbon(curve, width, y, n = 260) {
  const pos = []
  const idx = []
  for (let i = 0; i <= n; i++) {
    const u = (i / n) % 1
    const p = curve.getPointAt(u)
    const t = curve.getTangentAt(u)
    const nx = -t.z * (width / 2)
    const nz = t.x * (width / 2)
    pos.push(p.x + nx, y, p.z + nz, p.x - nx, y, p.z - nz)
    if (i < n) {
      const a = i * 2
      idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3)
    }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}

/** Where the drone flies for a car at loop position u: behind, beside and above it. */
function chase(u) {
  const p = ROAD.getPointAt(u)
  const t = ROAD.getTangentAt(u)
  return [p.x - t.x * 1.5 - t.z * 0.5, 1.3, p.z - t.z * 1.5 + t.x * 0.5]
}

function Car() {
  const ref = useRef()
  useFrame(({ clock }) => {
    const u = ((reducedMotion ? 3 : clock.elapsedTime) * CAR_SPEED) % 1
    const p = ROAD.getPointAt(u)
    const t = ROAD.getTangentAt(u)
    ref.current.position.set(p.x, 0, p.z)
    ref.current.rotation.y = Math.atan2(t.x, t.z)
  })
  return (
    <group ref={ref}>
      <T color="#b5392f" rough={0.35} metal={0.4} position={[0, 0.13, 0]}>
        <boxGeometry args={[0.3, 0.13, 0.62]} />
      </T>
      <T color="#2b3540" rough={0.2} metal={0.5} position={[0, 0.25, -0.04]}>
        <boxGeometry args={[0.26, 0.12, 0.3]} />
      </T>
      {[
        [-0.15, 0.2],
        [0.15, 0.2],
        [-0.15, -0.2],
        [0.15, -0.2],
      ].map(([x, z]) => (
        <T key={`${x}${z}`} color="#1c1f24" rough={0.9} position={[x, 0.07, z]} rotation-z={Math.PI / 2}>
          <cylinderGeometry args={[0.065, 0.065, 0.05, 14]} />
        </T>
      ))}
    </group>
  )
}

const SHOTS = [
  ['a1', 0.06],
  ['a2', 0.4],
  ['a3', 0.74],
]

function Cinema() {
  const { analysis } = useLab()
  const road = useMemo(() => ribbon(ROAD, 0.5, 0.012), [])
  const lines = useMemo(() => ribbon(ROAD, 0.03, 0.016), [])
  useEffect(
    () => () => {
      road.dispose()
      lines.dispose()
    },
    [road, lines],
  )
  const flightPath = useMemo(() => Array.from({ length: 161 }, (_, i) => chase((i / 160) % 1)), [])
  const path = useMemo(
    () => (t) => {
      const u = (t * CAR_SPEED) % 1
      const p = ROAD.getPointAt(u)
      return { pos: chase(u), look: [p.x, 0.15, p.z] }
    },
    [],
  )
  const hills = [
    [[-3.6, 0, -4.4], [2.8, 1.3, 1.8]],
    [[3.6, 0, -4.0], [2.4, 1.0, 1.6]],
    [[-0.6, 0, 5.0], [2.6, 0.7, 1.4]],
  ]
  const trees = [
    [-3.2, 0.3], [-1.2, 1.4], [0.4, 3.6], [2.4, 0.9], [3.2, -2.6], [-0.8, -1.8], [-3.6, -0.2], [1.2, -2.8], [-2.2, 4.0], [4.6, 1.6],
  ]

  return (
    <>
      <Ground color="#c9cfa9" radius={8} />
      {hills.map(([p, s], i) => (
        <T key={i} color="#a7b48a" rough={1} position={p} scale={s}>
          <sphereGeometry args={[1, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
        </T>
      ))}
      <T color="#55595f" rough={0.9} geometry={road} />
      <T color="#f3f1ec" rough={0.9} geometry={lines} />
      {trees.map(([x, z], i) => (
        <Tree key={i} position={[x, 0, z]} s={0.8 + (i % 3) * 0.2} />
      ))}
      <Car />
      {analysis && (
        <>
          <Line points={flightPath} color={GOLD} lineWidth={2.5} dashed dashSize={0.25} gapSize={0.12} />
          {SHOTS.map(([id, u]) => {
            const p = chase(u)
            return (
              <group key={id} position={p}>
                <mesh>
                  <octahedronGeometry args={[0.12]} />
                  <meshBasicMaterial color={GOLD} />
                </mesh>
                <Pin id={id} position={[0, 0.45, 0]} />
              </group>
            )
          })}
        </>
      )}
      <Flier path={path} scale={0.15} spread={0.22} />
    </>
  )
}

/* ═════════════════════════ Survey & mapping: terrain, elevation map and capture grid ═════════════════════════ */

const SX = 10
const SZ = 8
const smooth = (a, b, x) => {
  const t = THREE.MathUtils.clamp((x - a) / (b - a), 0, 1)
  return t * t * (3 - 2 * t)
}
function terrainHeight(x, z) {
  const edge = (1 - smooth(3.6, 5, Math.abs(x))) * (1 - smooth(2.6, 4, Math.abs(z)))
  const relief =
    1.4 * gauss(x - 1.6, z + 0.9, 5) + 0.9 * gauss(x + 2.6, z - 1.4, 3.5) + 0.5 * gauss(x - 3.2, z - 2.4, 2) - 0.7 * gauss(x + 0.8, z + 1.9, 1.2)
  return 0.04 + edge * relief
}

const ELEVATION = [
  [0, '#2c7fb8'],
  [0.25, '#7fcdbb'],
  [0.5, '#edf8b1'],
  [0.75, '#e0b060'],
  [1, '#a0522d'],
]

function Terrain() {
  const { analysis } = useLab()
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(SX, SZ, 120, 96).rotateX(-Math.PI / 2)
    const p = g.attributes.position
    let lo = Infinity
    let hi = -Infinity
    for (let i = 0; i < p.count; i++) {
      const h = terrainHeight(p.getX(i), p.getZ(i))
      p.setY(i, h)
      lo = Math.min(lo, h)
      hi = Math.max(hi, h)
    }
    const colors = new Float32Array(p.count * 3)
    for (let i = 0; i < p.count; i++) {
      const h = p.getY(i)
      const c = ramp(ELEVATION, (h - lo) / (hi - lo))
      // Contour every 0.1 units (shown as 0.5 m on the map legend).
      if ((((h * 10) % 1) + 1) % 1 < 0.14) c.multiplyScalar(0.55)
      c.toArray(colors, i * 3)
    }
    g.setAttribute('color', new THREE.BufferAttribute(colors, 3))
    g.computeVertexNormals()
    return g
  }, [])
  useEffect(() => () => geo.dispose(), [geo])
  return (
    <mesh geometry={geo} receiveShadow castShadow>
      {analysis ? (
        <meshStandardMaterial key="map" vertexColors roughness={1} />
      ) : (
        <meshStandardMaterial key="plain" color="#cdbf9c" roughness={1} />
      )}
    </mesh>
  )
}

function Gcp({ x, z }) {
  const y = terrainHeight(x, z) + 0.01
  return (
    <group position={[x, y, z]}>
      <T color="#f3f1ec" rough={0.8} flag={GOLD}>
        <boxGeometry args={[0.24, 0.01, 0.24]} />
      </T>
      <T color="#1c1f24" rough={0.8} flag={GOLD} position={[-0.06, 0.004, -0.06]}>
        <boxGeometry args={[0.12, 0.01, 0.12]} />
      </T>
      <T color="#1c1f24" rough={0.8} flag={GOLD} position={[0.06, 0.004, 0.06]}>
        <boxGeometry args={[0.12, 0.01, 0.12]} />
      </T>
    </group>
  )
}

function Survey() {
  const { analysis } = useLab()
  const capture = useMemo(() => {
    const pts = []
    for (let x = -4; x <= 4.01; x += 0.8) for (let z = -3; z <= 3.01; z += 0.75) pts.push(x, 3.2, z)
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3))
    return g
  }, [])
  useEffect(() => () => capture.dispose(), [capture])
  const path = useMemo(
    () => (t) => {
      const x = 4 * Math.sin(t * 0.45)
      const z = 2.8 * Math.sin(t * 0.06)
      return { pos: [x, 3.2, z], look: [x, 0, z + 0.01] }
    },
    [],
  )
  const top = (x, z, up) => [x, terrainHeight(x, z) + up, z]
  return (
    <>
      <Terrain />
      <Gcp x={-3.6} z={-2.6} />
      <Gcp x={3.4} z={2.7} />
      <Gcp x={-3.4} z={2.8} />
      <T color="#eceae4" rough={0.7} position={[3.6, 0.22, -2.9]}>
        <boxGeometry args={[0.8, 0.4, 0.45]} />
      </T>
      {analysis && (
        <points geometry={capture}>
          <pointsMaterial color={GOLD} size={0.1} sizeAttenuation />
        </points>
      )}
      <Pin id="m1" position={top(1.6, -0.9, 0.5)} />
      <Pin id="m2" position={top(-0.8, -1.9, 0.35)} />
      <Pin id="m3" position={top(-2.6, 1.4, 0.4)} />
      <Flier path={path} scale={0.16} spread={0.36} />
    </>
  )
}

/* ═════════════════════════ Precision agriculture: crop rows and NDVI ═════════════════════════ */

const NDVI = [
  [0, '#d73027'],
  [0.3, '#fc8d59'],
  [0.5, '#fee08b'],
  [0.72, '#91cf60'],
  [1, '#1a9850'],
]

function cropHealth(x, z, i) {
  const noise = ((i * 7919) % 97) / 97 - 0.5
  return THREE.MathUtils.clamp(0.9 + noise * 0.12 - 0.75 * gauss(x - 2.3, z + 1.3, 1.5) - 0.6 * gauss(x + 2.7, z - 1.2, 0.5), 0, 1)
}

function Crops() {
  const { analysis } = useLab()
  const mesh = useRef()
  const plants = useMemo(() => {
    const list = []
    for (let z = -2.7; z <= 2.71; z += 0.3) for (let x = -4.2; x <= 4.21; x += 0.3) list.push([x, z])
    return list.map(([x, z], i) => ({ x, z, h: cropHealth(x, z, i) }))
  }, [])
  const geo = useMemo(() => new THREE.SphereGeometry(0.12, 8, 6), [])
  useEffect(() => () => geo.dispose(), [geo])

  useEffect(() => {
    const m = mesh.current
    const o = new THREE.Object3D()
    const healthy = new THREE.Color('#4f8a34')
    const yellowed = new THREE.Color('#a99c48')
    plants.forEach((p, i) => {
      const s = 0.55 + p.h * 0.6
      o.position.set(p.x, 0.04 + 0.1 * s, p.z)
      o.scale.set(s, s * 1.3, s)
      o.updateMatrix()
      m.setMatrixAt(i, o.matrix)
      // Camera view: stress is barely visible. NDVI view: it's obvious.
      const c = analysis ? ramp(NDVI, p.h) : yellowed.clone().lerp(healthy, 0.45 + 0.55 * p.h)
      m.setColorAt(i, c)
    })
    m.instanceMatrix.needsUpdate = true
    m.instanceColor.needsUpdate = true
  }, [plants, analysis])

  return (
    <instancedMesh ref={mesh} args={[geo, undefined, plants.length]} castShadow receiveShadow>
      <meshStandardMaterial roughness={0.9} />
    </instancedMesh>
  )
}

function Agriculture() {
  const path = useMemo(
    () => (t) => {
      const x = 4 * Math.sin(t * 0.5)
      const z = 2.5 * Math.sin(t * 0.05)
      return { pos: [x, 1.7, z], look: [x, 0, z + 0.01] }
    },
    [],
  )
  return (
    <>
      <Ground color="#cfd3b6" radius={8} />
      <T color="#8b6b4a" rough={1} position={[0, 0.02, 0]}>
        <boxGeometry args={[8.9, 0.04, 6]} />
      </T>
      <Crops />
      <group position={[-5.1, 0, -3.2]}>
        <T color="#eceae4" rough={0.7} position={[0, 0.35, 0]}>
          <boxGeometry args={[1, 0.7, 0.7]} />
        </T>
        <T color="#b5392f" rough={0.7} position={[0, 0.78, 0]} rotation-y={Math.PI / 4}>
          <coneGeometry args={[0.78, 0.3, 4]} />
        </T>
      </group>
      <Pin id="g1" position={[2.3, 0.6, -1.3]} />
      <Pin id="g2" position={[-2.7, 0.6, 1.2]} />
      <Pin id="g3" position={[-0.6, 0.6, -1.6]} />
      <Flier path={path} scale={0.17} spread={0.45} />
    </>
  )
}

/* ═════════════════════════ Infrastructure: transmission line ═════════════════════════ */

const TOWER_X = [-3.4, 3.4]
const PHASES = [
  [-1.1, 4.3],
  [1.1, 4.3],
  [-0.85, 3.7],
  [0.85, 3.7],
]
const ATTACH = 0.32 // insulator length below the cross-arm

function LatticeTower({ x, children }) {
  return (
    <group position={[x, 0, 0]}>
      <T color="#7d858f" metal={0.6} rough={0.4} wire position={[0, 2.3, 0]} rotation-y={Math.PI / 4}>
        <cylinderGeometry args={[0.14, 0.6, 4.6, 4, 9, true]} />
      </T>
      {[
        [4.3, 2.4],
        [3.7, 1.9],
      ].map(([y, w]) => (
        <T key={y} color="#7d858f" metal={0.6} rough={0.4} position={[0, y, 0]}>
          <boxGeometry args={[w, 0.07, 0.07]} />
        </T>
      ))}
      {children}
    </group>
  )
}

function Insulator({ position, flag, cracked }) {
  return (
    <group position={position}>
      <T color="#5e7f9a" rough={0.2} metal={0.2} flag={flag} position={[0, -ATTACH / 2, 0]}>
        <cylinderGeometry args={[0.035, 0.035, ATTACH, 10]} />
      </T>
      {cracked && (
        <T color="#2c2c2e" rough={1} flag={flag} position={[0.03, -ATTACH / 2, 0]}>
          <boxGeometry args={[0.012, 0.1, 0.03]} />
        </T>
      )}
    </group>
  )
}

/** Sagging conductor between two attachment points. */
function Conductor({ a, b, sag = 0.65 }) {
  const geo = useMemo(() => {
    const pts = Array.from({ length: 25 }, (_, i) => {
      const u = i / 24
      return V(THREE.MathUtils.lerp(a[0], b[0], u), THREE.MathUtils.lerp(a[1], b[1], u) - sag * 4 * u * (1 - u), a[2])
    })
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, 0.014, 6, false)
  }, [a, b, sag])
  useEffect(() => () => geo.dispose(), [geo])
  return <T color="#3c4148" metal={0.7} rough={0.4} geometry={geo} />
}

function PowerLine() {
  const path = useMemo(
    () => (t) => {
      const x = 3.9 * Math.sin(t * 0.22)
      return { pos: [x, 4.9, 1.9], look: [x * 0.9, 3.9, 0] }
    },
    [],
  )
  const spans = [
    [-7.5, TOWER_X[0]],
    [TOWER_X[0], TOWER_X[1]],
    [TOWER_X[1], 7.5],
  ]
  const trees = [
    [-5.4, -2.4], [-2.2, -2.8], [1.6, -2.5], [4.6, -2.2], [-4.6, 2.6], [-1.2, 3.0], [2.6, 2.8], [5.6, 2.2],
  ]
  return (
    <>
      <Ground color="#cfd3b6" radius={8} />
      <LatticeTower x={TOWER_X[0]}>
        {PHASES.map(([px, y]) => (
          <Insulator key={`${px}${y}`} position={[px, y, 0]} />
        ))}
        {/* Bird nest on the cross-arm */}
        <T color="#6b4f2e" rough={1} flag="#f39a2b" position={[-0.6, 4.39, 0]} scale={[1, 0.45, 1]}>
          <sphereGeometry args={[0.13, 12, 8]} />
        </T>
        <Pin id="l2" position={[-0.6, 4.8, 0]} />
      </LatticeTower>
      <LatticeTower x={TOWER_X[1]}>
        {PHASES.map(([px, y], i) => (
          <Insulator key={`${px}${y}`} position={[px, y, 0]} cracked={i === 1} flag={i === 1 ? '#d9434a' : undefined} />
        ))}
        <Pin id="l1" position={[1.1, 4.75, 0]} />
      </LatticeTower>
      {spans.flatMap(([x0, x1]) =>
        PHASES.map(([px, y]) => <Conductor key={`${x0}${px}${y}`} a={[x0 + px, y - ATTACH, 0]} b={[x1 + px, y - ATTACH, 0]} />),
      )}
      {trees.map(([x, z], i) => (
        <Tree key={i} position={[x, 0, z]} s={1 + (i % 3) * 0.25} />
      ))}
      {/* Tree growing into the clearance zone under the span */}
      <Tree position={[0.6, 0, 0.5]} s={2.9} flag="#f39a2b" />
      <Pin id="l3" position={[0.6, 2.9, 0.5]} />
      <Flier path={path} scale={0.16} spread={0.2} />
    </>
  )
}

export const MORE_SCENES = {
  cinema: { Model: Cinema, cam: [8, 7.4, 10], target: [0, 0.3, 0] },
  survey: { Model: Survey, cam: [7.2, 7.8, 9.4], target: [0, 0.2, 0] },
  agriculture: { Model: Agriculture, cam: [7, 7, 9], target: [0, 0, 0] },
  powerline: { Model: PowerLine, cam: [7.6, 7.2, 15.2], target: [0, 3.0, 0] },
}
