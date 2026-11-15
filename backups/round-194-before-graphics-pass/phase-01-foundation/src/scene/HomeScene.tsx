import { ContactShadows } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { useState } from "react";
import { useGameStore } from "../state/useGameStore";
import { AvatarModel } from "./AvatarModel";

function Room({ onLaptop }: { onLaptop: () => void }) {
  return (
    <group>
      <mesh position={[0, -0.06, 0]} receiveShadow>
        <boxGeometry args={[7.5, 0.12, 5.5]} />
        <meshStandardMaterial color="#b99b7a" roughness={0.86} />
      </mesh>
      <mesh position={[0, 1.6, -2.72]} receiveShadow>
        <boxGeometry args={[7.5, 3.3, 0.16]} />
        <meshStandardMaterial color="#e6dfd2" roughness={0.92} />
      </mesh>
      <mesh position={[-3.68, 1.6, 0]} receiveShadow>
        <boxGeometry args={[0.16, 3.3, 5.5]} />
        <meshStandardMaterial color="#d5c7b7" roughness={0.92} />
      </mesh>

      <mesh position={[-1.95, 0.45, -1.45]} castShadow receiveShadow>
        <boxGeometry args={[2.2, 0.16, 0.82]} />
        <meshStandardMaterial color="#68452f" roughness={0.7} />
      </mesh>
      {[-2.85, -1.05].map((x) => (
        <mesh key={x} position={[x, 0.2, -1.45]}>
          <boxGeometry args={[0.12, 0.5, 0.12]} />
          <meshStandardMaterial color="#3f2d23" roughness={0.72} />
        </mesh>
      ))}
      <group
        position={[-1.95, 0.72, -1.42]}
        rotation={[-0.12, 0, 0]}
        onClick={onLaptop}
        onPointerOver={(event) => {
          event.stopPropagation();
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          document.body.style.cursor = "default";
        }}
      >
        <mesh castShadow>
          <boxGeometry args={[0.88, 0.55, 0.055]} />
          <meshStandardMaterial color="#1a2633" metalness={0.38} roughness={0.45} />
        </mesh>
        <mesh position={[0, 0, 0.03]}>
          <planeGeometry args={[0.76, 0.43]} />
          <meshStandardMaterial color="#4aa3b0" emissive="#245f68" emissiveIntensity={0.45} />
        </mesh>
        <mesh position={[0, -0.34, 0.28]} rotation={[1.18, 0, 0]}>
          <boxGeometry args={[0.95, 0.56, 0.04]} />
          <meshStandardMaterial color="#263645" metalness={0.3} roughness={0.5} />
        </mesh>
      </group>

      <mesh position={[1.8, 0.36, -1.75]} castShadow>
        <boxGeometry args={[2.1, 0.7, 0.85]} />
        <meshStandardMaterial color="#49616b" roughness={0.88} />
      </mesh>
      <mesh position={[2.4, 0.82, -2.18]} castShadow>
        <boxGeometry args={[0.7, 0.65, 0.25]} />
        <meshStandardMaterial color="#c5aa86" roughness={0.94} />
      </mesh>

      <mesh position={[2.78, 0.48, 0.95]} castShadow>
        <cylinderGeometry args={[0.38, 0.48, 0.86, 20]} />
        <meshStandardMaterial color="#8b6c4d" roughness={0.82} />
      </mesh>
      <mesh position={[2.78, 1.28, 0.95]}>
        <sphereGeometry args={[0.6, 18, 12]} />
        <meshStandardMaterial color="#416a4e" roughness={0.95} />
      </mesh>
    </group>
  );
}

export function HomeScene() {
  const avatar = useGameStore((state) => state.avatarDraft);
  const reset = useGameStore((state) => state.resetPrototype);
  const [resumeTeaser, setResumeTeaser] = useState(false);

  return (
    <div className="home-stage">
      <Canvas shadows dpr={[1, 1.4]} camera={{ position: [5.8, 3.5, 6.4], fov: 42 }}>
        <color attach="background" args={["#8da2aa"]} />
        <ambientLight intensity={1.05} />
        <directionalLight castShadow position={[4, 7, 5]} intensity={2.1} />
        <pointLight position={[-2, 2.3, 1.5]} intensity={18} color="#ffdcaa" distance={7} />
        <Room onLaptop={() => setResumeTeaser(true)} />
        <AvatarModel config={avatar} position={[0.55, 0, 0.2]} rotation={[0, -0.52, 0]} scale={0.86} />
        <ContactShadows position={[0, 0.02, 0]} opacity={0.42} scale={7} blur={2.2} far={4} />
      </Canvas>

      <div className="objective-chip">
        <span>هدف بعدی</span>
        <strong>پشت لپ‌تاپ بنشین و رزومه‌ات را بساز</strong>
      </div>
      <button className="route-hint" onClick={() => setResumeTeaser(true)}>
        مسیر را نشان بده
      </button>
      <div className="home-prompt">برای ادامه روی لپ‌تاپ کلیک کن</div>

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
