/**
 * NEKHBET flagship airframe, modelled procedurally in plain three.js.
 *
 *   const drone = createDrone()
 *   scene.add(drone.group)
 *   // every frame:
 *   drone.update(dt, elapsed, { explode: 0..1, propScale: 0..1, lookX, lookY })
 *   // when done:
 *   drone.dispose()
 *
 * Axes: +z is the nose, +y is up. Overall span is roughly 3.3 units.
 */
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { asset } from '../asset.js'

export const NAVY = '#0a2448'
export const GOLD = '#cd9b3e'

const ARM_LEN = 1.35 // centre → motor axis
const PROP_R = 0.58 // propeller radius
const ARMS = [
  { angle: Math.PI / 4, front: true, dir: 1 },
  { angle: -Math.PI / 4, front: true, dir: -1 },
  { angle: (3 * Math.PI) / 4, front: false, dir: -1 },
  { angle: (-3 * Math.PI) / 4, front: false, dir: 1 },
]

/* ───────────────────────── textures ───────────────────────── */

function carbonTexture() {
  const c = document.createElement('canvas')
  c.width = c.height = 64
  const g = c.getContext('2d')
  for (let y = 0; y < 8; y++) {
    for (let x = 0; x < 8; x++) {
      const horizontal = (x + y) % 2 === 0
      const grd = horizontal
        ? g.createLinearGradient(0, y * 8, 0, y * 8 + 8)
        : g.createLinearGradient(x * 8, 0, x * 8 + 8, 0)
      grd.addColorStop(0, '#15191f')
      grd.addColorStop(0.5, '#3b424d')
      grd.addColorStop(1, '#15191f')
      g.fillStyle = grd
      g.fillRect(x * 8, y * 8, 8, 8)
    }
  }
  const t = new THREE.CanvasTexture(c)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  return t
}

/**
 * Loads a transparent PNG, recolours every opaque pixel and assigns it as the
 * material's map once ready (logo decals). The material stays hidden until then.
 */
function applyTintedDecal(material, src, color, track) {
  material.visible = false
  const img = new Image()
  img.onload = () => {
    const canvas = document.createElement('canvas')
    canvas.width = img.naturalWidth
    canvas.height = img.naturalHeight
    const g = canvas.getContext('2d')
    g.drawImage(img, 0, 0)
    g.globalCompositeOperation = 'source-in'
    g.fillStyle = color
    g.fillRect(0, 0, canvas.width, canvas.height)
    const tex = track(new THREE.CanvasTexture(canvas))
    tex.colorSpace = THREE.SRGBColorSpace
    tex.anisotropy = 8
    material.map = tex
    material.visible = true
    material.needsUpdate = true
  }
  img.src = src
}

/* ───────────────────────── geometry helpers ───────────────────────── */

/** Smooth symmetric top-view outline. ctrl = [[z, halfWidth], …] tail → nose. */
function outlinePoints(ctrl, samples = 56) {
  const curve = new THREE.CatmullRomCurve3(
    ctrl.map(([z, w]) => new THREE.Vector3(w, 0, z)),
    false,
    'centripetal',
  )
  return curve.getPoints(samples)
}

function shapeFromSide(points) {
  // Shape lives in (x, -z) so that after rotateX(-π/2) it maps back to world (x, z).
  const s = new THREE.Shape()
  points.forEach((p, i) => (i ? s.lineTo(p.x, -p.z) : s.moveTo(p.x, -p.z)))
  for (let i = points.length - 1; i >= 0; i--) s.lineTo(-points[i].x, -points[i].z)
  s.closePath()
  return s
}

/** Extrudes a top-view shape upward and centres it vertically on y = 0. */
function slab(shape, depth, bevel, segments = 6) {
  const g = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: segments,
    curveSegments: 16,
  })
  g.rotateX(-Math.PI / 2)
  g.translate(0, -depth / 2, 0)
  return g
}

/** Curved, twisted propeller blade (gold tips are added as separate caps). */
function bladeGeometry(dir) {
  const s = new THREE.Shape()
  s.moveTo(0.03, -0.022)
  s.splineThru([
    new THREE.Vector2(0.16, -0.04),
    new THREE.Vector2(0.34, -0.036),
    new THREE.Vector2(0.5, -0.02),
    new THREE.Vector2(PROP_R, 0.0),
  ])
  s.splineThru([
    new THREE.Vector2(0.55, 0.022),
    new THREE.Vector2(0.38, 0.042),
    new THREE.Vector2(0.18, 0.048),
    new THREE.Vector2(0.03, 0.026),
  ])
  s.closePath()

  const depth = 0.006
  const g = new THREE.ExtrudeGeometry(s, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.003,
    bevelSize: 0.003,
    bevelSegments: 2,
    curveSegments: 40,
  })
  g.translate(0, 0, -depth / 2)
  g.rotateX(Math.PI / 2) // chord → world z, thickness → world y

  const pos = g.attributes.position
  const v = new THREE.Vector3()
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i)
    const r = Math.max(0, v.x) / PROP_R
    // aerodynamic twist: steep at the root, flatter toward the tip
    const twist = THREE.MathUtils.lerp(0.42, 0.1, r)
    const c = Math.cos(twist)
    const sn = Math.sin(twist)
    const y = v.y * c - v.z * sn
    const z = v.y * sn + v.z * c
    pos.setXYZ(i, v.x, y + r * r * 0.03, z) // slight upward coning
  }
  if (dir < 0) g.scale(1, 1, -1) // counter-rotating prop = mirror image
  g.computeVertexNormals()
  return g
}

/* ───────────────────────── the drone ───────────────────────── */

export function createDrone() {
  const disposables = new Set()
  const track = (x) => (disposables.add(x), x)

  const carbonMap = track(carbonTexture())
  const armCarbonMap = track(carbonMap.clone())
  armCarbonMap.repeat.set(3, 10)
  armCarbonMap.needsUpdate = true

  const M = {
    shell: new THREE.MeshPhysicalMaterial({
      color: NAVY,
      roughness: 0.26,
      metalness: 0.3,
      clearcoat: 1,
      clearcoatRoughness: 0.06,
    }),
    shellDeep: new THREE.MeshPhysicalMaterial({
      color: '#061833',
      roughness: 0.18,
      metalness: 0.35,
      clearcoat: 1,
      clearcoatRoughness: 0.04,
    }),
    matte: new THREE.MeshStandardMaterial({ color: '#0b1f3d', roughness: 0.62, metalness: 0.2 }),
    ivory: new THREE.MeshPhysicalMaterial({ color: '#f3efe6', roughness: 0.24, clearcoat: 0.8, clearcoatRoughness: 0.1 }),
    gold: new THREE.MeshStandardMaterial({ color: GOLD, roughness: 0.2, metalness: 1 }),
    goldBrushed: new THREE.MeshStandardMaterial({ color: '#c49237', roughness: 0.4, metalness: 1 }),
    carbon: new THREE.MeshStandardMaterial({ map: armCarbonMap, color: '#9aa3b5', roughness: 0.38, metalness: 0.45 }),
    metal: new THREE.MeshStandardMaterial({ color: '#1b2230', roughness: 0.28, metalness: 0.9 }),
    steel: new THREE.MeshStandardMaterial({ color: '#b8bec8', roughness: 0.25, metalness: 1 }),
    rubber: new THREE.MeshStandardMaterial({ color: '#0b0d10', roughness: 0.92 }),
    glass: new THREE.MeshPhysicalMaterial({
      color: '#070b16',
      roughness: 0.03,
      metalness: 0.1,
      clearcoat: 1,
      iridescence: 0.75,
      iridescenceIOR: 1.6,
      iridescenceThicknessRange: [180, 720],
    }),
    blade: new THREE.MeshPhysicalMaterial({
      color: '#0b1424',
      roughness: 0.5,
      metalness: 0.05,
      clearcoat: 0.25,
      side: THREE.DoubleSide,
    }),
    blur: new THREE.MeshBasicMaterial({
      color: NAVY,
      transparent: true,
      opacity: 0.05,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
    ledWhite: new THREE.MeshBasicMaterial({ color: '#fff5d6', toneMapped: false }),
    ledRed: new THREE.MeshBasicMaterial({ color: '#ff3b30', toneMapped: false }),
    ledGreen: new THREE.MeshBasicMaterial({ color: '#33d17a', toneMapped: false }),
    emblem: new THREE.MeshStandardMaterial({
      transparent: true,
      metalness: 0.85,
      roughness: 0.25,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    }),
    wordmark: new THREE.MeshStandardMaterial({
      transparent: true,
      roughness: 0.4,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    }),
  }
  Object.values(M).forEach(track)
  applyTintedDecal(M.emblem, asset('/assets/emblem.png'), '#d9a94c', track)
  applyTintedDecal(M.wordmark, asset('/assets/wordmark.png'), '#efe9dc', track)

  const mesh = (geo, mat, pos = [0, 0, 0], rot = [0, 0, 0], scale) => {
    const m = new THREE.Mesh(track(geo), mat)
    m.position.set(...pos)
    m.rotation.set(...rot)
    if (scale) m.scale.set(...scale)
    return m
  }
  const group = (...children) => {
    const g = new THREE.Group()
    children.forEach((c) => g.add(c))
    return g
  }

  const root = new THREE.Group()
  root.name = 'NEKHBET-Drone'
  const parts = [] // { obj, base, offset } for the exploded view
  const addPart = (obj, offset = [0, 0, 0]) => {
    parts.push({ obj, base: obj.position.clone(), offset: new THREE.Vector3(...offset) })
    root.add(obj)
    return obj
  }

  /* ── Fuselage ── */
  const bodyCtrl = [
    [-0.78, 0.2],
    [-0.6, 0.33],
    [-0.2, 0.4],
    [0.2, 0.37],
    [0.55, 0.26],
    [0.76, 0.14],
    [0.83, 0.05],
  ]
  const bodyPts = outlinePoints(bodyCtrl)
  const fuselage = group(mesh(slab(shapeFromSide(bodyPts), 0.14, 0.075), M.shell))

  // Ivory nose cap: the eagle's white head.
  const capPts = bodyPts.filter((p) => p.z >= 0.56).map((p) => new THREE.Vector3(p.x + 0.01, 0, p.z))
  fuselage.add(mesh(slab(shapeFromSide(capPts), 0.15, 0.079), M.ivory))

  // Forward obstacle-sensing "eyes" with gold rims.
  for (const s of [-1, 1]) {
    const eye = group(
      mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.02, 24), M.glass, [0, 0, 0], [Math.PI / 2, 0, 0]),
      mesh(new THREE.TorusGeometry(0.031, 0.006, 8, 28), M.gold, [0, 0, 0.008]),
    )
    eye.position.set(s * 0.075, 0.025, 0.905)
    fuselage.add(eye)
  }

  // Side cooling intakes.
  for (const s of [-1, 1]) {
    for (const z of [-0.34, -0.24, -0.14, -0.04]) {
      fuselage.add(mesh(new THREE.BoxGeometry(0.02, 0.07, 0.05), M.metal, [s * 0.468, 0, z]))
    }
    // gold pinstripe along the flank
    fuselage.add(
      mesh(new THREE.CapsuleGeometry(0.006, 0.7, 4, 8), M.gold, [s * 0.462, -0.065, 0.05], [Math.PI / 2, 0, 0]),
    )
  }
  addPart(fuselage)

  /* ── Canopy with gold emblem decal, GPS dome and strobe ── */
  const canopyPts = outlinePoints(bodyCtrl.map(([z, w]) => [z * 0.82 - 0.08, w * 0.72]))
  const canopy = group(mesh(slab(shapeFromSide(canopyPts), 0.03, 0.045), M.shellDeep))
  const emblem = mesh(new THREE.PlaneGeometry(0.47, 0.47 / 3.44), M.emblem, [0, 0.0625, 0.02], [-Math.PI / 2, 0, Math.PI])
  canopy.add(emblem)
  canopy.add(
    mesh(new THREE.SphereGeometry(0.055, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), M.ivory, [0, 0.06, -0.33]),
    mesh(new THREE.TorusGeometry(0.056, 0.008, 10, 36), M.gold, [0, 0.062, -0.33], [Math.PI / 2, 0, 0]),
  )
  const strobe = mesh(new THREE.SphereGeometry(0.014, 12, 8), M.ledRed, [0, 0.066, -0.47])
  canopy.add(strobe)
  canopy.position.set(0, 0.175, 0)
  addPart(canopy, [0, 0.45, 0])

  /* ── Smart battery with wordmark + charge LEDs ── */
  const battery = group(
    mesh(new RoundedBoxGeometry(0.44, 0.17, 0.34, 4, 0.045), M.matte),
    mesh(new THREE.BoxGeometry(0.3, 0.02, 0.012), M.gold, [0, 0.045, 0.172]),
    mesh(new THREE.PlaneGeometry(0.34, 0.34 / 8.4), M.wordmark, [0, 0.0855, -0.03], [-Math.PI / 2, 0, Math.PI]),
  )
  const chargeDots = []
  for (let i = 0; i < 4; i++) {
    const mat = track(M.ledGreen.clone())
    const d = mesh(new THREE.SphereGeometry(0.009, 10, 8), mat, [-0.06 + i * 0.04, 0.01, -0.171])
    chargeDots.push(d)
    battery.add(d)
  }
  battery.position.set(0, 0.06, -0.62)
  addPart(battery, [0, 0.15, -0.45])

  /* ── Arms, motor pods, propellers ── */
  const props = []
  const blinkers = []
  for (const { angle, front, dir } of ARMS) {
    const dx = Math.sin(angle)
    const dz = Math.cos(angle)
    const lift = front ? 0.03 : -0.02

    // Arm (local +x points outward)
    const arm = new THREE.Group()
    arm.rotation.y = angle - Math.PI / 2
    const len = ARM_LEN - 0.1 - 0.34
    const beam = mesh(
      new THREE.CylinderGeometry(0.036, 0.06, len, 28, 1).rotateZ(-Math.PI / 2),
      M.carbon,
      [0.34 + len / 2, 0, 0],
      [0, 0, 0],
      [1, 0.8, 1],
    )
    arm.add(
      beam,
      // gold feather inlay
      mesh(new THREE.SphereGeometry(1, 28, 10), M.gold, [0.34 + len / 2, 0.043, 0], [0, 0, 0.012], [len / 2 - 0.05, 0.008, 0.016]),
      // folding hinge
      mesh(new THREE.CylinderGeometry(0.058, 0.058, 0.13, 28), M.goldBrushed, [0.33, 0, 0]),
      mesh(new THREE.CylinderGeometry(0.064, 0.064, 0.02, 28), M.shell, [0.33, 0.07, 0]),
      mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.025, 10), M.steel, [0.33, 0.085, 0]),
    )
    arm.position.y = lift
    addPart(arm, [dx * 0.2, 0, dz * 0.2])

    // Motor pod (world-aligned so LEDs and legs point the right way)
    const pod = new THREE.Group()
    pod.position.set(dx * ARM_LEN, lift, dz * ARM_LEN)
    const nacelle = new THREE.LatheGeometry(
      [
        [0, -0.13],
        [0.04, -0.125],
        [0.085, -0.085],
        [0.112, -0.02],
        [0.112, 0.02],
        [0.1, 0.035],
        [0, 0.035],
      ].map(([r, y]) => new THREE.Vector2(r, y)),
      40,
    )
    pod.add(mesh(nacelle, M.shell))
    pod.add(mesh(new THREE.CylinderGeometry(0.096, 0.1, 0.1, 40), M.metal, [0, 0.085, 0]))
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2
      pod.add(mesh(new THREE.BoxGeometry(0.012, 0.055, 0.006), M.rubber, [Math.cos(a) * 0.098, 0.085, Math.sin(a) * 0.098], [0, -a + Math.PI / 2, 0]))
    }
    pod.add(mesh(new THREE.TorusGeometry(0.097, 0.009, 10, 40), M.gold, [0, 0.135, 0], [Math.PI / 2, 0, 0]))
    pod.add(mesh(new THREE.CylinderGeometry(0.07, 0.075, 0.016, 32), M.goldBrushed, [0, 0.142, 0]))
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + Math.PI / 4
      pod.add(mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.006, 8), M.steel, [Math.cos(a) * 0.048, 0.152, Math.sin(a) * 0.048]))
    }

    // Navigation LED: white at the front, blinking red at the rear.
    const led = mesh(new THREE.SphereGeometry(0.022, 12, 8), front ? M.ledWhite : M.ledRed, [dx * 0.105, -0.05, dz * 0.105])
    pod.add(led)
    if (!front) blinkers.push(led)

    // Landing leg with rubber foot, splayed slightly outward.
    const leg = new THREE.Group()
    leg.add(
      mesh(new THREE.CylinderGeometry(0.022, 0.013, 0.32, 14), M.carbon, [0, -0.16, 0]),
      mesh(new THREE.SphereGeometry(0.028, 16, 10), M.rubber, [0, -0.325, 0]),
    )
    leg.position.y = -0.1
    leg.rotation.set(-dz * 0.12, 0, dx * 0.12)
    pod.add(leg)

    // Propeller
    const propeller = new THREE.Group()
    propeller.position.y = 0.17
    const spin = new THREE.Group()
    const blade = bladeGeometry(dir)
    for (const r of [0, Math.PI]) {
      const b = group(
        mesh(blade, M.blade),
        // gold tip cap, matching the blade's twist near the tip
        mesh(new THREE.SphereGeometry(1, 16, 8), M.gold, [0.545, 0.028, 0.004 * dir], [0.12 * dir, 0, 0], [0.04, 0.007, 0.024]),
      )
      b.rotation.y = r
      spin.add(b)
    }
    spin.add(mesh(new THREE.SphereGeometry(0.045, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), M.gold, [0, -0.005, 0], [0, 0, 0], [1, 0.8, 1]))
    spin.add(mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.02, 24), M.metal, [0, -0.012, 0]))
    spin.rotation.y = Math.random() * Math.PI
    const blurMat = track(M.blur.clone())
    propeller.add(spin, mesh(new THREE.CircleGeometry(PROP_R, 56), blurMat, [0, 0, 0], [-Math.PI / 2, 0, 0]))
    pod.add(propeller)
    props.push({ spin, blurMat, dir })
    parts.push({ obj: propeller, base: propeller.position.clone(), offset: new THREE.Vector3(0, 0.3, 0) })

    addPart(pod, [dx * 0.38, 0.1, dz * 0.38])
  }

  /* ── 3-axis camera gimbal: the eye at the heart of the emblem ── */
  const gimbal = new THREE.Group()
  gimbal.position.set(0, -0.16, 0.56)
  gimbal.add(
    mesh(new THREE.BoxGeometry(0.16, 0.018, 0.1), M.metal),
    mesh(new THREE.SphereGeometry(0.016, 10, 8), M.rubber, [-0.055, -0.016, 0]),
    mesh(new THREE.SphereGeometry(0.016, 10, 8), M.rubber, [0.055, -0.016, 0]),
  )
  const yaw = new THREE.Group()
  yaw.position.y = -0.035
  yaw.add(
    mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.045, 28), M.shell),
    mesh(new THREE.BoxGeometry(0.15, 0.024, 0.05), M.shell, [0.06, -0.025, 0]),
    mesh(new THREE.BoxGeometry(0.024, 0.13, 0.05), M.shell, [0.125, -0.09, 0]),
  )
  const pitch = new THREE.Group()
  pitch.position.y = -0.15
  pitch.add(
    mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.04, 24), M.shell, [0.1, 0, 0], [0, 0, Math.PI / 2]),
    mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.006, 24), M.gold, [0.122, 0, 0], [0, 0, Math.PI / 2]),
    mesh(new RoundedBoxGeometry(0.165, 0.145, 0.165, 4, 0.034), M.shell),
    mesh(new RoundedBoxGeometry(0.15, 0.13, 0.02, 3, 0.008), M.ivory, [0, 0, 0.083]),
    mesh(new THREE.CylinderGeometry(0.06, 0.064, 0.05, 40), M.metal, [0, 0, 0.11], [Math.PI / 2, 0, 0]),
    mesh(new THREE.TorusGeometry(0.06, 0.009, 12, 44), M.gold, [0, 0, 0.135]),
    mesh(new THREE.SphereGeometry(0.05, 36, 20), M.glass, [0, 0, 0.128], [0, 0, 0], [1, 1, 0.5]),
    mesh(new THREE.SphereGeometry(0.008, 8, 6), M.ledWhite, [0.017, 0.019, 0.15]),
  )
  yaw.add(pitch)
  gimbal.add(yaw)
  addPart(gimbal, [0, -0.35, 0.35])

  /* ── Per-frame update ── */
  function update(dt, t, { explode = 0, propScale = 1, lookX = 0, lookY = 0 } = {}) {
    for (const p of parts) p.obj.position.copy(p.base).addScaledVector(p.offset, explode)

    const speed = THREE.MathUtils.lerp(28, 2.5, explode) * propScale
    for (const p of props) {
      p.spin.rotation.y += p.dir * speed * dt
      p.blurMat.opacity = 0.05 * (1 - explode) * Math.min(1, propScale)
    }

    const blink = Math.sin(t * 5) > 0.3
    blinkers.forEach((l) => (l.visible = blink))
    strobe.visible = t % 1.3 < 0.07 || (t % 1.3 > 0.16 && t % 1.3 < 0.23)

    const level = Math.floor(t * 2.5) % 6
    chargeDots.forEach((d, i) => d.material.color.set(i < level ? '#33d17a' : '#123020'))

    yaw.rotation.y = Math.sin(t * 0.5) * 0.3 + lookX * 0.35
    pitch.rotation.x = 0.1 + Math.sin(t * 0.37) * 0.12 - lookY * 0.25
  }

  function dispose() {
    root.removeFromParent()
    disposables.forEach((d) => d.dispose?.())
  }

  return { group: root, update, dispose }
}
