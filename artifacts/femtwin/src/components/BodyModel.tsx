import React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import type { OrganStatus } from "@workspace/api-client-react";

interface BodyModelProps {
  organs?: OrganStatus[];
  onOrganClick?: (organ: OrganStatus) => void;
}

const getStatusColor = (status?: string) => {
  switch (status) {
    case "healthy": return "var(--color-status-healthy)";
    case "warning": return "var(--color-status-warning)";
    case "high_risk": return "var(--color-status-risk)";
    default: return "hsl(var(--muted))";
  }
};

export function BodyModel({ organs = [], onOrganClick }: BodyModelProps) {
  const getOrganData = (name: string) => organs.find((o) => o.organ.toLowerCase() === name.toLowerCase());

  // An abstract, highly stylized SVG representation of a female upper body/torso
  return (
    <div className="relative w-full max-w-md mx-auto aspect-[3/4] drop-shadow-[0_0_30px_rgba(0,255,255,0.1)]">
      <svg viewBox="0 0 400 600" className="w-full h-full" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="8" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* Outer Silhouette */}
        <path
          d="M200 40 C170 40 160 70 160 90 C160 110 170 130 180 140 C160 150 130 160 110 180 C80 210 70 260 70 320 C70 400 100 450 120 500 C130 520 140 550 150 600 L250 600 C260 550 270 520 280 500 C300 450 330 400 330 320 C330 260 320 210 290 180 C270 160 240 150 220 140 C230 130 240 110 240 90 C240 70 230 40 200 40 Z"
          className="stroke-primary/30 fill-primary/5"
          strokeWidth="2"
          strokeDasharray="4 4"
        />
        
        <path
          d="M200 40 C170 40 160 70 160 90 C160 110 170 130 180 140 C160 150 130 160 110 180 C80 210 70 260 70 320 C70 400 100 450 120 500 C130 520 140 550 150 600 L250 600 C260 550 270 520 280 500 C300 450 330 400 330 320 C330 260 320 210 290 180 C270 160 240 150 220 140 C230 130 240 110 240 90 C240 70 230 40 200 40 Z"
          className="stroke-primary/10"
          strokeWidth="1"
        />

        {/* Brain */}
        <OrganPath 
          name="Brain"
          d="M200 50 C180 50 175 65 175 75 C175 85 185 95 200 95 C215 95 225 85 225 75 C225 65 220 50 200 50 Z"
          data={getOrganData("brain")}
          onClick={onOrganClick}
        />

        {/* Thyroid */}
        <OrganPath 
          name="Thyroid"
          d="M190 130 C190 125 195 120 200 120 C205 120 210 125 210 130 C210 135 205 140 200 140 C195 140 190 135 190 130 Z"
          data={getOrganData("thyroid")}
          onClick={onOrganClick}
        />

        {/* Heart/Lungs area (general) */}
        <OrganPath 
          name="Heart"
          d="M195 180 C180 180 170 190 170 205 C170 220 195 240 200 245 C205 240 230 220 230 205 C230 190 220 180 205 180 C200 180 195 185 195 180 Z"
          data={getOrganData("heart")}
          onClick={onOrganClick}
        />

        {/* Liver/Metabolic */}
        <OrganPath 
          name="Liver"
          d="M170 260 C170 250 190 250 210 260 C230 270 240 290 220 300 C200 310 170 300 170 260 Z"
          data={getOrganData("liver")}
          onClick={onOrganClick}
        />

        {/* Uterus */}
        <OrganPath 
          name="Uterus"
          d="M185 360 C175 350 185 340 200 340 C215 340 225 350 215 360 C210 380 190 380 185 360 Z"
          data={getOrganData("uterus")}
          onClick={onOrganClick}
        />

        {/* Ovaries */}
        <OrganPath 
          name="Ovaries"
          d="M165 350 C160 345 160 355 165 360 C170 365 175 355 165 350 Z M235 350 C240 345 240 355 235 360 C230 365 225 355 235 350 Z"
          data={getOrganData("ovaries")}
          onClick={onOrganClick}
        />

        {/* Cervix */}
        <OrganPath 
          name="Cervix"
          d="M195 385 C190 385 195 395 200 395 C205 395 210 385 205 385 Z"
          data={getOrganData("cervix")}
          onClick={onOrganClick}
        />

      </svg>
    </div>
  );
}

function OrganPath({ d, data, name, onClick }: { d: string, data?: OrganStatus, name: string, onClick?: (o: OrganStatus) => void }) {
  const color = getStatusColor(data?.status);
  
  return (
    <motion.path
      d={d}
      fill={color}
      stroke="#fff"
      strokeWidth="1"
      filter="url(#glow)"
      className={cn("cursor-pointer transition-all duration-300 hover:opacity-100", data ? "opacity-90" : "opacity-30")}
      animate={
        data?.status === "high_risk" 
          ? { opacity: [0.6, 1, 0.6], scale: [0.98, 1.02, 0.98] } 
          : data?.status === "warning"
          ? { opacity: [0.7, 0.9, 0.7] }
          : { opacity: 0.8 }
      }
      transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
      onClick={() => data && onClick?.(data)}
      whileHover={{ scale: 1.1, opacity: 1 }}
    />
  );
}
