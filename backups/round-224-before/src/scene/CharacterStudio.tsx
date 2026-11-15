import { ContactShadows, OrbitControls } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { useGameStore } from "../state/useGameStore";
import type { PreviewMode } from "../types";
import { AvatarModel } from "./AvatarModel";

const cameraTargets: Record<PreviewMode, { position: THREE.Vector3; target: THREE.Vector3 }> = {
  full: {
    position: new THREE.Vector3(0, 1.55, 5.3),
    target: new THREE.Vector3(0, 1.35, 0)
  },
  face: {
    position: new THREE.Vector3(0, 2.38, 2.2),
    target: new THREE.Vector3(0, 2.38, 0)
  },
  side: {
    position: new THREE.Vector3(3.8, 1.65, 0.35),
    target: new THREE.Vector3(0, 1.4, 0)
  }
};

function CameraRig({ mode }: { mode: PreviewMode }) {
  const { camera } = useThree();
  const lookAt = useMemo(() => new THREE.Vector3(), []);

  useEffect(() => {
    lookAt.copy(cameraTargets[mode].target);
  }, [lookAt, mode]);

  useFrame(() => {
    camera.position.lerp(cameraTargets[mode].position, 0.08);
    camera.lookAt(lookAt);
  });
  return null;
}

function StudioShell() {
  return (
    <group>
      <mesh position={[0, -0.11, 0]} receiveShadow>
        <cylinderGeometry args={[1.72, 1.82, 0.18, 72]} />
        <meshStandardMaterial color="#d9d5cc" roughness={0.64} />
      </mesh>
      <mesh position={[0, -0.012, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.73, 0.025, 10, 96]} />
        <meshStandardMaterial color="#c5a154" metalness={0.7} roughness={0.27} />
      </mesh>
      <mesh position={[0, -0.22, -1.4]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[9.5, 7.5]} />
        <meshStandardMaterial color="#9fa7aa" roughness={0.78} />
      </mesh>
      <mesh position={[0, 1.85, -2.3]} receiveShadow>
        <planeGeometry args={[8.7, 4.2]} />
        <meshStandardMaterial color="#e9e5dc" roughness={0.84} />
      </mesh>
      <mesh position={[0, 1.9, -2.27]}>
        <boxGeometry args={[3.15, 2.75, 0.055]} />
        <meshStandardMaterial color="#dcd8cf" roughness={0.72} />
      </mesh>
      {[-1, 1].map((side) => (
        <group key={side}>
          <mesh position={[side * 2.5, 1.72, -2.18]} rotation={[0, side * -0.07, 0]}>
            <boxGeometry args={[0.72, 3.05, 0.09]} />
            <meshStandardMaterial color={side < 0 ? "#153454" : "#b38c48"} metalness={side > 0 ? 0.35 : 0.08} roughness={0.42} />
          </mesh>
          <mesh position={[side * 2.18, 1.78, -2.08]}>
            <boxGeometry args={[0.055, 2.45, 0.055]} />
            <meshStandardMaterial color="#fff2d6" emissive="#ffe8b8" emissiveIntensity={2.2} />
          </mesh>
        </group>
      ))}

      <group position={[-2.68, 1.35, -1.25]} rotation={[0, 0.22, 0]}>
        <mesh>
          <boxGeometry args={[1.02, 2.28, 0.1]} />
          <meshStandardMaterial color="#b99655" metalness={0.58} roughness={0.28} />
        </mesh>
        <mesh position={[0, 0, 0.065]}>
          <boxGeometry args={[0.88, 2.12, 0.035]} />
          <meshPhysicalMaterial color="#172c3f" metalness={0.82} roughness={0.14} clearcoat={1} clearcoatRoughness={0.12} />
        </mesh>
        <mesh position={[0, -1.2, -0.03]}>
          <boxGeometry args={[1.28, 0.1, 0.52]} />
          <meshStandardMaterial color="#26394a" metalness={0.32} roughness={0.5} />
        </mesh>
      </group>

      <group position={[2.7, 0.28, -1.2]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.38, 0.48, 0.48, 30]} />
          <meshStandardMaterial color="#14324d" roughness={0.52} />
        </mesh>
        <mesh position={[0, 0.35, 0]}>
          <torusGeometry args={[0.26, 0.045, 10, 42]} />
          <meshStandardMaterial color="#c4a15d" metalness={0.5} roughness={0.3} />
        </mesh>
      </group>

      <mesh position={[0, 2.96, -2.18]}>
        <boxGeometry args={[1.55, 0.045, 0.045]} />
        <meshStandardMaterial color="#c5a154" metalness={0.72} roughness={0.24} />
      </mesh>
    </group>
  );
}

export function CharacterStudio() {
  const avatar = useGameStore((state) => state.avatarDraft);
  const previewMode = useGameStore((state) => state.previewMode);

  return (
    <Canvas
      shadows
      dpr={[1, 1.5]}
      camera={{ position: [0, 1.55, 5.3], fov: 38 }}
      gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.08 }}
    >
      <color attach="background" args={["#aab6ba"]} />
      <fog attach="fog" args={["#aab6ba", 7.5, 14]} />
      <hemisphereLight args={["#f1f6ff", "#4d463f", 1.15]} />
      <directionalLight
        castShadow
        position={[4.5, 6.5, 4.8]}
        intensity={2.6}
        shadow-mapSize-width={1536}
        shadow-mapSize-height={1536}
      />
      <spotLight position={[-3.8, 4.1, 3.5]} target-position={[0, 1.4, 0]} intensity={36} angle={0.48} penumbra={0.9} color="#dcecff" />
      <spotLight position={[3.6, 3.4, 2.8]} target-position={[0, 1.4, 0]} intensity={28} angle={0.5} penumbra={0.95} color="#ffe1ad" />
      <StudioShell />
      <AvatarModel config={avatar} />
      <ContactShadows position={[0, 0.015, 0]} opacity={0.48} scale={4} blur={2.2} far={4} />
      <CameraRig mode={previewMode} />
      <OrbitControls
        enablePan={false}
        enableZoom={false}
        minPolarAngle={Math.PI * 0.34}
        maxPolarAngle={Math.PI * 0.58}
        target={[0, 1.35, 0]}
      />
    </Canvas>
  );
}
