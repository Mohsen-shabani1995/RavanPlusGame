import * as THREE from "three";
import type { AvatarConfig } from "../types";

const skinColors = ["#6c3f2d", "#8b573c", "#b77653", "#d4a07c", "#e7bea0", "#f1d3bb"];
const hairColors = ["#171411", "#38271e", "#74472f", "#a67746", "#d9c2a0"];
const outfitPalettes = [
  { main: "#173454", dark: "#0d2138", light: "#e8edf2", accent: "#c9a45c" },
  { main: "#315d51", dark: "#1d3d35", light: "#edf1ef", accent: "#c9a45c" },
  { main: "#763c55", dark: "#4d2739", light: "#f4eaee", accent: "#d0ad70" },
  { main: "#54466f", dark: "#352d49", light: "#f0edf5", accent: "#c6a267" }
];

interface AvatarModelProps {
  config: AvatarConfig;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
}

function Hair({ style, color }: { style: number; color: string }) {
  return (
    <group>
      <mesh position={[0, 2.57, -0.02]} scale={[1.04, 0.66, 1.04]} castShadow>
        <sphereGeometry args={[0.315, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.59]} />
        <meshStandardMaterial color={color} roughness={0.84} />
      </mesh>
      {style === 0 && (
        <mesh position={[-0.07, 2.58, 0.25]} rotation={[0.35, 0, -0.2]} scale={[1.3, 0.38, 0.38]}>
          <sphereGeometry args={[0.18, 18, 12]} />
          <meshStandardMaterial color={color} roughness={0.84} />
        </mesh>
      )}
      {style === 1 && (
        <mesh position={[0, 2.46, -0.29]} castShadow>
          <sphereGeometry args={[0.14, 20, 14]} />
          <meshStandardMaterial color={color} roughness={0.88} />
        </mesh>
      )}
      {style === 2 && (
        <>
          <mesh position={[-0.265, 2.22, -0.04]} rotation={[0.03, 0, 0.06]} castShadow>
            <capsuleGeometry args={[0.07, 0.55, 10, 16]} />
            <meshStandardMaterial color={color} roughness={0.88} />
          </mesh>
          <mesh position={[0.265, 2.22, -0.04]} rotation={[0.03, 0, -0.06]} castShadow>
            <capsuleGeometry args={[0.07, 0.55, 10, 16]} />
            <meshStandardMaterial color={color} roughness={0.88} />
          </mesh>
        </>
      )}
      {style === 3 && (
        <mesh position={[0, 2.79, -0.1]} castShadow>
          <sphereGeometry args={[0.14, 22, 16]} />
          <meshStandardMaterial color={color} roughness={0.88} />
        </mesh>
      )}
    </group>
  );
}

function Glasses() {
  return (
    <group position={[0, 2.46, 0.294]}>
      {[-0.112, 0.112].map((x) => (
        <mesh key={x} position={[x, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.088, 0.01, 8, 28]} />
          <meshStandardMaterial color="#243241" metalness={0.45} roughness={0.28} />
        </mesh>
      ))}
      <mesh>
        <boxGeometry args={[0.055, 0.01, 0.012]} />
        <meshStandardMaterial color="#243241" metalness={0.45} roughness={0.28} />
      </mesh>
    </group>
  );
}

function Face({ skin, faceScaleX }: { skin: string; faceScaleX: number }) {
  return (
    <group>
      <mesh position={[0, 2.43, 0]} scale={[faceScaleX, 1.04, 0.96]} castShadow>
        <sphereGeometry args={[0.3, 36, 24]} />
        <meshStandardMaterial color={skin} roughness={0.68} />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh key={`ear-${side}`} position={[side * 0.294 * faceScaleX, 2.43, -0.005]} scale={[0.65, 1, 0.55]}>
          <sphereGeometry args={[0.065, 16, 10]} />
          <meshStandardMaterial color={skin} roughness={0.72} />
        </mesh>
      ))}
      {[-1, 1].map((side) => (
        <group key={`eye-${side}`} position={[side * 0.105, 2.47, 0.282]}>
          <mesh scale={[1.25, 0.72, 0.45]}>
            <sphereGeometry args={[0.034, 16, 10]} />
            <meshStandardMaterial color="#f4f1ec" roughness={0.35} />
          </mesh>
          <mesh position={[0, 0, 0.027]}>
            <sphereGeometry args={[0.014, 12, 8]} />
            <meshStandardMaterial color="#27313a" roughness={0.28} />
          </mesh>
          <mesh position={[0, 0.068, -0.002]} rotation={[0, 0, side * -0.05]}>
            <boxGeometry args={[0.11, 0.018, 0.025]} />
            <meshStandardMaterial color="#3a291f" roughness={0.8} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 2.395, 0.296]} scale={[0.55, 0.85, 0.62]}>
        <sphereGeometry args={[0.055, 16, 10]} />
        <meshStandardMaterial color={skin} roughness={0.72} />
      </mesh>
      <mesh position={[0, 2.305, 0.286]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.047, 0.008, 8, 22, Math.PI]} />
        <meshStandardMaterial color="#8d4d53" roughness={0.55} />
      </mesh>
    </group>
  );
}

function FormalDetails({ light, accent }: { light: string; accent: string }) {
  return (
    <group>
      <mesh position={[-0.13, 1.79, 0.29]} rotation={[0, 0, -0.25]}>
        <boxGeometry args={[0.14, 0.5, 0.025]} />
        <meshStandardMaterial color={light} roughness={0.72} />
      </mesh>
      <mesh position={[0.13, 1.79, 0.29]} rotation={[0, 0, 0.25]}>
        <boxGeometry args={[0.14, 0.5, 0.025]} />
        <meshStandardMaterial color={light} roughness={0.72} />
      </mesh>
      <mesh position={[0, 1.77, 0.315]} rotation={[0, 0, Math.PI / 4]}>
        <boxGeometry args={[0.09, 0.09, 0.03]} />
        <meshStandardMaterial color={accent} metalness={0.15} roughness={0.55} />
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
  const bodyWidth = [0.92, 1, 1.08][config.body] ?? 1;
  const faceScaleX = [0.92, 1, 1.08][config.face] ?? 1;
  const shoulder = config.gender === "man" ? 1.08 : 0.98;
  const torsoColor = config.outfit === 1 ? palette.light : palette.main;
  const sleeveColor = config.outfit === 1 ? palette.light : palette.main;
  const legColor = config.outfit === 0 ? "#243443" : config.outfit === 1 ? "#35424e" : palette.dark;

  return (
    <group position={position} rotation={new THREE.Euler(...rotation)} scale={[scale * bodyWidth, scale, scale]}>
      <mesh position={[0, 2.12, 0]} castShadow>
        <cylinderGeometry args={[0.105, 0.12, 0.18, 18]} />
        <meshStandardMaterial color={skin} roughness={0.72} />
      </mesh>
      <Face skin={skin} faceScaleX={faceScaleX} />
      <Hair style={config.hair} color={hair} />
      {config.accessory === 1 && <Glasses />}
      <mesh position={[0, 1.58, 0]} scale={[shoulder, 1, 0.72]} castShadow>
        <capsuleGeometry args={[0.34, 0.62, 14, 24]} />
        <meshStandardMaterial color={torsoColor} roughness={0.68} />
      </mesh>
      {config.outfit === 2 && <FormalDetails light={palette.light} accent={palette.accent} />}
      {[-1, 1].map((side) => (
        <group key={`arm-${side}`}>
          <mesh position={[side * 0.47 * shoulder, 1.63, 0]} rotation={[0, 0, side * 0.075]} castShadow>
            <capsuleGeometry args={[0.105, 0.63, 12, 20]} />
            <meshStandardMaterial color={sleeveColor} roughness={0.7} />
          </mesh>
          <mesh position={[side * 0.495 * shoulder, 1.19, 0.01]} scale={[0.82, 1.08, 0.8]} castShadow>
            <sphereGeometry args={[0.12, 18, 14]} />
            <meshStandardMaterial color={skin} roughness={0.7} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 1.04, 0]} scale={[0.92, 0.72, 0.78]} castShadow>
        <capsuleGeometry args={[0.31, 0.18, 10, 20]} />
        <meshStandardMaterial color={legColor} roughness={0.76} />
      </mesh>
      {[-1, 1].map((side) => (
        <group key={`leg-${side}`}>
          <mesh position={[side * 0.18, 0.62, 0]} castShadow>
            <capsuleGeometry args={[0.135, 0.72, 12, 20]} />
            <meshStandardMaterial color={legColor} roughness={0.78} />
          </mesh>
          <mesh position={[side * 0.18, 0.105, 0.09]} scale={[1, 0.65, 1]} castShadow>
            <capsuleGeometry args={[0.14, 0.22, 10, 18]} />
            <meshStandardMaterial color="#17202a" roughness={0.58} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
