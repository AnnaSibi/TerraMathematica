// SPDX-FileCopyrightText: 2026 Politechnika Warszawska
// SPDX-License-Identifier: AGPL-3.0-only

function Robe({ color, height, radius }: { color: string; height: number; radius: number }) {
  return (
    <mesh position={[0, height / 2, 0]} castShadow={false}>
      <cylinderGeometry args={[radius * 0.72, radius, height, 12]} />
      <meshStandardMaterial color={color} roughness={0.72} />
    </mesh>
  )
}

export function StoryFigure({
  who,
  remote = false,
}: {
  who: 'iwo' | 'maria' | 'jan' | 'euklides'
  remote?: boolean
}) {
  const scale = who === 'iwo' ? 0.62 : who === 'maria' ? 0.82 : who === 'jan' ? 0.96 : 1.08
  return (
    <group scale={scale}>
      {remote && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
          <ringGeometry args={[0.42, 0.52, 24]} />
          <meshStandardMaterial color="#9be7ff" emissive="#7ee0ff" emissiveIntensity={0.9} />
        </mesh>
      )}
      {who === 'iwo' && <Iwo />}
      {who === 'maria' && <Maria />}
      {who === 'jan' && <Jan />}
      {who === 'euklides' && <Euklides />}
    </group>
  )
}

function Head({ hair, y, beard = false }: { hair: string; y: number; beard?: boolean }) {
  return (
    <group position={[0, y, 0]}>
      <mesh>
        <sphereGeometry args={[0.16, 16, 16]} />
        <meshStandardMaterial color="#f0c7a4" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.06, 0]}>
        <sphereGeometry args={[0.17, 16, 12]} />
        <meshStandardMaterial color={hair} roughness={0.7} />
      </mesh>
      {beard && (
        <mesh position={[0, -0.16, 0.04]}>
          <sphereGeometry args={[0.1, 12, 12]} />
          <meshStandardMaterial color="#f7f4ef" roughness={0.8} />
        </mesh>
      )}
    </group>
  )
}

function Iwo() {
  return (
    <group>
      <Robe color="#6d7044" height={0.72} radius={0.22} />
      <mesh position={[0, 0.58, 0.12]}>
        <boxGeometry args={[0.28, 0.22, 0.08]} />
        <meshStandardMaterial color="#f3e6cf" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.46, 0.13]}>
        <boxGeometry args={[0.34, 0.28, 0.06]} />
        <meshStandardMaterial color="#8a5a32" roughness={0.75} />
      </mesh>
      <mesh position={[0.18, 0.42, 0.08]}>
        <boxGeometry args={[0.12, 0.1, 0.08]} />
        <meshStandardMaterial color="#6b4423" />
      </mesh>
      <Head hair="#6b3a22" y={0.86} />
    </group>
  )
}

function Maria() {
  return (
    <group>
      <Robe color="#2f6b45" height={0.92} radius={0.24} />
      <mesh position={[0, 0.55, 0.12]}>
        <boxGeometry args={[0.22, 0.16, 0.06]} />
        <meshStandardMaterial color="#6b4423" />
      </mesh>
      <mesh position={[-0.22, 0.58, 0.16]} rotation={[0.2, 0.4, 0]}>
        <boxGeometry args={[0.16, 0.2, 0.02]} />
        <meshStandardMaterial color="#3ec6ff" emissive="#39b6ff" emissiveIntensity={0.85} />
      </mesh>
      <mesh position={[0.24, 0.7, -0.02]} rotation={[0, 0, 0.8]}>
        <torusGeometry args={[0.16, 0.015, 8, 18, Math.PI]} />
        <meshStandardMaterial color="#8b5a2b" />
      </mesh>
      <Head hair="#5a341c" y={1.08} />
      <mesh position={[0, 1.08, -0.12]}>
        <sphereGeometry args={[0.08, 12, 12]} />
        <meshStandardMaterial color="#5a341c" />
      </mesh>
    </group>
  )
}

function Jan() {
  return (
    <group>
      <Robe color="#7a2430" height={1.02} radius={0.24} />
      <mesh position={[0, 0.92, 0]}>
        <torusGeometry args={[0.16, 0.03, 8, 16]} />
        <meshStandardMaterial color="#9aa3ad" metalness={0.5} roughness={0.4} />
      </mesh>
      <mesh position={[-0.2, 0.55, 0.08]}>
        <boxGeometry args={[0.04, 0.46, 0.04]} />
        <meshStandardMaterial color="#cfd4dc" metalness={0.6} roughness={0.3} />
      </mesh>
      <mesh position={[0.2, 0.58, 0.16]}>
        <boxGeometry args={[0.05, 0.08, 0.04]} />
        <meshStandardMaterial color="#f7f7f2" />
      </mesh>
      <Head hair="#4a3424" y={1.2} />
      <mesh position={[-0.06, 1.2, 0.14]} rotation={[0.4, 0, 0]}>
        <torusGeometry args={[0.045, 0.008, 6, 10]} />
        <meshStandardMaterial color="#1b1b1b" />
      </mesh>
      <mesh position={[0.06, 1.2, 0.14]} rotation={[0.4, 0, 0]}>
        <torusGeometry args={[0.045, 0.008, 6, 10]} />
        <meshStandardMaterial color="#1b1b1b" />
      </mesh>
    </group>
  )
}

function Euklides() {
  return (
    <group>
      <Robe color="#1c2a6b" height={1.28} radius={0.3} />
      <mesh position={[0, 0.95, 0.16]}>
        <torusGeometry args={[0.2, 0.02, 8, 18]} />
        <meshStandardMaterial color="#e2b657" metalness={0.4} roughness={0.35} />
      </mesh>
      <mesh position={[0, 0.4, 0.16]}>
        <boxGeometry args={[0.5, 0.06, 0.04]} />
        <meshStandardMaterial color="#e2b657" metalness={0.4} roughness={0.35} />
      </mesh>
      <Head hair="#f7f4ef" y={1.48} beard />
      <mesh position={[0.34, 0.7, 0.08]}>
        <cylinderGeometry args={[0.025, 0.03, 1.15, 8]} />
        <meshStandardMaterial color="#6b4423" />
      </mesh>
      <mesh position={[0.34, 1.32, 0.08]}>
        <octahedronGeometry args={[0.08, 0]} />
        <meshStandardMaterial color="#f0a202" emissive="#f0a202" emissiveIntensity={0.7} />
      </mesh>
    </group>
  )
}
