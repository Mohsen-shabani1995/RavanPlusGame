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
      <mesh position={[0, -0.04, 0]} receiveShadow>
        <cylinderGeometry args={[2.05, 2.15, 0.12, 64]} />
        <meshStandardMaterial color="#d6d2c7" roughness={0.78} />
      </mesh>
      <mesh position={[0, -0.15, -1.3]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[8.5, 7]} />
        <meshStandardMaterial color="#a6acae" roughness={0.9} />
      </mesh>
      <mesh position={[0, 1.8, -2.1]}>
        <planeGeometry args={[7.4, 4.2]} />
        <meshStandardMaterial color="#e9e5dc" roughness={0.92} />
      </mesh>
      <mesh position={[-2.8, 1.65, -1.75]} rotation={[0, 0.25, 0]}>
        <boxGeometry args={[0.08, 2.9, 1.4]} />
        <meshStandardMaterial color="#173451" roughness={0.48} metalness={0.12} />
      </mesh>
      <mesh position={[2.8, 1.65, -1.75]} rotation={[0, -0.25, 0]}>
        <boxGeometry args={[0.08, 2.9, 1.4]} />
        <meshStandardMaterial color="#b9934c" roughness={0.4} metalness={0.45} />
      </mesh>
      <mesh position={[0, 2.75, -2.02]}>
        <boxGeometry args={[1.35, 0.04, 0.04]} />
        <meshStandardMaterial color="#b9934c" metalness={0.65} roughness={0.3} />
      </mesh>
    </group>
  );
}

export function CharacterStudio() {
  const avatar = useGameStore((state) => state.avatarDraft);
  const previewMode = useGameStore((state) => state.previewMode);

  return (
    <Canvas shadows dpr={[1, 1.5]} camera={{ position: [0, 1.55, 5.3], fov: 38 }}>
      <color attach="background" args={["#b9c3c7"]} />
      <fog attach="fog" args={["#b9c3c7", 7, 13]} />
      <ambientLight intensity={1.2} />
      <directionalLight
        castShadow
        position={[4, 6, 4]}
        intensity={2.2}
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
      <pointLight position={[-3, 2.2, 2.5]} intensity={18} color="#d9eaff" distance={8} />
      <pointLight position={[3, 2.2, 2.3]} intensity={14} color="#ffe0ac" distance={8} />
      <StudioShell />
      <AvatarModel config={avatar} />
      <ContactShadows position={[0, 0.02, 0]} opacity={0.46} scale={4} blur={2.4} far={4} />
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
