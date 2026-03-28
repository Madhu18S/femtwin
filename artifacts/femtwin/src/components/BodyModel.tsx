'use client'

import { useRef, useState, Suspense } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, useGLTF, Html, Environment } from "@react-three/drei";
import { motion, AnimatePresence } from "framer-motion";
import * as THREE from "three";
import type { OrganStatus } from "@workspace/api-client-react";

// ── Colour system ──────────────────────────────────────────────
const STATUS_COLORS = {
  healthy:  { hex: "#00e676", glow: "#00e676" },
  warning:  { hex: "#ffa726", glow: "#ff9800" },
  high_risk:{ hex: "#f44336", glow: "#f44336" },
  default:  { hex: "#4fc3f7", glow: "#29b6f6" },
};

function getColors(status?: string) {
  return STATUS_COLORS[status as keyof typeof STATUS_COLORS] ?? STATUS_COLORS.default;
}

// ── Organ marker positions (tune after loading your GLB) ───────
const ORGAN_POSITIONS: Record<string, [number, number, number]> = {
  "Brain/Mental": [ 0,    1.65,  0.08],
  "Thyroid":      [ 0,    1.28,  0.12],
  "Heart":        [ 0.1,  0.95,  0.14],
  "Lungs":        [-0.18, 0.90,  0.10],
  "Liver":        [ 0.15, 0.60,  0.10],
  "Stomach":      [-0.05, 0.52,  0.12],
  "Kidneys":      [ 0,    0.40,  0.05],
  "Adrenal":      [ 0,    0.48,  0.06],
  "Uterus":       [ 0,   -0.10,  0.10],
  "Ovaries":      [ 0,   -0.08,  0.10],
  "Cervix":       [ 0,   -0.20,  0.10],
  "Iron/Blood":   [ 0.2,  0.75,  0.12],
};

// ── Pulsing organ marker ───────────────────────────────────────
function OrganMarker({
  organ,
  isSelected,
  onClick,
}: {
  organ: OrganStatus;
  isSelected: boolean;
  onClick: () => void;
}) {
  const colors = getColors(organ.status);
  const pos = ORGAN_POSITIONS[organ.organ];
  if (!pos) return null;

  return (
    <Html position={pos} center>
      <div
        onClick={onClick}
        style={{
          width: isSelected ? 22 : 16,
          height: isSelected ? 22 : 16,
          borderRadius: "50%",
          background: colors.hex,
          boxShadow: `0 0 ${isSelected ? 20 : 12}px 4px ${colors.glow}`,
          cursor: "pointer",
          transition: "all 0.2s ease",
          animation: organ.status === "high_risk"
            ? "pulseRed 1.2s infinite"
            : organ.status === "warning"
            ? "pulseOrange 1.8s infinite"
            : "pulseBlue 2.5s infinite",
          border: isSelected ? "2px solid white" : "none",
        }}
        title={organ.organ}
      />
    </Html>
  );
}

// ── GLB body model ─────────────────────────────────────────────
function FemaleBody() {
  const { scene } = useGLTF("/models/female_body.glb");
  const ref = useRef<THREE.Group>(null);

  // Slow idle rotation
  useFrame((_, delta) => {
    if (ref.current) {
      ref.current.rotation.y += delta * 0.08;
    }
  });

  // Make model look like glowing hologram
  scene.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      const mesh = child as THREE.Mesh;
      mesh.material = new THREE.MeshStandardMaterial({
        color: new THREE.Color("#4fc3f7"),
        emissive: new THREE.Color("#0d47a1"),
        emissiveIntensity: 0.4,
        transparent: true,
        opacity: 0.55,
        wireframe: false,
        roughness: 0.8,
        metalness: 0.1,
      });
    }
  });

  return (
    <group ref={ref}>
      <primitive object={scene} scale={1.4} position={[0, -1.6, 0]} />
    </group>
  );
}

// ── Floating particles (ambient atmosphere) ───────────────────
function Particles() {
  const count = 60;
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    positions[i * 3]     = (Math.random() - 0.5) * 4;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 5;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 2;
  }
  const ref = useRef<THREE.Points>(null);
  useFrame((_, delta) => {
    if (ref.current) ref.current.rotation.y += delta * 0.03;
  });
  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.015} color="#4fc3f7" transparent opacity={0.4} />
    </points>
  );
}

// ── Main exported component ────────────────────────────────────
interface BodyModelProps {
  organs?: OrganStatus[];
  onOrganClick?: (organ: OrganStatus) => void;
}

export function BodyModel({ organs = [], onOrganClick }: BodyModelProps) {
  const [selectedOrgan, setSelectedOrgan] = useState<OrganStatus | null>(null);

  const handleClick = (organ: OrganStatus) => {
    setSelectedOrgan(organ);
    onOrganClick?.(organ);
  };

  return (
    <div style={{ width: "100%", height: "100%", minHeight: 500, position: "relative" }}>

      {/* Pulse keyframes */}
      <style>{`
        @keyframes pulseRed {
          0%,100% { transform: scale(1);   opacity: 1; }
          50%      { transform: scale(1.6); opacity: 0.6; }
        }
        @keyframes pulseOrange {
          0%,100% { transform: scale(1);   opacity: 1; }
          50%      { transform: scale(1.4); opacity: 0.7; }
        }
        @keyframes pulseBlue {
          0%,100% { transform: scale(1);   opacity: 0.9; }
          50%      { transform: scale(1.2); opacity: 0.6; }
        }
      `}</style>

      <Canvas camera={{ position: [0, 0.2, 3.2], fov: 48 }}>
        {/* Lighting */}
        <ambientLight intensity={0.3} />
        <pointLight position={[0, 3, 2]}  color="#4fc3f7" intensity={3} />
        <pointLight position={[-2, 0, 1]} color="#1565c0" intensity={2} />
        <pointLight position={[2, -1, 1]} color="#6a1b9a" intensity={1.5} />

        <Suspense fallback={null}>
          <FemaleBody />
          <Particles />

          {organs.map((organ) => (
            <OrganMarker
              key={organ.organ}
              organ={organ}
              isSelected={selectedOrgan?.organ === organ.organ}
              onClick={() => handleClick(organ)}
            />
          ))}
        </Suspense>

        <OrbitControls
          enableZoom={false}
          enablePan={false}
          minPolarAngle={Math.PI / 4}
          maxPolarAngle={Math.PI / 1.5}
          autoRotate={false}
        />
      </Canvas>

      {/* Selected organ mini card (inside canvas area) */}
      <AnimatePresence>
        {selectedOrgan && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            style={{
              position: "absolute",
              bottom: 16,
              left: "50%",
              transform: "translateX(-50%)",
              background: "rgba(10,20,50,0.92)",
              border: `1px solid ${getColors(selectedOrgan.status).hex}60`,
              boxShadow: `0 0 20px ${getColors(selectedOrgan.status).glow}30`,
              borderRadius: 12,
              padding: "12px 20px",
              minWidth: 220,
              textAlign: "center",
            }}
          >
            <div style={{ color: getColors(selectedOrgan.status).hex, fontWeight: 700, fontSize: 14 }}>
              {selectedOrgan.organ}
            </div>
            <div style={{ color: "#aaa", fontSize: 12, marginTop: 4 }}>
              {selectedOrgan.notes}
            </div>
            <button
              onClick={() => setSelectedOrgan(null)}
              style={{ color: "#555", fontSize: 11, marginTop: 6, background: "none", border: "none", cursor: "pointer" }}
            >
              dismiss
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
