import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { OrganStatus } from "@workspace/api-client-react";

interface BodyModelProps {
  organs?: OrganStatus[];
  onOrganClick?: (organ: OrganStatus) => void;
}

const STATUS_COLORS = {
  healthy: { fill: "#00e676", glow: "#00e676", label: "Healthy" },
  warning: { fill: "#ffa726", glow: "#ff9800", label: "Warning" },
  high_risk: { fill: "#f44336", glow: "#f44336", label: "High Risk" },
  default: { fill: "#4fc3f7", glow: "#29b6f6", label: "Unknown" },
};

function getColors(status?: string) {
  return STATUS_COLORS[status as keyof typeof STATUS_COLORS] ?? STATUS_COLORS.default;
}

export function BodyModel({ organs = [], onOrganClick }: BodyModelProps) {
  const [hoveredOrgan, setHoveredOrgan] = useState<string | null>(null);
  const [selectedOrgan, setSelectedOrgan] = useState<OrganStatus | null>(null);

  const getOrgan = (name: string) =>
    organs.find((o) => o.organ.toLowerCase() === name.toLowerCase());

  const handleClick = (organ: OrganStatus) => {
    setSelectedOrgan(organ);
    onOrganClick?.(organ);
  };

  return (
    <div className="relative w-full flex flex-col items-center gap-4">
      <svg
        viewBox="0 0 340 720"
        className="w-full max-w-sm"
        style={{ filter: "drop-shadow(0 0 40px rgba(79,195,247,0.15))" }}
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          {/* Glow filters */}
          {(["healthy", "warning", "high_risk", "default"] as const).map((s) => (
            <filter key={s} id={`glow-${s}`} x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="6" result="coloredBlur" />
              <feMerge>
                <feMergeNode in="coloredBlur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          ))}

          <filter id="bodyGlow" x="-10%" y="-5%" width="120%" height="110%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          <linearGradient id="bodyGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#1a3a5c" stopOpacity="0.6" />
            <stop offset="50%" stopColor="#1e4a7a" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#1a3a5c" stopOpacity="0.6" />
          </linearGradient>
          <linearGradient id="skinGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#4fc3f7" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#0288d1" stopOpacity="0.15" />
          </linearGradient>

          {/* Nervous system pattern */}
          <pattern id="nerves" x="0" y="0" width="20" height="20" patternUnits="userSpaceOnUse">
            <path d="M10 0 Q15 5 10 10 Q5 15 10 20" stroke="#4fc3f7" strokeWidth="0.3" fill="none" opacity="0.3" />
            <path d="M0 10 Q5 5 10 10 Q15 5 20 10" stroke="#4fc3f7" strokeWidth="0.3" fill="none" opacity="0.2" />
          </pattern>
        </defs>

        {/* === BODY SILHOUETTE === */}
        {/* Head */}
        <ellipse cx="170" cy="58" rx="42" ry="50" fill="url(#skinGrad)" stroke="#4fc3f7" strokeWidth="1.5" opacity="0.7" />
        {/* Neck */}
        <rect x="155" y="100" width="30" height="28" rx="4" fill="url(#skinGrad)" stroke="#4fc3f7" strokeWidth="1" opacity="0.6" />
        {/* Shoulders + torso */}
        <path d="M70 145 Q90 128 125 128 L130 128 Q145 115 170 115 Q195 115 210 128 L215 128 Q250 128 270 145 L285 220 L290 380 L260 440 L250 500 L230 560 L220 620 L170 620 L120 620 L110 560 L90 500 L80 440 L50 380 L55 220 Z"
          fill="url(#skinGrad)" stroke="#4fc3f7" strokeWidth="1.5" opacity="0.5" />
        {/* Inner body fill with nerve pattern */}
        <path d="M100 145 Q125 133 170 133 Q215 133 240 145 L255 220 L260 370 L240 430 L230 490 L215 560 L170 560 L125 560 L110 490 L100 430 L80 370 L85 220 Z"
          fill="url(#nerves)" opacity="0.5" />
        {/* Left arm */}
        <path d="M70 145 Q45 165 35 200 Q25 250 28 310 Q30 340 40 355 Q50 365 58 355 Q70 340 72 310 Q75 250 85 200 Q95 165 100 148" fill="url(#skinGrad)" stroke="#4fc3f7" strokeWidth="1" opacity="0.5" />
        {/* Right arm */}
        <path d="M270 145 Q295 165 305 200 Q315 250 312 310 Q310 340 300 355 Q290 365 282 355 Q270 340 268 310 Q265 250 255 200 Q245 165 240 148" fill="url(#skinGrad)" stroke="#4fc3f7" strokeWidth="1" opacity="0.5" />
        {/* Legs */}
        <path d="M120 560 Q110 580 106 620 Q102 660 104 700 Q105 715 115 715 Q130 715 135 700 Q140 665 142 620 L170 620" fill="url(#skinGrad)" stroke="#4fc3f7" strokeWidth="1" opacity="0.5" />
        <path d="M220 560 Q230 580 234 620 Q238 660 236 700 Q235 715 225 715 Q210 715 205 700 Q200 665 198 620 L170 620" fill="url(#skinGrad)" stroke="#4fc3f7" strokeWidth="1" opacity="0.5" />

        {/* Spine */}
        <path d="M170 128 Q172 200 170 300 Q168 400 170 560" stroke="#4fc3f7" strokeWidth="1.5" fill="none" opacity="0.25" strokeDasharray="4 3" />

        {/* Rib cage outline */}
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <g key={i} opacity="0.18">
            <ellipse cx="170" cy={185 + i * 20} rx={58 - i * 3} ry="8" stroke="#4fc3f7" strokeWidth="1" fill="none" />
          </g>
        ))}

        {/* === ORGANS === */}
        {/* BRAIN */}
        <OrganShape
          name="Brain/Mental"
          data={getOrgan("brain/mental")}
          hovered={hoveredOrgan}
          onHover={setHoveredOrgan}
          onClick={handleClick}
        >
          {/* Brain lobes */}
          <ellipse cx="160" cy="52" rx="18" ry="20" />
          <ellipse cx="180" cy="52" rx="18" ry="20" />
          <path d="M150 48 Q155 36 165 38 Q170 32 178 34 Q185 30 192 36 Q198 42 193 50" fill="none" stroke="currentColor" strokeWidth="0.8" opacity="0.5" />
          <path d="M155 56 Q160 62 170 60 Q180 62 185 56" fill="none" stroke="currentColor" strokeWidth="0.8" opacity="0.5" />
        </OrganShape>

        {/* THYROID */}
        <OrganShape
          name="Thyroid"
          data={getOrgan("thyroid")}
          hovered={hoveredOrgan}
          onHover={setHoveredOrgan}
          onClick={handleClick}
        >
          {/* Two lobes + isthmus */}
          <ellipse cx="158" cy="127" rx="11" ry="14" />
          <ellipse cx="182" cy="127" rx="11" ry="14" />
          <rect x="163" y="131" width="14" height="5" rx="2" />
        </OrganShape>

        {/* HEART */}
        <OrganShape
          name="Heart"
          data={getOrgan("heart")}
          hovered={hoveredOrgan}
          onHover={setHoveredOrgan}
          onClick={handleClick}
        >
          <path d="M170 215 C150 200 130 210 130 228 C130 248 155 265 170 278 C185 265 210 248 210 228 C210 210 190 200 170 215 Z" />
        </OrganShape>

        {/* LUNGS */}
        <OrganShape
          name="Lungs"
          data={getOrgan("lungs")}
          hovered={hoveredOrgan}
          onHover={setHoveredOrgan}
          onClick={handleClick}
        >
          {/* Left lung */}
          <path d="M108 175 C95 185 88 210 90 245 C92 270 100 288 115 295 C128 300 138 292 140 278 C142 262 140 245 138 228 C136 210 130 185 120 175 Z" />
          {/* Right lung */}
          <path d="M232 175 C245 185 252 210 250 245 C248 270 240 288 225 295 C212 300 202 292 200 278 C198 262 200 245 202 228 C204 210 210 185 220 175 Z" />
        </OrganShape>

        {/* LIVER */}
        <OrganShape
          name="Liver"
          data={getOrgan("liver")}
          hovered={hoveredOrgan}
          onHover={setHoveredOrgan}
          onClick={handleClick}
        >
          <path d="M115 308 C115 295 135 288 160 290 C185 292 215 298 225 315 C232 326 228 342 215 348 C198 355 150 352 132 340 C118 330 115 320 115 308 Z" />
        </OrganShape>

        {/* STOMACH */}
        <OrganShape
          name="Stomach"
          data={getOrgan("stomach")}
          hovered={hoveredOrgan}
          onHover={setHoveredOrgan}
          onClick={handleClick}
        >
          <path d="M140 310 C135 318 134 332 140 342 C148 352 165 354 175 348 C185 342 186 328 180 318 C172 308 148 302 140 310 Z" />
        </OrganShape>

        {/* KIDNEYS */}
        <OrganShape
          name="Kidneys"
          data={getOrgan("kidneys")}
          hovered={hoveredOrgan}
          onHover={setHoveredOrgan}
          onClick={handleClick}
        >
          {/* Left kidney */}
          <ellipse cx="130" cy="362" rx="14" ry="22" />
          {/* Right kidney */}
          <ellipse cx="210" cy="362" rx="14" ry="22" />
        </OrganShape>

        {/* ADRENAL GLANDS */}
        <OrganShape
          name="Adrenal"
          data={getOrgan("adrenal")}
          hovered={hoveredOrgan}
          onHover={setHoveredOrgan}
          onClick={handleClick}
        >
          {/* Left adrenal */}
          <ellipse cx="130" cy="342" rx="7" ry="5" transform="rotate(-20 130 342)" />
          {/* Right adrenal */}
          <ellipse cx="210" cy="342" rx="7" ry="5" transform="rotate(20 210 342)" />
        </OrganShape>

        {/* UTERUS */}
        <OrganShape
          name="Uterus"
          data={getOrgan("uterus")}
          hovered={hoveredOrgan}
          onHover={setHoveredOrgan}
          onClick={handleClick}
        >
          {/* Uterus body - pear/inverted triangle shape */}
          <path d="M170 440 C150 438 140 445 138 458 C136 472 145 485 155 490 C162 494 178 494 185 490 C195 485 204 472 202 458 C200 445 190 438 170 440 Z" />
          {/* Fallopian tubes */}
          <path d="M138 455 C120 450 105 455 98 465" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
          <path d="M202 455 C220 450 235 455 242 465" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
        </OrganShape>

        {/* OVARIES */}
        <OrganShape
          name="Ovaries"
          data={getOrgan("ovaries")}
          hovered={hoveredOrgan}
          onHover={setHoveredOrgan}
          onClick={handleClick}
        >
          {/* Left ovary */}
          <ellipse cx="95" cy="468" rx="14" ry="11" />
          {/* Right ovary */}
          <ellipse cx="245" cy="468" rx="14" ry="11" />
        </OrganShape>

        {/* CERVIX */}
        <OrganShape
          name="Cervix"
          data={getOrgan("cervix")}
          hovered={hoveredOrgan}
          onHover={setHoveredOrgan}
          onClick={handleClick}
        >
          <ellipse cx="170" cy="503" rx="12" ry="8" />
          <rect x="164" y="490" width="12" height="14" rx="3" />
        </OrganShape>

        {/* IRON/BLOOD — blood vessels visualization */}
        <OrganShape
          name="Iron/Blood"
          data={getOrgan("iron/blood")}
          hovered={hoveredOrgan}
          onHover={setHoveredOrgan}
          onClick={handleClick}
        >
          {/* Aorta */}
          <path d="M170 225 Q165 280 168 340 Q170 380 170 420" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
          {/* Branches */}
          <path d="M170 260 Q148 270 130 265" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M170 260 Q192 270 210 265" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M170 310 Q145 318 128 315" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <path d="M170 310 Q195 318 212 315" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </OrganShape>

        {/* Organ labels on hover */}
        {organs.map((organ) => {
          if (hoveredOrgan !== organ.organ) return null;
          const pos = ORGAN_LABEL_POS[organ.organ] ?? { x: 170, y: 400 };
          const colors = getColors(organ.status);
          return (
            <g key={organ.organ}>
              <rect x={pos.x - 55} y={pos.y - 14} width="110" height="24" rx="5" fill="#0d1f3c" stroke={colors.fill} strokeWidth="1" opacity="0.95" />
              <text x={pos.x} y={pos.y + 3} textAnchor="middle" fill={colors.fill} fontSize="10" fontWeight="bold" fontFamily="monospace">
                {organ.organ}: {colors.label}
              </text>
            </g>
          );
        })}
      </svg>

      {/* Selected organ detail card */}
      <AnimatePresence>
        {selectedOrgan && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="w-full max-w-sm p-4 rounded-xl border"
            style={{
              backgroundColor: "rgba(13,31,60,0.95)",
              borderColor: getColors(selectedOrgan.status).fill + "60",
              boxShadow: `0 0 20px ${getColors(selectedOrgan.status).glow}30`,
            }}
          >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <span
                  className="w-3 h-3 rounded-full animate-pulse"
                  style={{ backgroundColor: getColors(selectedOrgan.status).fill, boxShadow: `0 0 8px ${getColors(selectedOrgan.status).glow}` }}
                />
                <span className="font-bold text-white text-sm">{selectedOrgan.organ}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono" style={{ color: getColors(selectedOrgan.status).fill }}>
                  {getColors(selectedOrgan.status).label.toUpperCase()}
                </span>
                <button onClick={() => setSelectedOrgan(null)} className="text-gray-500 hover:text-white text-xs ml-2">✕</button>
              </div>
            </div>
            <div className="flex items-center gap-2 mb-2">
              <div className="flex-1 h-1.5 rounded-full bg-white/10">
                <div
                  className="h-full rounded-full transition-all"
                  style={{ width: `${selectedOrgan.score}%`, backgroundColor: getColors(selectedOrgan.status).fill }}
                />
              </div>
              <span className="text-xs font-mono text-white/60">{selectedOrgan.score}/100</span>
            </div>
            <p className="text-xs text-white/70">{selectedOrgan.notes}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

const ORGAN_LABEL_POS: Record<string, { x: number; y: number }> = {
  "Brain/Mental": { x: 170, y: 38 },
  "Thyroid": { x: 170, y: 110 },
  "Heart": { x: 170, y: 195 },
  "Lungs": { x: 170, y: 188 },
  "Liver": { x: 170, y: 280 },
  "Stomach": { x: 165, y: 300 },
  "Kidneys": { x: 170, y: 348 },
  "Adrenal": { x: 170, y: 330 },
  "Iron/Blood": { x: 170, y: 260 },
  "Uterus": { x: 170, y: 425 },
  "Ovaries": { x: 170, y: 452 },
  "Cervix": { x: 170, y: 488 },
};

function OrganShape({
  name,
  data,
  hovered,
  onHover,
  onClick,
  children,
}: {
  name: string;
  data?: OrganStatus;
  hovered: string | null;
  onHover: (n: string | null) => void;
  onClick: (o: OrganStatus) => void;
  children: React.ReactNode;
}) {
  const status = data?.status ?? "default";
  const colors = getColors(status);
  const isHovered = hovered === name;
  const isHighRisk = status === "high_risk";
  const isWarning = status === "warning";

  return (
    <motion.g
      style={{ color: colors.fill, cursor: "pointer" }}
      filter={`url(#glow-${status})`}
      onMouseEnter={() => onHover(name)}
      onMouseLeave={() => onHover(null)}
      onClick={() => data && onClick(data)}
      animate={
        isHighRisk
          ? { opacity: [0.7, 1, 0.7] }
          : isWarning
          ? { opacity: [0.75, 0.95, 0.75] }
          : { opacity: 0.85 }
      }
      transition={{ duration: isHighRisk ? 1.2 : 1.8, repeat: Infinity, ease: "easeInOut" }}
    >
      <g
        fill={colors.fill}
        stroke={colors.fill}
        strokeWidth="0.5"
        opacity={data ? (isHovered ? 1 : 0.85) : 0.22}
        style={{
          filter: isHovered ? `drop-shadow(0 0 12px ${colors.glow})` : undefined,
          transform: isHovered ? "scale(1.04)" : "scale(1)",
          transformOrigin: "center",
          transition: "all 0.2s ease",
        }}
      >
        {children}
      </g>
    </motion.g>
  );
}
