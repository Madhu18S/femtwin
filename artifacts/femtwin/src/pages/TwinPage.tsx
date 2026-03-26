import React, { useState } from "react";
import { useGetDigitalTwin } from "@workspace/api-client-react";
import { BodyModel } from "@/components/BodyModel";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui";
import { Activity, Info } from "lucide-react";
import type { OrganStatus } from "@workspace/api-client-react";
import { motion, AnimatePresence } from "framer-motion";

export function TwinPage() {
  const { data, isLoading } = useGetDigitalTwin();
  const [selectedOrgan, setSelectedOrgan] = useState<OrganStatus | null>(null);

  if (isLoading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <Activity className="w-8 h-8 text-primary animate-pulse" />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-700 h-full flex flex-col">
      <div>
        <h1 className="text-4xl font-bold">DIGITAL TWIN</h1>
        <p className="text-muted-foreground mt-1">Interactive anatomical status visualization.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 flex-1">
        <Card className="lg:col-span-2 flex items-center justify-center p-8 bg-black/40 border-primary/20 shadow-[inset_0_0_100px_rgba(0,0,0,0.8)] relative overflow-hidden">
          {/* Scanning line effect */}
          <div className="absolute inset-0 pointer-events-none">
            <motion.div 
              className="w-full h-1 bg-primary/50 shadow-[0_0_20px_rgba(0,255,255,1)]"
              animate={{ y: ['-10%', '110%'] }}
              transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
            />
          </div>
          
          <BodyModel organs={data?.organs} onOrganClick={setSelectedOrgan} />
        </Card>

        <div className="space-y-6 flex flex-col">
          <Card className="flex-1 bg-gradient-to-b from-card/80 to-transparent border-t-4 border-t-primary/50">
            <CardHeader>
              <CardTitle>ORGAN TELEMETRY</CardTitle>
            </CardHeader>
            <CardContent>
              <AnimatePresence mode="wait">
                {selectedOrgan ? (
                  <motion.div
                    key={selectedOrgan.organ}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="space-y-4"
                  >
                    <div className="pb-4 border-b border-white/10">
                      <h3 className="text-2xl font-display font-bold text-primary uppercase tracking-widest mb-1">
                        {selectedOrgan.organ}
                      </h3>
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-muted-foreground">STATUS:</span>
                        <span className={`text-sm font-bold uppercase ${
                          selectedOrgan.status === 'healthy' ? 'text-status-healthy' :
                          selectedOrgan.status === 'warning' ? 'text-status-warning' : 'text-destructive'
                        }`}>
                          {selectedOrgan.status.replace('_', ' ')}
                        </span>
                      </div>
                    </div>
                    
                    <div>
                      <div className="flex justify-between text-sm mb-2 text-muted-foreground">
                        <span>Integrity Score</span>
                        <span className="text-white">{selectedOrgan.score}/100</span>
                      </div>
                      <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                        <motion.div 
                          initial={{ width: 0 }}
                          animate={{ width: `${selectedOrgan.score}%` }}
                          className={`h-full ${
                            selectedOrgan.score > 80 ? 'bg-status-healthy' :
                            selectedOrgan.score > 50 ? 'bg-status-warning' : 'bg-destructive'
                          }`}
                        />
                      </div>
                    </div>

                    <div className="bg-white/5 p-4 rounded-xl border border-white/5 mt-6">
                      <div className="flex items-start gap-3">
                        <Info className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                        <p className="text-sm leading-relaxed text-white/80">
                          {selectedOrgan.notes || "System operating within normal parameters. No significant anomalies detected in recent scans."}
                        </p>
                      </div>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="h-full flex flex-col items-center justify-center text-center p-8 text-muted-foreground space-y-4"
                  >
                    <Activity className="w-12 h-12 text-primary/30" />
                    <p>Select an organ on the digital twin to view detailed telemetry and health status.</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
