import React, { useState } from "react";
import { useAnalyzeSymptoms } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, Button, ProgressBar } from "@/components/ui";
import { Activity, AlertOctagon, Check, Plus, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

const COMMON_SYMPTOMS = [
  "Fatigue", "Hair Loss", "Irregular Periods", "Mood Changes", 
  "Pelvic Pain", "Weight Gain", "Insomnia", "Anxiety", 
  "Brain Fog", "Heavy Periods", "Acne", "Bloating", "Hot Flashes",
  "Joint Pain", "Headaches", "Nausea"
];

export function SymptomsPage() {
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);
  const { mutate: analyze, data: result, isPending } = useAnalyzeSymptoms();

  const toggleSymptom = (sym: string) => {
    setSelectedSymptoms(prev => 
      prev.includes(sym) ? prev.filter(s => s !== sym) : [...prev, sym]
    );
  };

  const handleAnalyze = () => {
    if (selectedSymptoms.length === 0) return;
    analyze({ data: { symptoms: selectedSymptoms } });
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-4xl font-bold">SYMPTOM ANALYSIS</h1>
        <p className="text-muted-foreground mt-1">Input current physical and mental markers for AI evaluation.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Input Section */}
        <Card className="border-primary/20">
          <CardHeader>
            <CardTitle>SELECT MARKERS</CardTitle>
          </CardHeader>
          <CardContent className="space-y-8">
            <div className="flex flex-wrap gap-3">
              {COMMON_SYMPTOMS.map((sym) => {
                const isSelected = selectedSymptoms.includes(sym);
                return (
                  <button
                    key={sym}
                    onClick={() => toggleSymptom(sym)}
                    className={cn(
                      "px-4 py-2 rounded-full font-display text-sm tracking-wide transition-all duration-300 border flex items-center gap-2",
                      isSelected 
                        ? "bg-primary/20 border-primary text-primary shadow-[0_0_10px_rgba(0,255,255,0.3)]" 
                        : "bg-black/30 border-white/10 text-muted-foreground hover:border-white/30 hover:text-white"
                    )}
                  >
                    {isSelected ? <Check className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
                    {sym}
                  </button>
                );
              })}
            </div>

            <Button 
              size="lg" 
              className="w-full" 
              onClick={handleAnalyze}
              disabled={selectedSymptoms.length === 0 || isPending}
            >
              {isPending ? (
                <><Loader2 className="w-5 h-5 mr-2 animate-spin" /> PROCESSING DATA...</>
              ) : (
                <><Activity className="w-5 h-5 mr-2" /> RUN AI DIAGNOSTIC</>
              )}
            </Button>
          </CardContent>
        </Card>

        {/* Results Section */}
        <Card className="bg-black/40 border-l-4 border-l-accent overflow-hidden relative">
          <div className="absolute right-0 top-0 w-64 h-64 bg-accent/5 rounded-full blur-[80px] pointer-events-none" />
          
          <CardHeader>
            <CardTitle className="text-accent flex items-center gap-2">
              <AlertOctagon className="w-5 h-5" />
              ASSESSMENT RESULTS
            </CardTitle>
          </CardHeader>
          <CardContent>
            <AnimatePresence mode="wait">
              {!result && !isPending && (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="text-center py-12 text-muted-foreground"
                >
                  Awaiting symptom input to generate risk assessment matrix.
                </motion.div>
              )}

              {isPending && (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex flex-col items-center justify-center py-12 space-y-4"
                >
                  <div className="w-full h-1 bg-white/10 rounded overflow-hidden">
                    <motion.div 
                      className="h-full bg-accent"
                      animate={{ x: ['-100%', '100%'] }}
                      transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                    />
                  </div>
                  <p className="font-display tracking-widest text-accent animate-pulse">ANALYZING PATTERNS...</p>
                </motion.div>
              )}

              {result && !isPending && (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-6"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <RiskBar label="Thyroid Risk" value={result.thyroidRisk * 100} />
                    <RiskBar label="PCOS Risk" value={result.pcosRisk * 100} />
                    <RiskBar label="Iron Deficiency" value={result.ironDeficiencyRisk * 100} />
                    {result.postpartumDepressionRisk !== undefined && (
                      <RiskBar label="PPD Risk" value={result.postpartumDepressionRisk * 100} />
                    )}
                  </div>

                  <div className="mt-8">
                    <h4 className="font-display text-sm tracking-widest text-muted-foreground mb-3">AI RECOMMENDATIONS</h4>
                    <ul className="space-y-3">
                      {result.recommendations.map((rec, i) => (
                        <li key={i} className="flex items-start gap-3 bg-white/5 p-3 rounded-lg border border-white/5">
                          <Check className="w-5 h-5 text-accent shrink-0" />
                          <span className="text-sm text-white/90">{rec}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </CardContent>
        </Card>

      </div>
    </div>
  );
}

function RiskBar({ label, value }: { label: string, value: number }) {
  const color = value > 70 ? 'bg-destructive' : value > 30 ? 'bg-status-warning' : 'bg-status-healthy';
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-xs font-display tracking-widest">
        <span className="text-muted-foreground">{label}</span>
        <span className={cn(
           value > 70 ? 'text-destructive' : value > 30 ? 'text-status-warning' : 'text-status-healthy'
        )}>{value.toFixed(0)}%</span>
      </div>
      <ProgressBar value={value} colorClass={color} />
    </div>
  );
}
