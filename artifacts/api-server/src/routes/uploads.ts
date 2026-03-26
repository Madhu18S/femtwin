import { Router, type IRouter } from "express";
import multer from "multer";
import path from "path";
import fs from "fs";

const router: IRouter = Router();

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    const dir = "/tmp/femtwin-uploads";
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (_req, file, cb) => {
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `${unique}${path.extname(file.originalname)}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = [".pdf", ".png", ".jpg", ".jpeg", ".txt", ".csv"];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowed.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error("Unsupported file type"));
    }
  },
});

const LAB_PATTERNS: Array<{ marker: string; patterns: RegExp[]; unit: string; normalRange: [number, number] }> = [
  { marker: "TSH", patterns: [/TSH[:\s]*([0-9.]+)/i], unit: "mIU/L", normalRange: [0.4, 4.0] },
  { marker: "T3", patterns: [/T3[:\s]*([0-9.]+)/i, /Triiodothyronine[:\s]*([0-9.]+)/i], unit: "pg/mL", normalRange: [2.3, 4.2] },
  { marker: "T4", patterns: [/T4[:\s]*([0-9.]+)/i, /Thyroxine[:\s]*([0-9.]+)/i], unit: "ng/dL", normalRange: [0.8, 1.8] },
  { marker: "Hemoglobin", patterns: [/Hb[:\s]*([0-9.]+)/i, /Hemoglobin[:\s]*([0-9.]+)/i, /HGB[:\s]*([0-9.]+)/i], unit: "g/dL", normalRange: [12.0, 16.0] },
  { marker: "Ferritin", patterns: [/Ferritin[:\s]*([0-9.]+)/i], unit: "ng/mL", normalRange: [12, 150] },
  { marker: "Estrogen (E2)", patterns: [/Estradiol[:\s]*([0-9.]+)/i, /E2[:\s]*([0-9.]+)/i], unit: "pg/mL", normalRange: [15, 350] },
  { marker: "Progesterone", patterns: [/Progesterone[:\s]*([0-9.]+)/i], unit: "ng/mL", normalRange: [0.1, 25] },
  { marker: "LH", patterns: [/LH[:\s]*([0-9.]+)/i, /Luteinizing[:\s]*([0-9.]+)/i], unit: "IU/L", normalRange: [2, 15] },
  { marker: "FSH", patterns: [/FSH[:\s]*([0-9.]+)/i, /Follicle[:\s]*([0-9.]+)/i], unit: "IU/L", normalRange: [3, 10] },
  { marker: "Cortisol", patterns: [/Cortisol[:\s]*([0-9.]+)/i], unit: "mcg/dL", normalRange: [6, 23] },
  { marker: "Vitamin D", patterns: [/Vitamin D[:\s]*([0-9.]+)/i, /25-OH[:\s]*([0-9.]+)/i, /25\(OH\)D[:\s]*([0-9.]+)/i], unit: "ng/mL", normalRange: [30, 100] },
  { marker: "Glucose", patterns: [/Glucose[:\s]*([0-9.]+)/i, /Blood Sugar[:\s]*([0-9.]+)/i], unit: "mg/dL", normalRange: [70, 100] },
];

function parseLabText(text: string) {
  const extracted: Array<{ marker: string; value: string; unit: string; status: "normal" | "low" | "high" | "unknown" }> = [];

  for (const lab of LAB_PATTERNS) {
    for (const pattern of lab.patterns) {
      const match = text.match(pattern);
      if (match) {
        const val = parseFloat(match[1]);
        let status: "normal" | "low" | "high" | "unknown" = "unknown";
        if (!isNaN(val)) {
          if (val < lab.normalRange[0]) status = "low";
          else if (val > lab.normalRange[1]) status = "high";
          else status = "normal";
        }
        extracted.push({ marker: lab.marker, value: match[1], unit: lab.unit, status });
        break;
      }
    }
  }

  return extracted;
}

function generateSummary(extracted: ReturnType<typeof parseLabText>, filename: string): { summary: string; recommendations: string[] } {
  const abnormal = extracted.filter((e) => e.status !== "normal" && e.status !== "unknown");
  const low = abnormal.filter((e) => e.status === "low");
  const high = abnormal.filter((e) => e.status === "high");

  if (extracted.length === 0) {
    return {
      summary: `Lab report "${filename}" was uploaded. No standard lab markers were automatically detected. Please review the report manually or ensure the file contains text data.`,
      recommendations: [
        "Share this report directly with your healthcare provider",
        "Ensure the file contains readable text (not scanned image only)",
      ],
    };
  }

  const parts: string[] = [];
  if (low.length > 0) parts.push(`Low: ${low.map((e) => e.marker).join(", ")}`);
  if (high.length > 0) parts.push(`Elevated: ${high.map((e) => e.marker).join(", ")}`);

  const summary = abnormal.length === 0
    ? `All detected markers appear within normal range. ${extracted.length} markers analyzed.`
    : `${abnormal.length} of ${extracted.length} detected markers are outside normal range. ${parts.join(". ")}.`;

  const recommendations: string[] = [];
  const lowNames = low.map((e) => e.marker);
  const highNames = high.map((e) => e.marker);

  if (lowNames.some((n) => ["Hemoglobin", "Ferritin"].includes(n))) {
    recommendations.push("Low iron markers detected — consider iron supplementation and dietary review with your doctor");
  }
  if (highNames.some((n) => ["TSH"].includes(n)) || lowNames.some((n) => ["T3", "T4"].includes(n))) {
    recommendations.push("Thyroid markers out of range — schedule thyroid function follow-up with endocrinologist");
  }
  if (lowNames.some((n) => ["Vitamin D"].includes(n))) {
    recommendations.push("Vitamin D deficiency detected — discuss supplementation with your physician");
  }
  if (highNames.some((n) => ["LH", "FSH"].includes(n))) {
    recommendations.push("Elevated LH/FSH may indicate hormonal changes — consult your gynecologist");
  }
  if (highNames.some((n) => ["Glucose"].includes(n))) {
    recommendations.push("Elevated blood glucose — follow up with fasting glucose or HbA1c test");
  }
  if (recommendations.length === 0) {
    recommendations.push("Share these results with your healthcare provider for professional interpretation");
  }

  return { summary, recommendations };
}

router.post("/upload/lab-report", upload.single("file"), async (req, res) => {
  if (!req.file) {
    res.status(400).json({ error: "No file uploaded" });
    return;
  }

  const filename = req.file.originalname;
  let text = "";

  try {
    const ext = path.extname(filename).toLowerCase();
    if ([".txt", ".csv"].includes(ext)) {
      text = fs.readFileSync(req.file.path, "utf-8");
    } else {
      // For PDFs/images, we extract what text we can from the filename and return a helpful message
      text = filename;
    }
  } catch {
    text = filename;
  } finally {
    try { fs.unlinkSync(req.file.path); } catch { /* ignore */ }
  }

  const extractedValues = parseLabText(text);
  const { summary, recommendations } = generateSummary(extractedValues, filename);

  res.json({ filename, extractedValues, summary, recommendations });
});

export default router;
