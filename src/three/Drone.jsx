import { useEffect, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { createDrone } from './createDrone.js'

export { NAVY, GOLD } from './createDrone.js'

/**
 * React wrapper around the plain three.js drone.
 * `explode` and `propScale` are refs so they can change every frame without re-rendering.
 */
export default function Drone({ explode, propScale, look }) {
  const drone = useMemo(() => createDrone(), [])
  useEffect(() => () => drone.dispose(), [drone])

  useFrame(({ clock }, dt) => {
    drone.update(Math.min(dt, 0.05), clock.elapsedTime, {
      explode: explode?.current ?? 0,
      propScale: propScale?.current ?? 1,
      lookX: look?.x ?? 0,
      lookY: look?.y ?? 0,
    })
  })

  return <primitive object={drone.group} />
}
