import * as THREE from "three";
import type { AvatarConfig } from "../types";

const skinColors = ["#6f402e", "#8f5a3d", "#b87855", "#d5a17e", "#e7bea0", "#f1d3bb"];
const hairColors = ["#171411", "#38271e", "#74472f", "#a67746", "#d9c2a0"];
const outfitPalettes = [
  ["#182d4b", "#f0f4f8"],
  ["#305c50", "#e8ece9"],
  ["#7a3e55", "#f6ecef"],
  ["#52466d", "#f1eef7"]
];

interface AvatarModelProps {
  config: AvatarConfig;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
}

function Hair({ style, color }: { style: number; color: string }) {
  if (style === 0) {
    return (
      <mesh position={[0, 2.53, -0.01]} scale={[1.03, 0.58, 1.02]}>
        <sphereGeometry args={[0.31, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
        <meshStandardMaterial color={color} roughness={0.88} />
      </mesh>
    );
  }

  if (style === 1) {
    return (
      <group>
        <mesh position={[0, 2.51, -0.02]} scale={[1.03, 0.62, 1.03]}>
          <sphereGeometry args={[0.315, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.6]} />
          <meshStandardMaterial color={color} roughness={0.9} />
        </mesh>
        <mesh position={[0, 2.42, -0.27]}>
          <sphereGeometry args={[0.12, 18, 12]} />
          <meshStandardMaterial color={color} roughness={0.9} />
        </mesh>
      </group>
    );
  }

  if (style === 2) {
    return (
      <group>
        <mesh position={[0, 2.52, -0.01]} scale={[1.04, 0.6, 1.02]}>
          <sphereGeometry args={[0.315, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.58]} />
          <meshStandardMaterial color={color} roughness={0.86} />
        </mesh>
        <mesh position={[-0.27, 2.18, -0.02]} rotation={[0.05, 0, 0.05]}>
          <capsuleGeometry args={[0.075, 0.55, 8, 12]} />
          <meshStandardMaterial color={color} roughness={0.9} />
        </mesh>
        <mesh position={[0.27, 2.18, -0.02]} rotation={[0.05, 0, -0.05]}>
          <capsuleGeometry args={[0.075, 0.55, 8, 12]} />
          <meshStandardMaterial color={color} roughness={0.9} />
        </mesh>
      </group>
    );
  }

  return (
    <group>
      <mesh position={[0, 2.5, -0.01]} scale={[1.04, 0.6, 1.03]}>
        <sphereGeometry args={[0.315, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.58]} />
        <meshStandardMaterial color={color} roughness={0.9} />
      </mesh>
      <mesh position={[0, 2.7, -0.18]}>
        <sphereGeometry args={[0.14, 18, 12]} />
        <meshStandardMaterial color={color} roughness={0.9} />
      </mesh>
    </group>
  );
}

function Glasses() {
  return (
    <group position={[0, 2.43, 0.292]}>
      <mesh position={[-0.11, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.09, 0.011, 8, 24]} />
        <meshStandardMaterial color="#263342" metalness={0.35} roughness={0.35} />
      </mesh>
      <mesh position={[0.11, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.09, 0.011, 8, 24]} />
        <meshStandardMaterial color="#263342" metalness={0.35} roughness={0.35} />
      </mesh>
      <mesh>
        <boxGeometry args={[0.05, 0.012, 0.012]} />
        <meshStandardMaterial color="#263342" metalness={0.35} roughness={0.35} />
      </mesh>
    </group>
  );
}

export function AvatarModel({
  config,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1
}: AvatarModelProps) {
  const skin = skinColors[config.skin] ?? skinColors[2];
  const hair = hairColors[config.hairColor] ?? hairColors[0];
  const palette = outfitPalettes[config.outfitColor] ?? outfitPalettes[0];
  const bodyWidth = [0.9, 1, 1.1][config.body] ?? 1;
  const faceScaleX = [0.92, 1, 1.08][config.face] ?? 1;
  const shoulder = config.gender === "man" ? 1.08 : 0.98;
  const torsoColor = config.outfit === 0 ? palette[0] : config.outfit === 1 ? palette[1] : palette[0];
  const legColor = config.outfit === 0 ? "#253344" : config.outfit === 1 ? "#2e3947" : palette[0];

  return (
    <group
      position={position}
      rotation={new THREE.Euler(...rotation)}
      scale={[scale * bodyWidth, scale, scale]}
    >
      <mesh position={[0, 2.39, 0]} scale={[faceScaleX, 1, 1]} castShadow>
        <sphereGeometry args={[0.3, 28, 20]} />
        <meshStandardMaterial color={skin} roughness={0.72} />
      </mesh>

      <mesh position={[-0.105, 2.44, 0.279]}>
        <sphereGeometry args={[0.021, 12, 8]} />
        <meshStandardMaterial color="#20262c" roughness={0.3} />
      </mesh>
      <mesh position={[0.105, 2.44, 0.279]}>
        <sphereGeometry args={[0.021, 12, 8]} />
        <meshStandardMaterial color="#20262c" roughness={0.3} />
      </mesh>
      <mesh position={[0, 2.3, 0.29]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.045, 0.009, 8, 18, Math.PI]} />
        <meshStandardMaterial color="#8e4d51" roughness={0.5} />
      </mesh>
      <Hair style={config.hair} color={hair} />
      {config.accessory === 1 && <Glasses />}

      <mesh position={[0, 1.61, 0]} scale={[shoulder, 1, 1]} castShadow>
        <capsuleGeometry args={[0.34, 0.74, 12, 20]} />
        <meshStandardMaterial color={torsoColor} roughness={0.76} />
      </mesh>
      {config.outfit === 2 && (
        <group>
          <mesh position={[-0.18, 1.7, 0.315]} rotation={[0, 0, -0.16]}>
            <boxGeometry args={[0.18, 0.72, 0.035]} />
            <meshStandardMaterial color={palette[1]} roughness={0.72} />
          </mesh>
          <mesh position={[0.18, 1.7, 0.315]} rotation={[0, 0, 0.16]}>
            <boxGeometry args={[0.18, 0.72, 0.035]} />
            <meshStandardMaterial color={palette[1]} roughness={0.72} />
          </mesh>
        </group>
      )}

      <mesh position={[-0.48 * shoulder, 1.62, 0]} rotation={[0, 0, -0.07]} castShadow>
        <capsuleGeometry args={[0.11, 0.72, 10, 16]} />
        <meshStandardMaterial color={torsoColor} roughness={0.76} />
      </mesh>
      <mesh position={[0.48 * shoulder, 1.62, 0]} rotation={[0, 0, 0.07]} castShadow>
        <capsuleGeometry args={[0.11, 0.72, 10, 16]} />
        <meshStandardMaterial color={torsoColor} roughness={0.76} />
      </mesh>
      <mesh position={[-0.49 * shoulder, 1.13, 0]}>
        <sphereGeometry args={[0.115, 16, 12]} />
        <meshStandardMaterial color={skin} roughness={0.72} />
      </mesh>
      <mesh position={[0.49 * shoulder, 1.13, 0]}>
        <sphereGeometry args={[0.115, 16, 12]} />
        <meshStandardMaterial color={skin} roughness={0.72} />
      </mesh>

      <mesh position={[-0.19, 0.65, 0]} castShadow>
        <capsuleGeometry args={[0.15, 0.84, 10, 16]} />
        <meshStandardMaterial color={legColor} roughness={0.8} />
      </mesh>
      <mesh position={[0.19, 0.65, 0]} castShadow>
        <capsuleGeometry args={[0.15, 0.84, 10, 16]} />
        <meshStandardMaterial color={legColor} roughness={0.8} />
      </mesh>
      <mesh position={[-0.2, 0.11, 0.08]} castShadow>
        <boxGeometry args={[0.28, 0.14, 0.48]} />
        <meshStandardMaterial color="#1d242c" roughness={0.66} />
      </mesh>
      <mesh position={[0.2, 0.11, 0.08]} castShadow>
        <boxGeometry args={[0.28, 0.14, 0.48]} />
        <meshStandardMaterial color="#1d242c" roughness={0.66} />
      </mesh>
    </group>
  );
}
