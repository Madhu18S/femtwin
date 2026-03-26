import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AlertTriangle, Info, Sparkles } from "lucide-react";

interface AcneZone {
  id: string;
  label: string;
  x: number;
  y: number;
  rx: number;
  ry: number;
  causes: string[];
  suggestions: string[];
  severity: "hormonal" | "dietary" | "stress" | "hygiene";
}

const FACE_ZONES: AcneZone[] = [
  {
    id: "forehead",
    label: "Forehead",
    x: 170, y: 75, rx: 48, ry: 22,
    causes: ["Digestive issues", "Stress & cortisol spikes", "Oily hair products touching skin", "Irregular sleep patterns"],
    suggestions: ["Improve gut health with probiotics", "Keep hair off face", "Drink 8+ glasses of water daily", "Regulate sleep schedule"],
    severity: "dietary",
  },
  {
    id: "temples",
    label: "Temples",
    x: 130, y: 90, rx: 20, ry: 15,
    causes: ["Gallbladder issues", "High-fat diet", "Phone touching face"],
    suggestions: ["Reduce processed fats", "Sanitize phone regularly", "Wipe temples after workout"],
    severity: "dietary",
  },
  {
    id: "temples-r",
    label: "Temples",
    x: 210, y: 90, rx: 20, ry: 15,
    causes: ["Gallbladder issues", "High-fat diet", "Phone touching face"],
    suggestions: ["Reduce processed fats", "Sanitize phone regularly", "Wipe temples after workout"],
    severity: "dietary",
  },
  {
    id: "nose",
    label: "Nose (T-zone)",
    x: 170, y: 145, rx: 18, ry: 20,
    causes: ["Enlarged pores", "Excess sebum production", "Cardiovascular strain", "Poor circulation"],
    suggestions: ["Use non-comedogenic products", "Clay mask 1x/week", "Regular gentle cleansing", "Check blood pressure"],
    severity: "hygiene",
  },
  {
    id: "cheeks-l",
    label: "Left Cheek",
    x: 118, y: 145, rx: 24, ry: 30,
    causes: ["Respiratory issues", "Allergies", "Dirty pillowcase", "Phone touching skin", "Digestive slowdown"],
    suggestions: ["Change pillowcase every 2-3 days", "Clean phone screen daily", "Check for food sensitivities", "Reduce dairy intake"],
    severity: "hygiene",
  },
  {
    id: "cheeks-r",
    label: "Right Cheek",
    x: 222, y: 145, rx: 24, ry: 30,
    causes: ["Liver overload", "Stomach issues", "Dirty pillowcase", "Dietary imbalance"],
    suggestions: ["Reduce sugar intake", "Eat leafy greens", "Support liver with lemon water", "Change pillowcase regularly"],
    severity: "dietary",
  },
  {
    id: "chin",
    label: "Chin & Jawline",
    x: 170, y: 198, rx: 35, ry: 18,
    causes: ["Hormonal fluctuations (estrogen/testosterone)", "Menstrual cycle changes", "PCOS indicator", "Stress hormones", "Dietary triggers"],
    suggestions: ["Track acne with menstrual cycle", "Consult gynecologist if cyclical", "Reduce refined sugar", "Manage stress with mindfulness", "Consider hormonal testing"],
    severity: "hormonal",
  },
  {
    id: "between-brows",
    label: "Between Brows",
    x: 170, y: 102, rx: 18, ry: 12,
    causes: ["Liver stress", "Alcohol consumption", "High fat diet", "Lactose intolerance"],
    suggestions: ["Reduce alcohol", "Limit dairy", "Eat more fiber", "Support liver detox"],
    severity: "dietary",
  },
];

const BODY_ZONES: AcneZone[] = [
  {
    id: "back",
    label: "Back / Bacne",
    x: 170, y: 280, rx: 60, ry: 80,
    causes: ["Hormonal imbalance (androgens)", "Sweat + friction from clothing", "PCOS-related androgen excess", "Dietary triggers (high GI foods)", "Poor ventilation in clothing"],
    suggestions: ["Shower immediately after sweating", "Wear breathable fabrics", "Use salicylic acid body wash", "Check testosterone/androgen levels", "Consult dermatologist for recurring cases"],
    severity: "hormonal",
  },
  {
    id: "chest",
    label: "Chest",
    x: 170, y: 200, rx: 45, ry: 35,
    causes: ["Hormonal changes", "Sweat and friction", "Tight bras/clothing", "Laundry detergent sensitivity"],
    suggestions: ["Use fragrance-free detergent", "Wear loose breathable tops", "Shower after workouts", "Check for hormone imbalance"],
    severity: "hormonal",
  },
  {
    id: "shoulders",
    label: "Shoulders",
    x: 170, y: 160, rx: 65, ry: 22,
    causes: ["Backpack friction", "Post-workout sweat", "Androgen excess", "Keratosis pilaris (not acne)"],
    suggestions: ["Shower post-workout", "Exfoliate weekly", "Use SPF on shoulders outdoors", "Wear breathable fabrics"],
    severity: "hygiene",
  },
];

const SEVERITY_INFO = {
  hormonal: { label: "Hormonal", color: "#e91e63", bg: "rgba(233,30,99,0.15)", icon: "🔴" },
  dietary: { label: "Diet-Related", color: "#ff9800", bg: "rgba(255,152,0,0.15)", icon: "🟡" },
  stress: { label: "Stress-Related", color: "#9c27b0", bg: "rgba(156,39,176,0.15)", icon: "🟣" },
  hygiene: { label: "Hygiene / External", color: "#2196f3", bg: "rgba(33,150,243,0.15)", icon: "🔵" },
};

export function AcneMapPage() {
  const [activeZone, setActiveZone] = useState<AcneZone | null>(null);
  const [view, setView] = useState<"face" | "body">("face");
  const [marked, setMarked] = useState<Set<string>>(new Set());

  const zones = view === "face" ? FACE_ZONES : BODY_ZONES;

  const toggleMark = (id: string) => {
    setMarked((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const markedZones = zones.filter((z) => marked.has(z.id));
  const hormonalCount = markedZones.filter((z) => z.severity === "hormonal").length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white tracking-wide flex items-center gap-3">
          <Sparkles className="w-7 h-7 text-pink-400" />
          Skin & Acne Body Map
        </h1>
        <p className="text-white/60 mt-1">Click where you get breakouts to understand potential underlying causes</p>
      </div>

      {hormonalCount >= 2 && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-start gap-3 p-4 rounded-xl border"
          style={{ borderColor: "rgba(233,30,99,0.4)", backgroundColor: "rgba(233,30,99,0.1)" }}
        >
          <AlertTriangle className="w-5 h-5 text-pink-400 mt-0.5 shrink-0" />
          <div>
            <p className="text-pink-300 font-semibold text-sm">Hormonal Pattern Detected</p>
            <p className="text-white/60 text-sm mt-1">
              Multiple hormonal acne zones marked. This pattern is common with PCOS, hormonal imbalance, or cyclical hormonal changes. Consider discussing with your gynecologist.
            </p>
          </div>
        </motion.div>
      )}

      {/* View toggle */}
      <div className="flex gap-2">
        {(["face", "body"] as const).map((v) => (
          <button
            key={v}
            onClick={() => { setView(v); setActiveZone(null); }}
            className="px-5 py-2 rounded-xl text-sm font-semibold transition-all capitalize"
            style={{
              backgroundColor: view === v ? "rgba(0,188,212,0.2)" : "rgba(255,255,255,0.05)",
              borderWidth: 1,
              borderColor: view === v ? "rgba(0,188,212,0.5)" : "rgba(255,255,255,0.1)",
              color: view === v ? "#4fc3f7" : "rgba(255,255,255,0.6)",
            }}
          >
            {v === "face" ? "😊 Face Map" : "🧍 Body Map"}
          </button>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* SVG Map */}
        <div className="p-4 rounded-2xl border border-white/10 bg-card/40">
          <p className="text-white/50 text-xs text-center mb-3 font-mono">TAP ZONES TO MARK BREAKOUTS</p>
          <svg
            viewBox={view === "face" ? "80 40 180 200" : "90 130 170 250"}
            className="w-full"
            xmlns="http://www.w3.org/2000/svg"
          >
            {view === "face" ? (
              <>
                {/* Face outline */}
                <ellipse cx="170" cy="145" rx="75" ry="100" fill="rgba(79,195,247,0.06)" stroke="#4fc3f7" strokeWidth="1.5" />
                {/* Hair */}
                <ellipse cx="170" cy="60" rx="72" ry="30" fill="rgba(79,195,247,0.08)" />
                {/* Eyes */}
                <ellipse cx="148" cy="120" rx="10" ry="6" fill="rgba(79,195,247,0.15)" stroke="#4fc3f7" strokeWidth="0.8" />
                <ellipse cx="192" cy="120" rx="10" ry="6" fill="rgba(79,195,247,0.15)" stroke="#4fc3f7" strokeWidth="0.8" />
                {/* Nose */}
                <path d="M165 135 Q170 148 175 135" stroke="#4fc3f7" strokeWidth="1.2" fill="none" opacity="0.5" />
                {/* Mouth */}
                <path d="M152 170 Q170 182 188 170" stroke="#4fc3f7" strokeWidth="1.2" fill="none" opacity="0.5" />
                {/* Eyebrows */}
                <path d="M138 110 Q148 106 158 110" stroke="#4fc3f7" strokeWidth="1.5" fill="none" opacity="0.4" />
                <path d="M182 110 Q192 106 202 110" stroke="#4fc3f7" strokeWidth="1.5" fill="none" opacity="0.4" />
              </>
            ) : (
              <>
                {/* Body outline */}
                <path d="M110 155 Q125 148 170 148 Q215 148 230 155 L245 230 L248 380 L170 380 L92 380 L95 230 Z" fill="rgba(79,195,247,0.06)" stroke="#4fc3f7" strokeWidth="1.5" />
                <ellipse cx="170" cy="148" rx="40" ry="15" fill="rgba(79,195,247,0.08)" />
              </>
            )}

            {/* Zones */}
            {zones.map((zone) => {
              const isMarked = marked.has(zone.id);
              const isActive = activeZone?.id === zone.id;
              const sev = SEVERITY_INFO[zone.severity];
              return (
                <g key={zone.id}>
                  <ellipse
                    cx={zone.x}
                    cy={zone.y}
                    rx={zone.rx}
                    ry={zone.ry}
                    fill={isMarked ? sev.bg : "rgba(255,255,255,0.04)"}
                    stroke={isMarked ? sev.color : isActive ? "#4fc3f7" : "rgba(79,195,247,0.3)"}
                    strokeWidth={isActive || isMarked ? 2 : 1}
                    style={{ cursor: "pointer", transition: "all 0.2s" }}
                    onClick={() => { toggleMark(zone.id); setActiveZone(isActive ? null : zone); }}
                  />
                  {isMarked && (
                    <text x={zone.x} y={zone.y + 4} textAnchor="middle" fill={sev.color} fontSize="10" fontWeight="bold" style={{ pointerEvents: "none" }}>
                      {sev.icon}
                    </text>
                  )}
                  <text x={zone.x} y={zone.ry < 15 ? zone.y - zone.ry - 4 : zone.y + zone.ry + 12} textAnchor="middle" fill="rgba(79,195,247,0.6)" fontSize="7.5" style={{ pointerEvents: "none" }}>
                    {zone.id.includes("-r") ? "" : zone.label}
                  </text>
                </g>
              );
            })}
          </svg>

          {/* Legend */}
          <div className="grid grid-cols-2 gap-2 mt-3">
            {Object.entries(SEVERITY_INFO).map(([key, val]) => (
              <div key={key} className="flex items-center gap-2 text-xs">
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: val.color }} />
                <span className="text-white/50">{val.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Info panel */}
        <div className="space-y-4">
          <AnimatePresence mode="wait">
            {activeZone ? (
              <motion.div
                key={activeZone.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="p-5 rounded-2xl border space-y-4"
                style={{
                  borderColor: SEVERITY_INFO[activeZone.severity].color + "50",
                  backgroundColor: SEVERITY_INFO[activeZone.severity].bg,
                }}
              >
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{SEVERITY_INFO[activeZone.severity].icon}</span>
                  <div>
                    <h3 className="text-white font-bold text-lg">{activeZone.label}</h3>
                    <span className="text-xs px-2 py-0.5 rounded-full" style={{ backgroundColor: SEVERITY_INFO[activeZone.severity].color + "30", color: SEVERITY_INFO[activeZone.severity].color }}>
                      {SEVERITY_INFO[activeZone.severity].label}
                    </span>
                  </div>
                </div>

                <div>
                  <p className="text-white/70 text-xs font-semibold uppercase tracking-wider mb-2">Possible Causes</p>
                  <ul className="space-y-1.5">
                    {activeZone.causes.map((c) => (
                      <li key={c} className="flex items-start gap-2 text-sm text-white/80">
                        <span className="text-pink-400 mt-0.5 shrink-0">•</span>
                        {c}
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <p className="text-white/70 text-xs font-semibold uppercase tracking-wider mb-2">Suggestions</p>
                  <ul className="space-y-1.5">
                    {activeZone.suggestions.map((s) => (
                      <li key={s} className="flex items-start gap-2 text-sm text-white/80">
                        <span className="text-cyan-400 mt-0.5 shrink-0">✓</span>
                        {s}
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="placeholder"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="p-6 rounded-2xl border border-white/10 bg-white/5 flex flex-col items-center justify-center gap-3 h-64"
              >
                <Info className="w-8 h-8 text-white/30" />
                <p className="text-white/40 text-sm text-center">Tap any zone on the map to see potential causes and suggestions</p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Marked zones summary */}
          {markedZones.length > 0 && (
            <div className="p-4 rounded-xl border border-white/10 bg-card/40">
              <p className="text-white/60 text-xs font-semibold uppercase tracking-wider mb-3">Your Marked Zones ({markedZones.length})</p>
              <div className="flex flex-wrap gap-2">
                {markedZones.map((z) => {
                  const sev = SEVERITY_INFO[z.severity];
                  return (
                    <span key={z.id} className="px-3 py-1 rounded-full text-xs font-medium" style={{ backgroundColor: sev.bg, color: sev.color, border: `1px solid ${sev.color}40` }}>
                      {sev.icon} {z.label}
                    </span>
                  );
                })}
              </div>
            </div>
          )}

          {/* Teen tip */}
          <div className="p-4 rounded-xl border border-yellow-500/20 bg-yellow-500/5">
            <p className="text-yellow-400 text-xs font-semibold mb-2">💡 For Teens</p>
            <p className="text-white/60 text-xs leading-relaxed">
              Breakouts during puberty are normal — rising estrogen and progesterone increase oil production. Chin/jawline acne often follows your period cycle. Track your skin with your cycle to see patterns. If back and jaw acne are both persistent, mention it to a doctor as it can be an early PCOS sign.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
