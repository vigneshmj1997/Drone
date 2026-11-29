import { Suspense } from 'react'
import { Environment, Lightformer } from '@react-three/drei'
import { GOLD } from './createDrone.js'

/** Studio lighting + reflection environment shared by every drone canvas (no network HDRs). */
export default function Studio() {
  return (
    <>
      <ambientLight intensity={0.5} />
      <directionalLight position={[4, 6, 5]} intensity={2.2} />
      <directionalLight position={[-5, 2, -4]} intensity={1.6} color={GOLD} />
      <Suspense fallback={null}>
        <Environment resolution={256} frames={1}>
          <Lightformer form="rect" intensity={3} position={[0, 5, 2]} scale={[10, 3, 1]} rotation-x={Math.PI / 2} />
          <Lightformer form="rect" intensity={2} position={[-5, 1, 1]} scale={[3, 6, 1]} rotation-y={Math.PI / 2} />
          <Lightformer form="rect" intensity={1.5} color={GOLD} position={[5, 0, -1]} scale={[3, 6, 1]} rotation-y={-Math.PI / 2} />
          <Lightformer form="ring" intensity={2} position={[0, 1, 6]} scale={3} />
        </Environment>
      </Suspense>
    </>
  )
}
