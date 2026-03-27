import React from "react";
import { useGetHealthScore, useGetPredictedConditions, useGetDigitalTwin } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, ProgressBar, Button } from "@/components/ui";
import { CircularProgressbar, buildStyles } from 'react-circular-progressbar';
import 'react-circular-progressbar/dist/styles.css';
import { Shield, AlertTriangle, CheckCircle, Activity, ChevronRight } from "lucide-react";
import { Link } from "wouter";

type Condition = {
  name: string;
  severity: string;
  probability: number;
  recommendation: string;
};

export function Dashboard() {
  const { data: scoreData, isLoading: scoreLoading } = useGetHealthScore();
  const { data: conditionsResponse, isLoading: condLoading } = useGetPredictedConditions();
  const { data: twinData, isLoading: twinLoading } = useGetDigitalTwin();

  // Safely extract array regardless of response shape, cast away 'never'
  const raw = conditionsResponse as Condition[] | { conditions: Condition[] } | null | undefined;
  const conditionsData: Condition[] = Array.isArray(raw)
    ? raw
    : (raw as { conditions: Condition[] } | null)?.conditions ?? [];

  if (scoreLoading || condLoading || twinLoading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <div className="relative w-24 h-24 flex items-center justify-center">
          <div className="absolute inset-0 border-t-2 border-primary rounded-full animate-spin"></div>
          <Activity className="w-8 h-8 text-primary animate-pulse" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in zoom-in duration-700">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl md:text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-white/50">
            HEALTH OVERVIEW
          </h1>
          <p className="text-muted-foreground mt-2 font-display text-lg">System analysis complete. Anomalies detected.</p>
        </div>
        <Link href="/symptoms">
          <Button variant="default" className="w-full md:w-auto">
            Log New Symptoms <ChevronRight className="w-4 h-4 ml-2" />
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Main Score Gauge */}
        <Card className="lg:col-span-1 flex flex-col items-center justify-center py-8">
          <CardHeader className="w-full text-center pb-0">
            <CardTitle className="text-muted-foreground text-sm tracking-[0.2em]">FEMALE HEALTH SCORE</CardTitle>
          </CardHeader>
          <CardContent className="w-full max-w-[240px] pt-6 relative">
            <div className="absolute inset-0 bg-primary/10 blur-[50px] rounded-full" />
            <CircularProgressbar
              value={scoreData?.overall || 0}
              text={`${scoreData?.overall || 0}`}
              styles={buildStyles({
                pathColor: `hsl(var(--primary))`,
                textColor: '#fff',
                trailColor: 'rgba(255,255,255,0.05)',
              })}
            />
          </CardContent>
        </Card>

        {/* System Breakdown */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>SYSTEM BREAKDOWN</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-6">
            <SystemMetric label="Hormonal Health" value={scoreData?.hormonalHealth} />
            <SystemMetric label="Thyroid Health" value={scoreData?.thyroidHealth} />
            <SystemMetric label="Reproductive" value={scoreData?.reproductiveHealth} />
            <SystemMetric label="Metabolic" value={scoreData?.metabolicHealth} />
            <SystemMetric label="Mental Wellbeing" value={scoreData?.mentalWellbeing} />
            <SystemMetric label="Cervical Health" value={scoreData?.cervicalHealth} />
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Predicted Conditions */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="w-5 h-5 text-accent" />
              PREDICTED CONDITIONS
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {!conditionsData.length ? (
              <p className="text-muted-foreground italic">No immediate risks detected.</p>
            ) : (
              conditionsData.map((cond: Condition, i: number) => (
                <div key={i} className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="font-medium text-white">{cond.name}</span>
                    <span className={
                      cond.severity === 'high' ? 'text-destructive' :
                      cond.severity === 'moderate' ? 'text-status-warning' : 'text-primary'
                    }>
                      {(cond.probability * 100).toFixed(0)}%
                    </span>
                  </div>
                  <ProgressBar 
                    value={cond.probability * 100} 
                    colorClass={
                      cond.severity === 'high' ? 'bg-destructive' :
                      cond.severity === 'moderate' ? 'bg-status-warning' : 'bg-primary'
                    }
                  />
                  <p className="text-xs text-muted-foreground">{cond.recommendation}</p>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        {/* Quick Twin Status */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>ORGAN STATUS</CardTitle>
            <Link href="/twin">
              <Button variant="ghost" size="sm" className="text-primary hover:text-primary-foreground">
                View 3D Twin
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {(twinData?.organs ?? []).map((organ, i) => (
                <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-white/5 border border-white/5 hover:bg-white/10 transition-colors">
                  <div className="flex items-center gap-3">
                    {organ.status === 'healthy' && <CheckCircle className="w-5 h-5 text-status-healthy" />}
                    {organ.status === 'warning' && <AlertTriangle className="w-5 h-5 text-status-warning" />}
                    {organ.status === 'high_risk' && <AlertTriangle className="w-5 h-5 text-destructive" />}
                    <span className="font-medium capitalize">{organ.organ}</span>
                  </div>
                  <div className="text-sm font-display tracking-widest text-muted-foreground">
                    SCORE: <span className="text-white">{organ.score}</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

    </div>
  );
}

function SystemMetric({ label, value = 0 }: { label: string, value?: number }) {
  const color = value > 80 ? 'bg-status-healthy' : value > 50 ? 'bg-status-warning' : 'bg-destructive';
  return (
    <div className="space-y-2">
      <div className="flex justify-between text-sm uppercase tracking-wider font-display">
        <span className="text-muted-foreground">{label}</span>
        <span className="text-white">{value}/100</span>
      </div>
      <ProgressBar value={value} colorClass={color} />
    </div>
  );
}