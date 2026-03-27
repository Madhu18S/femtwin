import React from "react";
import { useGetPostpartumStatus } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, ProgressBar } from "@/components/ui";
import { Activity, Baby, Info } from "lucide-react";
import { CircularProgressbar, buildStyles } from 'react-circular-progressbar';

export function PostpartumPage() {
  const { data, isLoading } = useGetPostpartumStatus();

  if (isLoading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <Activity className="w-8 h-8 text-primary animate-pulse" />
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-700">
      <div>
        <h1 className="text-4xl font-bold flex items-center gap-3">
          <Baby className="w-10 h-10 text-secondary" /> 
          POSTPARTUM TRACKER
        </h1>
        <p className="text-muted-foreground mt-1">Week {data.weeksPostpartum || '?'} recovery monitoring metrics.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="col-span-1 flex flex-col items-center justify-center py-8 border-secondary/30">
          <CardHeader className="w-full text-center pb-0">
            <CardTitle className="text-muted-foreground text-sm tracking-[0.2em] text-secondary">RECOVERY SCORE</CardTitle>
          </CardHeader>
          <CardContent className="w-full max-w-[200px] pt-6 relative">
            <CircularProgressbar
              value={data.recoveryScore}
              text={`${data.recoveryScore}%`}
              styles={buildStyles({
                pathColor: `hsl(var(--secondary))`,
                textColor: '#fff',
                trailColor: 'rgba(255,255,255,0.05)',
              })}
            />
          </CardContent>
        </Card>

        <Card className="col-span-1 md:col-span-2">
          <CardHeader>
            <CardTitle>VITAL METRICS</CardTitle>
          </CardHeader>
          <CardContent className="space-y-8">
            <div className="space-y-2">
              <div className="flex justify-between text-sm uppercase tracking-wider font-display">
                <span className="text-muted-foreground">Thyroid Stability Index</span>
                <span className="text-white">{data.thyroidStabilityIndex}/100</span>
              </div>
              <ProgressBar 
                value={data.thyroidStabilityIndex} 
                colorClass={data.thyroidStabilityIndex > 70 ? 'bg-status-healthy' : 'bg-status-warning'} 
              />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-sm uppercase tracking-wider font-display">
                <span className="text-muted-foreground">Iron Deficiency Risk</span>
                <span className="text-white">{(data.ironDeficiencyRisk * 100).toFixed(0)}%</span>
              </div>
              <ProgressBar 
                value={data.ironDeficiencyRisk * 100} 
                colorClass={data.ironDeficiencyRisk > 0.6 ? 'bg-destructive' : 'bg-status-healthy'} 
              />
            </div>

            <div className="grid grid-cols-2 gap-4 pt-4 border-t border-white/10">
              <div className="bg-black/30 p-4 rounded-xl border border-white/5">
                <p className="text-xs text-muted-foreground font-display tracking-widest mb-1">HORMONAL BALANCE</p>
                <p className="text-lg font-semibold uppercase text-white">{data.hormonalBalance}</p>
              </div>
              <div className="bg-black/30 p-4 rounded-xl border border-white/5">
                <p className="text-xs text-muted-foreground font-display tracking-widest mb-1">MENTAL HEALTH</p>
                <p className="text-lg font-semibold uppercase text-white">{data.mentalHealthStatus}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>RECOVERY PROTOCOLS</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {(data?.recommendations ?? []).map((rec, i) => (
              <li key={i} className="flex items-start gap-3 bg-white/5 p-4 rounded-xl">
                <Info className="w-5 h-5 text-secondary shrink-0 mt-0.5" />
                <span className="text-sm text-white/90 leading-relaxed">{rec}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
