import { ContactShadows, OrbitControls } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { useState } from "react";
import * as THREE from "three";
import { useGameStore } from "../state/useGameStore";
import { AvatarModel } from "./AvatarModel";

function WoodFloor() {
  return (
    <group>
      {Array.from({ length: 14 }, (_, index) => {
        const z = -3 + index * 0.46;
        const color = index % 3 === 0 ? "#a77e58" : index % 3 === 1 ? "#b58c65" : "#98714f";
        return (
          <mesh key={index} position={[0, -0.06, z]} receiveShadow>
            <boxGeometry args={[8, 0.1, 0.44]} />
            <meshStandardMaterial color={color} roughness={0.78} />
          </mesh>
        );
      })}
    </group>
  );
}

function WindowView() {
  return (
    <group position={[1.2, 1.67, -3.17]}>
      <mesh position={[0, 0, -0.08]}>
        <planeGeometry args={[3.35, 2]} />
        <meshBasicMaterial color="#577f96" />
      </mesh>
      <mesh position={[0, 0.42, -0.06]}>
        <planeGeometry args={[3.3, 1.05]} />
        <meshBasicMaterial color="#88a9b8" />
      </mesh>
      {[
        [-1.28, -0.42, 0.55, 1.05, "#425868"],
        [-0.7, -0.34, 0.48, 1.2, "#344c5c"],
        [-0.18, -0.46, 0.5, 0.95, "#4d6170"],
        [0.35, -0.3, 0.45, 1.28, "#385261"],
        [0.86, -0.41, 0.46, 1.05, "#526875"],
        [1.34, -0.35, 0.4, 1.18, "#3d5664"]
      ].map(([x, y, width, height, color], index) => (
        <mesh key={index} position={[Number(x), Number(y), 0]}>
          <boxGeometry args={[Number(width), Number(height), 0.06]} />
          <meshStandardMaterial color={String(color)} roughness={0.9} />
        </mesh>
      ))}
      {[-1.68, 0, 1.68].map((x) => (
        <mesh key={x} position={[x, 0, 0.08]}>
          <boxGeometry args={[0.075, 2.16, 0.08]} />
          <meshStandardMaterial color="#273b49" roughness={0.55} />
        </mesh>
      ))}
      {[-1.08, 1.08].map((y) => (
        <mesh key={y} position={[0, y, 0.08]}>
          <boxGeometry args={[3.48, 0.075, 0.08]} />
          <meshStandardMaterial color="#273b49" roughness={0.55} />
        </mesh>
      ))}
    </group>
  );
}

function Bookshelf() {
  return (
    <group position={[-2.95, 1.16, -2.8]}>
      <mesh castShadow>
        <boxGeometry args={[1.34, 2.28, 0.32]} />
        <meshStandardMaterial color="#493426" roughness={0.72} />
      </mesh>
      <mesh position={[0, 0, 0.18]}>
        <boxGeometry args={[1.14, 2.06, 0.08]} />
        <meshStandardMaterial color="#243546" roughness={0.82} />
      </mesh>
      {[-0.68, 0, 0.68].map((y) => (
        <mesh key={y} position={[0, y, 0.25]}>
          <boxGeometry args={[1.14, 0.07, 0.38]} />
          <meshStandardMaterial color="#684b36" roughness={0.72} />
        </mesh>
      ))}
      {[
        [-0.42, 0.78, "#c19b5e"], [-0.16, 0.76, "#647a8e"], [0.13, 0.79, "#8e5b58"], [0.38, 0.77, "#d0c2a7"],
        [-0.43, 0.1, "#6b8b7c"], [-0.15, 0.08, "#c19468"], [0.14, 0.11, "#586e86"], [0.4, 0.09, "#9c6a67"],
        [-0.4, -0.58, "#d5c6a4"], [-0.12, -0.6, "#5b7184"], [0.18, -0.57, "#8b6c4e"], [0.43, -0.59, "#768d7f"]
      ].map(([x, y, color], index) => (
        <mesh key={index} position={[Number(x), Number(y), 0.34]}>
          <boxGeometry args={[0.16, 0.46, 0.18]} />
          <meshStandardMaterial color={String(color)} roughness={0.8} />
        </mesh>
      ))}
    </group>
  );
}

function Desk({ onLaptop }: { onLaptop: () => void }) {
  return (
    <group position={[-1.8, 0, -1.25]}>
      <mesh position={[0, 0.72, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.25, 0.13, 0.88]} />
        <meshStandardMaterial color="#704d35" roughness={0.62} />
      </mesh>
      {[-0.92, 0.92].map((x) => (
        <mesh key={x} position={[x, 0.35, 0]} castShadow>
          <boxGeometry args={[0.1, 0.72, 0.7]} />
          <meshStandardMaterial color="#3c2b22" roughness={0.68} />
        </mesh>
      ))}
      <group
        position={[0, 1.02, -0.08]}
        rotation={[-0.08, 0, 0]}
        onClick={(event) => {
          event.stopPropagation();
          onLaptop();
        }}
        onPointerOver={(event) => {
          event.stopPropagation();
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          document.body.style.cursor = "default";
        }}
      >
        <mesh castShadow>
          <boxGeometry args={[0.92, 0.58, 0.06]} />
          <meshStandardMaterial color="#1b2834" metalness={0.42} roughness={0.35} />
        </mesh>
        <mesh position={[0, 0, 0.034]}>
          <planeGeometry args={[0.79, 0.45]} />
          <meshStandardMaterial color="#55a9b7" emissive="#286b78" emissiveIntensity={0.8} />
        </mesh>
        <mesh position={[0, -0.37, 0.29]} rotation={[1.17, 0, 0]} castShadow>
          <boxGeometry args={[0.98, 0.58, 0.045]} />
          <meshStandardMaterial color="#273846" metalness={0.32} roughness={0.48} />
        </mesh>
      </group>
      <mesh position={[0.88, 0.84, 0.18]}>
        <cylinderGeometry args={[0.08, 0.07, 0.18, 18]} />
        <meshStandardMaterial color="#d7d1c3" roughness={0.66} />
      </mesh>
    </group>
  );
}

function SofaAndRug() {
  return (
    <group>
      <mesh position={[2.28, 0.38, -1.9]} castShadow>
        <boxGeometry args={[2.25, 0.7, 0.88]} />
        <meshStandardMaterial color="#315160" roughness={0.82} />
      </mesh>
      <mesh position={[2.28, 0.85, -2.22]} castShadow>
        <boxGeometry args={[2.25, 0.72, 0.22]} />
        <meshStandardMaterial color="#3b6270" roughness={0.84} />
      </mesh>
      {[-0.88, 0.88].map((x) => (
        <mesh key={x} position={[2.28 + x, 0.62, -1.85]} castShadow>
          <boxGeometry args={[0.22, 0.82, 0.9]} />
          <meshStandardMaterial color="#294653" roughness={0.84} />
        </mesh>
      ))}
      <mesh position={[1.78, 0.79, -1.48]} rotation={[0.1, 0.15, -0.04]} castShadow>
        <boxGeometry args={[0.62, 0.52, 0.18]} />
        <meshStandardMaterial color="#c6a36c" roughness={0.9} />
      </mesh>
      <mesh position={[0.78, 0.012, 0.32]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[4.2, 2.45]} />
        <meshStandardMaterial color="#1e4a60" roughness={0.92} />
      </mesh>
      <mesh position={[0.78, 0.018, 0.32]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.72, 0.82, 48]} />
        <meshStandardMaterial color="#c5a45e" roughness={0.62} />
      </mesh>
    </group>
  );
}

function PlantAndLamp() {
  return (
    <group>
      <mesh position={[3.15, 0.38, 1.55]} castShadow>
        <cylinderGeometry args={[0.32, 0.42, 0.76, 24]} />
        <meshStandardMaterial color="#8a6848" roughness={0.8} />
      </mesh>
      {[
        [-0.16, 1.08, -0.1], [0.12, 1.22, 0.03], [0.25, 1.04, -0.06], [-0.02, 1.42, 0.02]
      ].map(([x, y, z], index) => (
        <mesh key={index} position={[3.15 + x, y, 1.55 + z]} rotation={[0.1, index * 0.7, 0.25]} castShadow>
          <sphereGeometry args={[0.33, 16, 10]} />
          <meshStandardMaterial color={index % 2 ? "#3f7051" : "#315f43"} roughness={0.94} />
        </mesh>
      ))}
      <mesh position={[-3.18, 1.12, 1.52]} castShadow>
        <cylinderGeometry args={[0.045, 0.055, 2.15, 16]} />
        <meshStandardMaterial color="#2e3740" metalness={0.52} roughness={0.36} />
      </mesh>
      <mesh position={[-3.18, 2.18, 1.52]} castShadow>
        <coneGeometry args={[0.42, 0.62, 32, 1, true]} />
        <meshStandardMaterial color="#d7c7ad" side={THREE.DoubleSide} roughness={0.72} />
      </mesh>
      <pointLight position={[-3.18, 1.95, 1.52]} intensity={8} color="#ffd4a0" distance={4.2} />
    </group>
  );
}

function Room({ onLaptop, showRoute }: { onLaptop: () => void; showRoute: boolean }) {
  return (
    <group>
      <WoodFloor />
      <mesh position={[-2.25, 1.65, -3.18]} receiveShadow>
        <boxGeometry args={[3.5, 3.3, 0.18]} />
        <meshStandardMaterial color="#e5ded2" roughness={0.88} />
      </mesh>
      <mesh position={[3.45, 1.65, -3.18]} receiveShadow>
        <boxGeometry args={[1.1, 3.3, 0.18]} />
        <meshStandardMaterial color="#e5ded2" roughness={0.88} />
      </mesh>
      <mesh position={[1.2, 2.98, -3.18]} receiveShadow>
        <boxGeometry args={[3.4, 0.64, 0.18]} />
        <meshStandardMaterial color="#e5ded2" roughness={0.88} />
      </mesh>
      <mesh position={[1.2, 0.31, -3.18]} receiveShadow>
        <boxGeometry args={[3.4, 0.62, 0.18]} />
        <meshStandardMaterial color="#e5ded2" roughness={0.88} />
      </mesh>
      <mesh position={[-3.92, 1.65, 0]} receiveShadow>
        <boxGeometry args={[0.18, 3.3, 6.5]} />
        <meshStandardMaterial color="#d4c7b8" roughness={0.9} />
      </mesh>
      <WindowView />
      <Bookshelf />
      <Desk onLaptop={onLaptop} />
      <SofaAndRug />
      <PlantAndLamp />

      <group position={[-3.79, 1.42, 1.05]} rotation={[0, Math.PI / 2, 0]}>
        <mesh castShadow>
          <boxGeometry args={[1.18, 2.56, 0.08]} />
          <meshStandardMaterial color="#2f4655" roughness={0.68} />
        </mesh>
        <mesh position={[0.42, -0.02, 0.07]}>
          <sphereGeometry args={[0.055, 16, 10]} />
          <meshStandardMaterial color="#c7a15a" metalness={0.6} roughness={0.25} />
        </mesh>
      </group>

      <group position={[-1.1, 2.27, -3.05]}>
        <mesh>
          <boxGeometry args={[1.1, 0.82, 0.08]} />
          <meshStandardMaterial color="#21364a" roughness={0.58} />
        </mesh>
        <mesh position={[0, 0, 0.05]}>
          <ringGeometry args={[0.18, 0.25, 38]} />
          <meshStandardMaterial color="#c7a35c" metalness={0.35} roughness={0.48} />
        </mesh>
      </group>

      {showRoute && (
        <group>
          {[
            [0.6, 0.65], [0.2, 0.22], [-0.25, -0.2], [-0.72, -0.55], [-1.18, -0.78]
          ].map(([x, z], index) => (
            <mesh key={index} position={[x, 0.04, z]} rotation={[-Math.PI / 2, 0, 0]}>
              <ringGeometry args={[0.08, 0.14, 28]} />
              <meshStandardMaterial color="#68d8c2" emissive="#2f9f8e" emissiveIntensity={1.6} transparent opacity={0.88} />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
}

export function HomeScene() {
  const avatar = useGameStore((state) => state.avatarDraft);
  const reset = useGameStore((state) => state.resetPrototype);
  const [resumeTeaser, setResumeTeaser] = useState(false);
  const [showRoute, setShowRoute] = useState(false);

  return (
    <div className="home-stage">
      <Canvas
        shadows
        dpr={[1, 1.5]}
        camera={{ position: [6.4, 3.55, 7.2], fov: 40 }}
        gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.04 }}
      >
        <color attach="background" args={["#78909c"]} />
        <fog attach="fog" args={["#78909c", 11, 18]} />
        <hemisphereLight args={["#e8f2ff", "#4a3b30", 1.05]} />
        <directionalLight castShadow position={[4.5, 7.5, 5.5]} intensity={2.35} shadow-mapSize-width={1536} shadow-mapSize-height={1536} />
        <pointLight position={[1.5, 2.6, -1]} intensity={11} color="#bfdfff" distance={6} />
        <Room onLaptop={() => setResumeTeaser(true)} showRoute={showRoute} />
        <AvatarModel config={avatar} position={[0.72, 0, 0.6]} rotation={[0, -0.72, 0]} scale={0.86} />
        <ContactShadows position={[0, 0.018, 0]} opacity={0.38} scale={8} blur={2.4} far={4} />
        <OrbitControls makeDefault enablePan={false} enableZoom={false} enableRotate={false} target={[0, 1.05, -0.25]} />
      </Canvas>

      <div className="home-brand">
        <img src="./brand/ravanplus-logo.jpg" alt="" />
        <span>خانه</span>
      </div>
      <div className="objective-chip">
        <span>هدف فعلی</span>
        <strong>پشت لپ‌تاپ بنشین و رزومه‌ات را بساز</strong>
      </div>
      <button className={`route-hint ${showRoute ? "active" : ""}`} onClick={() => setShowRoute((value) => !value)}>
        {showRoute ? "پنهان‌کردن مسیر" : "نشان‌دادن مسیر"}
      </button>
      <div className="home-prompt"><kbd>کلیک</kbd> روی لپ‌تاپ برای ادامه</div>

      {resumeTeaser && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="game-modal">
            <div className="eyebrow">گام بعدی نمونه</div>
            <h2>ساخت رزومه حرفه‌ای</h2>
            <p>
              شخصیت و پیش‌نویس شما ذخیره شد. در نسخه بعدی همین لپ‌تاپ، نام، تحصیلات، کارآموزی،
              کارگاه‌ها و عکس رسمی آواتار را وارد رزومه می‌کند.
            </p>
            <div className="modal-actions">
              <button className="primary-button" onClick={() => setResumeTeaser(false)}>
                برگشت به خانه
              </button>
              <button className="secondary-button" onClick={reset}>
                شروع دوباره نمونه
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
