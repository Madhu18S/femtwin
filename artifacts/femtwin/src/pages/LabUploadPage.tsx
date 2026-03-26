import React, { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Upload, FileText, CheckCircle, AlertTriangle, XCircle, Loader2, FlaskConical } from "lucide-react";

interface LabValue {
  marker: string;
  value: string;
  unit?: string;
  status: "normal" | "low" | "high" | "unknown";
}

interface LabResult {
  filename: string;
  extractedValues: LabValue[];
  summary: string;
  recommendations: string[];
}

const STATUS_ICON: Record<string, React.ReactNode> = {
  normal: <CheckCircle className="w-4 h-4 text-green-400" />,
  low: <AlertTriangle className="w-4 h-4 text-orange-400" />,
  high: <XCircle className="w-4 h-4 text-red-400" />,
  unknown: <AlertTriangle className="w-4 h-4 text-gray-400" />,
};

const STATUS_COLOR: Record<string, string> = {
  normal: "text-green-400",
  low: "text-orange-400",
  high: "text-red-400",
  unknown: "text-gray-400",
};

export function LabUploadPage() {
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [result, setResult] = useState<LabResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = async (file: File) => {
    setError(null);
    setResult(null);
    setIsUploading(true);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch("/api/upload/lab-report", {
        method: "POST",
        credentials: "include",
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`Upload failed: ${response.statusText}`);
      }

      const data: LabResult = await response.json();
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed. Please try again.");
    } finally {
      setIsUploading(false);
    }
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  const onFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
    e.target.value = "";
  };

  const normalCount = result?.extractedValues.filter((v) => v.status === "normal").length ?? 0;
  const abnormalCount = result?.extractedValues.filter((v) => v.status !== "normal" && v.status !== "unknown").length ?? 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white tracking-wide flex items-center gap-3">
          <FlaskConical className="w-7 h-7 text-cyan-400" />
          Lab Report Analysis
        </h1>
        <p className="text-white/60 mt-1">Upload your blood test or lab report for AI-powered analysis</p>
      </div>

      {/* Upload area */}
      <motion.div
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={onDrop}
        onClick={() => inputRef.current?.click()}
        animate={{ borderColor: isDragging ? "rgba(0,188,212,0.8)" : "rgba(255,255,255,0.1)" }}
        className="relative cursor-pointer rounded-2xl border-2 border-dashed p-12 flex flex-col items-center gap-4 transition-all"
        style={{ backgroundColor: isDragging ? "rgba(0,188,212,0.08)" : "rgba(255,255,255,0.03)" }}
      >
        <input ref={inputRef} type="file" accept=".pdf,.txt,.csv,.png,.jpg,.jpeg" className="hidden" onChange={onFileSelect} />

        {isUploading ? (
          <Loader2 className="w-12 h-12 text-cyan-400 animate-spin" />
        ) : (
          <motion.div
            animate={{ y: [0, -5, 0] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          >
            <Upload className="w-12 h-12 text-cyan-400" />
          </motion.div>
        )}

        <div className="text-center">
          <p className="text-white font-semibold text-lg">
            {isUploading ? "Analyzing your lab report..." : "Drop your lab report here"}
          </p>
          <p className="text-white/50 text-sm mt-1">
            Supported: PDF, TXT, CSV, JPG, PNG · Max 10MB
          </p>
        </div>

        {!isUploading && (
          <div className="px-6 py-2 rounded-xl bg-cyan-400/10 border border-cyan-400/30 text-cyan-400 text-sm font-semibold">
            Browse Files
          </div>
        )}
      </motion.div>

      {/* Supported markers */}
      <div className="p-4 rounded-xl border border-white/10 bg-card/40">
        <p className="text-white/60 text-xs font-semibold uppercase tracking-wider mb-3">Automatically Detected Markers</p>
        <div className="flex flex-wrap gap-2">
          {["TSH", "T3", "T4", "Hemoglobin", "Ferritin", "Estrogen (E2)", "Progesterone", "LH", "FSH", "Cortisol", "Vitamin D", "Glucose"].map((m) => (
            <span key={m} className="px-2 py-1 rounded-full bg-white/5 border border-white/10 text-white/60 text-xs">{m}</span>
          ))}
        </div>
        <p className="text-white/30 text-xs mt-3">💡 For best results, upload a TXT or CSV export of your lab report with clearly labeled values</p>
      </div>

      {/* Error */}
      {error && (
        <div className="p-4 rounded-xl border border-red-500/30 bg-red-500/10 flex items-center gap-3">
          <XCircle className="w-5 h-5 text-red-400 shrink-0" />
          <p className="text-red-300 text-sm">{error}</p>
        </div>
      )}

      {/* Results */}
      <AnimatePresence>
        {result && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            {/* Summary header */}
            <div className="p-5 rounded-2xl border border-cyan-400/20 bg-cyan-400/5">
              <div className="flex items-start gap-3">
                <FileText className="w-5 h-5 text-cyan-400 mt-1 shrink-0" />
                <div className="flex-1">
                  <p className="text-white font-semibold">{result.filename}</p>
                  <p className="text-white/70 text-sm mt-1">{result.summary}</p>
                </div>
              </div>
              {result.extractedValues.length > 0 && (
                <div className="flex gap-4 mt-4">
                  <div className="text-center">
                    <p className="text-2xl font-bold text-green-400">{normalCount}</p>
                    <p className="text-white/50 text-xs">Normal</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-red-400">{abnormalCount}</p>
                    <p className="text-white/50 text-xs">Abnormal</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-white">{result.extractedValues.length}</p>
                    <p className="text-white/50 text-xs">Total Detected</p>
                  </div>
                </div>
              )}
            </div>

            {/* Extracted values */}
            {result.extractedValues.length > 0 && (
              <div className="p-5 rounded-2xl border border-white/10 bg-card/40 space-y-3">
                <p className="text-white/60 text-xs font-semibold uppercase tracking-wider">Detected Lab Values</p>
                <div className="space-y-2">
                  {result.extractedValues.map((val) => (
                    <div key={val.marker} className="flex items-center justify-between py-2 border-b border-white/5 last:border-0">
                      <div className="flex items-center gap-2">
                        {STATUS_ICON[val.status]}
                        <span className="text-white text-sm font-medium">{val.marker}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-white/80 font-mono text-sm">{val.value} {val.unit}</span>
                        <span className={`text-xs font-semibold capitalize ${STATUS_COLOR[val.status]}`}>
                          {val.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Recommendations */}
            {result.recommendations.length > 0 && (
              <div className="p-5 rounded-2xl border border-yellow-500/20 bg-yellow-500/5 space-y-3">
                <p className="text-yellow-400 text-xs font-semibold uppercase tracking-wider">Recommendations</p>
                <ul className="space-y-2">
                  {result.recommendations.map((rec) => (
                    <li key={rec} className="flex items-start gap-2 text-sm text-white/80">
                      <span className="text-yellow-400 mt-0.5 shrink-0">→</span>
                      {rec}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <p className="text-white/30 text-xs text-center">
              ⚠️ This analysis is informational only. Always consult a qualified healthcare professional for medical interpretation of lab results.
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
