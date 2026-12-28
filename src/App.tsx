import { OrbitControls } from '@react-three/drei'
import { Canvas } from '@react-three/fiber'

export default function App() {
  return (
    <main className="h-dvh bg-black">
      <Canvas camera={{ position: [0, 0, 3] }}>
        <ambientLight intensity={0.3} />
        <directionalLight position={[3, 2, 2]} intensity={2} />
        <mesh>
          <sphereGeometry args={[1, 64, 64]} />
          <meshStandardMaterial color="#2a6f7a" />
        </mesh>
        <OrbitControls />
      </Canvas>
    </main>
  )
}