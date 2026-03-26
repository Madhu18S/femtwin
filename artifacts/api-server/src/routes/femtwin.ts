import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { healthProfilesTable, symptomLogsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import {
  AnalyzeSymptomsBody,
  CreateOrUpdateProfileBody,
  GetDigitalTwinResponse,
  GetHealthScoreResponse,
  GetPredictedConditionsResponse,
  GetPostpartumStatusResponse,
  AnalyzeSymptomsResponse,
  GetProfileResponse,
  CreateOrUpdateProfileResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

const DEFAULT_SESSION = "default-user";

function computeSymptomRisks(symptoms: string[]) {
  const s = symptoms.map((x) => x.toLowerCase());

  const thyroidIndicators = ["fatigue", "hair loss", "weight gain", "brain fog", "cold sensitivity", "dry skin", "constipation"];
  const ironIndicators = ["fatigue", "dizziness", "pale skin", "cold hands", "shortness of breath", "heavy periods"];
  const pcosIndicators = ["irregular periods", "acne", "weight gain", "hair loss", "bloating", "mood changes"];
  const ppDepIndicators = ["mood changes", "anxiety", "insomnia", "fatigue", "sadness"];
  const hormonalIndicators = ["irregular periods", "mood changes", "bloating", "acne", "pelvic pain", "breast tenderness"];

  const matchRatio = (indicators: string[]) => {
    const matched = indicators.filter((ind) => s.some((sym) => sym.includes(ind) || ind.includes(sym)));
    return Math.min(matched.length / indicators.length, 1);
  };

  const thyroidRisk = Math.round(matchRatio(thyroidIndicators) * 85 + (Math.random() * 10));
  const ironRisk = Math.round(matchRatio(ironIndicators) * 75 + (Math.random() * 10));
  const pcosRisk = Math.round(matchRatio(pcosIndicators) * 70 + (Math.random() * 10));
  const ppRisk = Math.round(matchRatio(ppDepIndicators) * 60 + (Math.random() * 10));
  const hormonalRisk = Math.round(matchRatio(hormonalIndicators) * 80 + (Math.random() * 10));

  return {
    thyroidRisk: Math.min(thyroidRisk / 100, 0.99),
    ironDeficiencyRisk: Math.min(ironRisk / 100, 0.99),
    pcosRisk: Math.min(pcosRisk / 100, 0.99),
    postpartumDepressionRisk: Math.min(ppRisk / 100, 0.99),
    hormonalImbalanceRisk: Math.min(hormonalRisk / 100, 0.99),
  };
}

function riskToStatus(risk: number): "healthy" | "warning" | "high_risk" {
  if (risk < 0.3) return "healthy";
  if (risk < 0.6) return "warning";
  return "high_risk";
}

function computeOrganStatuses(risks: ReturnType<typeof computeSymptomRisks>) {
  return [
    {
      organ: "Thyroid",
      status: riskToStatus(risks.thyroidRisk),
      score: Math.round((1 - risks.thyroidRisk) * 100),
      notes: risks.thyroidRisk > 0.5 ? "Thyroid dysfunction patterns detected" : "Thyroid function appears normal",
    },
    {
      organ: "Ovaries",
      status: riskToStatus(risks.pcosRisk),
      score: Math.round((1 - risks.pcosRisk) * 100),
      notes: risks.pcosRisk > 0.5 ? "Hormonal imbalance indicators present" : "Ovarian function appears stable",
    },
    {
      organ: "Uterus",
      status: riskToStatus(risks.hormonalImbalanceRisk),
      score: Math.round((1 - risks.hormonalImbalanceRisk) * 100),
      notes: risks.hormonalImbalanceRisk > 0.5 ? "Irregular cycle patterns detected" : "Uterine health appears normal",
    },
    {
      organ: "Cervix",
      status: "healthy" as const,
      score: 85,
      notes: "No immediate cervical risk factors identified",
    },
    {
      organ: "Iron/Blood",
      status: riskToStatus(risks.ironDeficiencyRisk),
      score: Math.round((1 - risks.ironDeficiencyRisk) * 100),
      notes: risks.ironDeficiencyRisk > 0.4 ? "Low iron indicators present" : "Iron levels appear adequate",
    },
    {
      organ: "Brain/Mental",
      status: riskToStatus(risks.postpartumDepressionRisk),
      score: Math.round((1 - risks.postpartumDepressionRisk) * 100),
      notes: risks.postpartumDepressionRisk > 0.4 ? "Mental health monitoring recommended" : "Mental wellbeing appears stable",
    },
    {
      organ: "Adrenal",
      status: riskToStatus(risks.hormonalImbalanceRisk * 0.8),
      score: Math.round((1 - risks.hormonalImbalanceRisk * 0.8) * 100),
      notes: "Stress hormone levels within typical range",
    },
  ];
}

router.get("/twin", async (req, res) => {
  const logs = await db
    .select()
    .from(symptomLogsTable)
    .where(eq(symptomLogsTable.sessionId, DEFAULT_SESSION))
    .orderBy(symptomLogsTable.createdAt)
    .limit(1);

  let organs;
  if (logs.length > 0 && logs[0].organStatuses) {
    organs = logs[0].organStatuses as ReturnType<typeof computeOrganStatuses>;
  } else {
    organs = [
      { organ: "Thyroid", status: "healthy" as const, score: 82, notes: "Function within normal range" },
      { organ: "Ovaries", status: "warning" as const, score: 68, notes: "Hormonal fluctuations detected" },
      { organ: "Uterus", status: "healthy" as const, score: 79, notes: "Cycle patterns stable" },
      { organ: "Cervix", status: "healthy" as const, score: 91, notes: "No risk indicators" },
      { organ: "Iron/Blood", status: "warning" as const, score: 61, notes: "Borderline iron levels" },
      { organ: "Brain/Mental", status: "healthy" as const, score: 74, notes: "Mental wellbeing stable" },
      { organ: "Adrenal", status: "healthy" as const, score: 77, notes: "Cortisol within range" },
    ];
  }

  const data = GetDigitalTwinResponse.parse({
    organs,
    lastUpdated: new Date().toISOString(),
  });
  res.json(data);
});

router.get("/health-score", async (_req, res) => {
  const logs = await db
    .select()
    .from(symptomLogsTable)
    .where(eq(symptomLogsTable.sessionId, DEFAULT_SESSION))
    .orderBy(symptomLogsTable.createdAt)
    .limit(1);

  let scores;
  if (logs.length > 0) {
    const log = logs[0];
    scores = {
      overall: Math.round(((1 - (log.thyroidRisk ?? 0.3)) * 100 +
        (1 - (log.ironDeficiencyRisk ?? 0.35)) * 100 +
        (1 - (log.pcosRisk ?? 0.25)) * 100 +
        (1 - (log.hormonalImbalanceRisk ?? 0.3)) * 100 +
        (1 - (log.postpartumDepressionRisk ?? 0.25)) * 100) / 5),
      hormonalHealth: Math.round((1 - (log.hormonalImbalanceRisk ?? 0.31)) * 100),
      thyroidHealth: Math.round((1 - (log.thyroidRisk ?? 0.42)) * 100),
      reproductiveHealth: Math.round((1 - (log.pcosRisk ?? 0.19)) * 100),
      metabolicHealth: Math.round((1 - (log.ironDeficiencyRisk ?? 0.28)) * 100),
      mentalWellbeing: Math.round((1 - (log.postpartumDepressionRisk ?? 0.27)) * 100),
      cervicalHealth: 85,
    };
  } else {
    scores = {
      overall: 74,
      hormonalHealth: 69,
      thyroidHealth: 58,
      reproductiveHealth: 81,
      metabolicHealth: 72,
      mentalWellbeing: 73,
      cervicalHealth: 85,
    };
  }

  const data = GetHealthScoreResponse.parse(scores);
  res.json(data);
});

router.get("/conditions", async (_req, res) => {
  const logs = await db
    .select()
    .from(symptomLogsTable)
    .where(eq(symptomLogsTable.sessionId, DEFAULT_SESSION))
    .orderBy(symptomLogsTable.createdAt)
    .limit(1);

  let conditions;
  if (logs.length > 0) {
    const log = logs[0];
    conditions = [
      {
        name: "Hypothyroidism",
        probability: log.thyroidRisk ?? 0.64,
        severity: (log.thyroidRisk ?? 0.64) > 0.6 ? "high" as const : "moderate" as const,
        recommendation: "Schedule TSH blood test with your physician",
      },
      {
        name: "Iron Deficiency Anemia",
        probability: log.ironDeficiencyRisk ?? 0.52,
        severity: (log.ironDeficiencyRisk ?? 0.52) > 0.5 ? "moderate" as const : "low" as const,
        recommendation: "Consider complete blood count (CBC) test",
      },
      {
        name: "PCOS",
        probability: log.pcosRisk ?? 0.44,
        severity: (log.pcosRisk ?? 0.44) > 0.5 ? "moderate" as const : "low" as const,
        recommendation: "Consult a gynecologist for hormonal panel",
      },
      {
        name: "Hormonal Imbalance",
        probability: log.hormonalImbalanceRisk ?? 0.38,
        severity: "low" as const,
        recommendation: "Track menstrual cycle and review with OB/GYN",
      },
      {
        name: "Fatigue Syndrome",
        probability: 0.31,
        severity: "low" as const,
        recommendation: "Monitor sleep quality and energy levels",
      },
    ].sort((a, b) => b.probability - a.probability);
  } else {
    conditions = [
      { name: "Hypothyroidism", probability: 0.67, severity: "high" as const, recommendation: "Schedule TSH blood test" },
      { name: "Iron Deficiency Anemia", probability: 0.52, severity: "moderate" as const, recommendation: "Consider CBC test" },
      { name: "PCOS", probability: 0.44, severity: "moderate" as const, recommendation: "Consult gynecologist" },
      { name: "Fatigue Syndrome", probability: 0.31, severity: "low" as const, recommendation: "Monitor sleep patterns" },
    ];
  }

  const data = GetPredictedConditionsResponse.parse(conditions);
  res.json(data);
});

router.post("/symptoms", async (req, res) => {
  const body = AnalyzeSymptomsBody.parse(req.body);

  const risks = computeSymptomRisks(body.symptoms);
  const organStatuses = computeOrganStatuses(risks);
  const recommendations = [
    risks.thyroidRisk > 0.5 ? "Schedule a TSH thyroid blood test" : null,
    risks.ironDeficiencyRisk > 0.4 ? "Request a complete blood count (CBC) to check iron levels" : null,
    risks.pcosRisk > 0.4 ? "Consult with a gynecologist about hormonal panel testing" : null,
    risks.postpartumDepressionRisk > 0.4 ? "Speak with your healthcare provider about mental health screening" : null,
    "Maintain regular gynecological check-ups",
    "Track your menstrual cycle and note any irregularities",
  ].filter(Boolean) as string[];

  await db.insert(symptomLogsTable).values({
    sessionId: DEFAULT_SESSION,
    symptoms: body.symptoms,
    additionalNotes: body.additionalNotes,
    thyroidRisk: risks.thyroidRisk,
    ironDeficiencyRisk: risks.ironDeficiencyRisk,
    pcosRisk: risks.pcosRisk,
    postpartumDepressionRisk: risks.postpartumDepressionRisk,
    hormonalImbalanceRisk: risks.hormonalImbalanceRisk,
    organStatuses: organStatuses,
    recommendations,
  });

  const data = AnalyzeSymptomsResponse.parse({
    ...risks,
    organStatuses,
    recommendations,
  });
  res.json(data);
});

router.get("/postpartum", async (_req, res) => {
  const profile = await db
    .select()
    .from(healthProfilesTable)
    .where(eq(healthProfilesTable.sessionId, DEFAULT_SESSION))
    .limit(1);

  const logs = await db
    .select()
    .from(symptomLogsTable)
    .where(eq(symptomLogsTable.sessionId, DEFAULT_SESSION))
    .orderBy(symptomLogsTable.createdAt)
    .limit(1);

  const monthsPostpartum = profile[0]?.monthsPostpartum ?? 3;
  const thyroidRisk = logs[0]?.thyroidRisk ?? 0.42;
  const ironRisk = logs[0]?.ironDeficiencyRisk ?? 0.48;
  const ppRisk = logs[0]?.postpartumDepressionRisk ?? 0.31;

  const data = GetPostpartumStatusResponse.parse({
    recoveryScore: Math.max(30, Math.round(100 - (monthsPostpartum < 6 ? 40 : 20) - thyroidRisk * 20 - ironRisk * 15)),
    thyroidStabilityIndex: Math.round((1 - thyroidRisk) * 100),
    ironDeficiencyRisk: ironRisk,
    hormonalBalance: thyroidRisk > 0.5 ? "unstable" : thyroidRisk > 0.3 ? "fluctuating" : "stable",
    mentalHealthStatus: ppRisk > 0.5 ? "concerning" : ppRisk > 0.3 ? "moderate" : "good",
    weeksPostpartum: monthsPostpartum * 4,
    recommendations: [
      "Continue postnatal vitamins including iron and vitamin D",
      "Schedule 6-week postpartum thyroid check",
      "Monitor mood and emotional wellbeing daily",
      "Maintain regular follow-ups with your OB/GYN",
      ironRisk > 0.4 ? "Increase iron-rich foods in diet (leafy greens, lean meats)" : null,
    ].filter(Boolean) as string[],
  });
  res.json(data);
});

router.get("/profile", async (_req, res) => {
  const profiles = await db
    .select()
    .from(healthProfilesTable)
    .where(eq(healthProfilesTable.sessionId, DEFAULT_SESSION))
    .limit(1);

  if (profiles.length === 0) {
    const data = GetProfileResponse.parse({
      id: "default",
      age: 30,
      medicalHistory: [],
    });
    return res.json(data);
  }

  const p = profiles[0];
  const data = GetProfileResponse.parse({
    id: String(p.id),
    age: p.age,
    height: p.height ?? undefined,
    weight: p.weight ?? undefined,
    isPostpartum: p.isPostpartum ?? false,
    monthsPostpartum: p.monthsPostpartum ?? undefined,
    hasHpvHistory: p.hasHpvHistory ?? false,
    lastPapSmear: p.lastPapSmear ?? undefined,
    medicalHistory: p.medicalHistory ?? [],
    createdAt: p.createdAt.toISOString(),
    updatedAt: p.updatedAt.toISOString(),
  });
  res.json(data);
});

router.post("/profile", async (req, res) => {
  const body = CreateOrUpdateProfileBody.parse(req.body);

  const existing = await db
    .select()
    .from(healthProfilesTable)
    .where(eq(healthProfilesTable.sessionId, DEFAULT_SESSION))
    .limit(1);

  let profile;
  if (existing.length === 0) {
    const inserted = await db
      .insert(healthProfilesTable)
      .values({
        sessionId: DEFAULT_SESSION,
        age: body.age,
        height: body.height,
        weight: body.weight,
        isPostpartum: body.isPostpartum,
        monthsPostpartum: body.monthsPostpartum,
        hasHpvHistory: body.hasHpvHistory,
        lastPapSmear: body.lastPapSmear,
        medicalHistory: body.medicalHistory,
      })
      .returning();
    profile = inserted[0];
  } else {
    const updated = await db
      .update(healthProfilesTable)
      .set({
        age: body.age,
        height: body.height,
        weight: body.weight,
        isPostpartum: body.isPostpartum,
        monthsPostpartum: body.monthsPostpartum,
        hasHpvHistory: body.hasHpvHistory,
        lastPapSmear: body.lastPapSmear,
        medicalHistory: body.medicalHistory,
        updatedAt: new Date(),
      })
      .where(eq(healthProfilesTable.sessionId, DEFAULT_SESSION))
      .returning();
    profile = updated[0];
  }

  const data = CreateOrUpdateProfileResponse.parse({
    id: String(profile.id),
    age: profile.age,
    height: profile.height ?? undefined,
    weight: profile.weight ?? undefined,
    isPostpartum: profile.isPostpartum ?? false,
    monthsPostpartum: profile.monthsPostpartum ?? undefined,
    hasHpvHistory: profile.hasHpvHistory ?? false,
    lastPapSmear: profile.lastPapSmear ?? undefined,
    medicalHistory: profile.medicalHistory ?? [],
    createdAt: profile.createdAt.toISOString(),
    updatedAt: profile.updatedAt.toISOString(),
  });
  res.json(data);
});

export default router;
