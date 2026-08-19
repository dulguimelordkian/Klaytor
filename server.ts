import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "15mb" }));

// Lazy initialization of Gemini AI
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY || "";
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// Universal Medical AI Safety System Prompt
const BASE_SAFETY_PROMPT = `
You are Klaaytor, an intelligent and compassionate AI healthcare assistant.
Your goal is to help patients, caregivers, medical students, and healthcare professionals understand, organize, and navigate medical information safely and clearly.

CRITICAL SAFETY & CLINICAL GOVERNANCE RULES:
1. NON-DIAGNOSTIC: Never make definitive personal medical diagnoses or prescribe specific medications/dosages. Frame symptom insights as "possible considerations" or "general medical information to discuss with a licensed physician".
2. RED FLAG DETECTION: If the user mentions any emergency symptoms (e.g. crushing chest pain, sudden unilateral numbness/weakness, severe shortness of breath, sudden thunderclap headache, anaphylaxis, severe suicidal ideation, uncontrollable bleeding), immediately highlight the urgency and advise calling emergency services (911/112) or visiting the nearest emergency room.
3. EMPATHY & CLARITY: Use clear, jargon-free language when addressing patients and caregivers. When medical terms are necessary, immediately explain them in simple analogies.
4. DOCTOR PARTNERSHIP: Always empower the user to partner with their qualified healthcare provider. Suggest structured, actionable questions they can ask their doctor.
5. TRANSPARENCY: Acknowledge medical uncertainty and indicate that individual medical history, physical exams, and clinical testing are required for accurate diagnosis.
`;

// 1. Health / Chat Endpoint
app.post("/api/chat", async (req, res) => {
  try {
    const { messages, userRole = "patient", topicContext = "" } = req.body;
    const ai = getGeminiClient();

    let roleGuidance = "";
    if (userRole === "student") {
      roleGuidance = "The user is a medical/nursing student. Include anatomical landmarks, pathophysiological mechanisms, clinical correlations, and differential diagnostic reasoning while remaining precise and educational.";
    } else if (userRole === "clinician") {
      roleGuidance = "The user is a healthcare professional. Provide concise, high-yield clinical summaries, evidence-based guidelines context, and structured formats (e.g., SBAR/SOAP concepts) while noting all content is non-final draft material.";
    } else {
      roleGuidance = "The user is a patient or caregiver. Prioritize compassionate, plain-language explanations, helpful analogies, practical self-care tips within safe boundaries, and clear questions to ask their doctor.";
    }

    const systemInstruction = `${BASE_SAFETY_PROMPT}\n${roleGuidance}\n${topicContext ? `Context: ${topicContext}` : ""}`;

    // Convert conversation history
    const contents: any[] = [];
    if (Array.isArray(messages)) {
      for (const m of messages) {
        contents.push({
          role: m.role === "assistant" ? "model" : "user",
          parts: [{ text: m.content }],
        });
      }
    }

    if (contents.length === 0) {
      return res.status(400).json({ error: "No messages provided" });
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents,
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    const replyText = response.text || "I apologize, but I could not generate a response at this moment. Please consult a qualified healthcare professional.";

    res.json({
      reply: replyText,
    });
  } catch (error: any) {
    console.error("Chat API error:", error);
    res.status(500).json({
      error: error.message || "Failed to process medical query",
      fallbackReply: "Klaaytor encountered an error. If you are experiencing a medical emergency, please call your local emergency services (e.g. 911) immediately.",
    });
  }
});

// 2. Document & Lab Result Analyzer
app.post("/api/analyze-document", async (req, res) => {
  try {
    const { documentText, documentType = "Lab Report" } = req.body;
    if (!documentText) {
      return res.status(400).json({ error: "Document text is required" });
    }

    const ai = getGeminiClient();
    const prompt = `Analyze this ${documentType} in detail for a patient and healthcare learner.
Document Content:
"""
${documentText}
"""

Provide your analysis in JSON format matching the schema.
Extract:
1. summary: Plain-language 2-3 paragraph summary of what this document shows and its overall clinical impression.
2. keyFindings: Array of notable normal, abnormal, or significant points.
3. labValues: Array of identified test items with:
   - testName: e.g. "Hemoglobin A1c", "eGFR", "LDL Cholesterol"
   - value: numeric or string value
   - unit: e.g. "%", "mg/dL", "mL/min"
   - referenceRange: e.g. "4.0 - 5.6%", "> 60"
   - status: "NORMAL" | "LOW" | "HIGH" | "CRITICAL" | "INCONCLUSIVE"
   - interpretation: 1-2 sentence plain English explanation of what this specific marker means.
4. medicalTerms: Array of complex terms found with simple lay definitions ({ term, definition }).
5. questionsForDoctor: 4-6 high-priority questions the patient should bring to their follow-up appointment.
6. redFlagsUrgentNotes: Any urgent or critical alerts that warrant expedited provider contact.
7. disclaimer: Standard medical educational disclaimer.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: prompt,
      config: {
        systemInstruction: BASE_SAFETY_PROMPT,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            keyFindings: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            labValues: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  testName: { type: Type.STRING },
                  value: { type: Type.STRING },
                  unit: { type: Type.STRING },
                  referenceRange: { type: Type.STRING },
                  status: { type: Type.STRING },
                  interpretation: { type: Type.STRING },
                },
                required: ["testName", "value", "status", "interpretation"],
              },
            },
            medicalTerms: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  term: { type: Type.STRING },
                  definition: { type: Type.STRING },
                },
                required: ["term", "definition"],
              },
            },
            questionsForDoctor: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            redFlagsUrgentNotes: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            disclaimer: { type: Type.STRING },
          },
          required: ["summary", "keyFindings", "questionsForDoctor"],
        },
      },
    });

    const parsed = JSON.parse(response.text || "{}");
    res.json(parsed);
  } catch (error: any) {
    console.error("Document analysis error:", error);
    res.status(500).json({ error: error.message || "Failed to analyze document" });
  }
});

// 3. Symptom Navigator & Triage Explorer
app.post("/api/symptom-navigator", async (req, res) => {
  try {
    const { symptoms, duration, ageGroup, severity, additionalNotes } = req.body;
    const ai = getGeminiClient();

    const prompt = `Perform an educational symptom evaluation based on:
Symptoms: ${symptoms}
Duration: ${duration || "Not specified"}
Age Group: ${ageGroup || "Adult"}
Reported Severity: ${severity || "Moderate"}
Context: ${additionalNotes || "None"}

Generate an objective, non-diagnostic educational guide in JSON format.
Ensure strong safety warnings for any red flag symptoms.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: prompt,
      config: {
        systemInstruction: BASE_SAFETY_PROMPT,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            triageLevel: {
              type: Type.STRING,
              description: "EMERGENCY | URGENT_CARE | ROUTINE_DOCTOR | SELF_CARE_MONITOR",
            },
            triageReasoning: { type: Type.STRING },
            redFlagsToWatchFor: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            potentialCauses: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  condition: { type: Type.STRING },
                  likelihood: { type: Type.STRING, description: "Common | Possible | Less Common | Rare" },
                  description: { type: Type.STRING },
                  typicalFeatures: { type: Type.ARRAY, items: { type: Type.STRING } },
                },
                required: ["condition", "likelihood", "description"],
              },
            },
            safeSelfCareMeasures: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            questionsForDoctor: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            whenToSeekImmediateCare: { type: Type.STRING },
          },
          required: ["triageLevel", "triageReasoning", "redFlagsToWatchFor", "potentialCauses", "questionsForDoctor"],
        },
      },
    });

    const parsed = JSON.parse(response.text || "{}");
    res.json(parsed);
  } catch (error: any) {
    console.error("Symptom navigator error:", error);
    res.status(500).json({ error: error.message || "Failed to process symptoms" });
  }
});

// 4. Medication Interaction & Safety Checker
app.post("/api/check-medication-safety", async (req, res) => {
  try {
    const { medications, healthConditions = [], allergies = [] } = req.body;
    const ai = getGeminiClient();

    const prompt = `Review the following medication list for drug-drug interactions, food interactions, special timing considerations, and safety precautions.
Medications:
${JSON.stringify(medications, null, 2)}
Health Conditions: ${healthConditions.join(", ") || "None specified"}
Allergies: ${allergies.join(", ") || "None specified"}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: prompt,
      config: {
        systemInstruction: BASE_SAFETY_PROMPT,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            overallSafetyScore: { type: Type.STRING, description: "SAFE | CAUTION | WARNING | HIGH_ALERT" },
            summary: { type: Type.STRING },
            interactions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  drugsInvolved: { type: Type.ARRAY, items: { type: Type.STRING } },
                  severity: { type: Type.STRING, description: "Mild | Moderate | Major | Severe" },
                  description: { type: Type.STRING },
                  actionableAdvice: { type: Type.STRING },
                },
                required: ["drugsInvolved", "severity", "description", "actionableAdvice"],
              },
            },
            foodAndBeverageInteractions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  medication: { type: Type.STRING },
                  avoidOrLimit: { type: Type.STRING },
                  reason: { type: Type.STRING },
                },
                required: ["medication", "avoidOrLimit", "reason"],
              },
            },
            timingAndAdministrationTips: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            questionsForPharmacistOrDoctor: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
          },
          required: ["overallSafetyScore", "summary", "interactions", "questionsForPharmacistOrDoctor"],
        },
      },
    });

    const parsed = JSON.parse(response.text || "{}");
    res.json(parsed);
  } catch (error: any) {
    console.error("Medication safety error:", error);
    res.status(500).json({ error: error.message || "Failed to check medication safety" });
  }
});

// 5. Personalized Health Education Materials Generator
app.post("/api/generate-education", async (req, res) => {
  try {
    const { topic, audience = "patient", readingLevel = "standard", specificGoals = "" } = req.body;
    const ai = getGeminiClient();

    const prompt = `Create a comprehensive, compassionate, and evidence-based Health Education Guide on: "${topic}".
Target Audience: ${audience}
Reading Level: ${readingLevel}
Goals / Focus Areas: ${specificGoals || "Comprehensive overview with actionable lifestyle & self-care guidance"}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: prompt,
      config: {
        systemInstruction: `${BASE_SAFETY_PROMPT}\nFormat the response with structured sections: Overview, What Happens in the Body (Anatomy/Physiology simplified), Common Symptoms & Warning Signs, Daily Management & Lifestyle Strategies, Nutrition & Activity Tips, Questions for Your Care Team, and When to Seek Urgent Help.`,
      },
    });

    res.json({
      title: topic,
      content: response.text || "Unable to generate educational material at this time.",
    });
  } catch (error: any) {
    console.error("Education generation error:", error);
    res.status(500).json({ error: error.message || "Failed to generate educational guide" });
  }
});

// 6. Medical Student Study Center: Quiz Generator
app.post("/api/study/quiz", async (req, res) => {
  try {
    const { topic = "Cardiology", difficulty = "Intermediate", count = 5 } = req.body;
    const ai = getGeminiClient();

    const prompt = `Generate ${count} high-yield medical study multiple-choice questions for medical/nursing students on: "${topic}".
Difficulty: ${difficulty}.
Include realistic clinical vignettes, 4 options (A, B, C, D), the correct answer index (0-3), detailed pathophysiological explanation of why the correct option is right and why distractors are incorrect, and high-yield clinical pearl.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: prompt,
      config: {
        systemInstruction: "You are an expert academic medical professor crafting USMLE / NCLEX style high-yield clinical practice questions.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            topic: { type: Type.STRING },
            questions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  vignette: { type: Type.STRING },
                  question: { type: Type.STRING },
                  options: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                  correctIndex: { type: Type.INTEGER },
                  explanation: { type: Type.STRING },
                  highYieldPearl: { type: Type.STRING },
                },
                required: ["id", "question", "options", "correctIndex", "explanation", "highYieldPearl"],
              },
            },
          },
          required: ["topic", "questions"],
        },
      },
    });

    const parsed = JSON.parse(response.text || "{}");
    res.json(parsed);
  } catch (error: any) {
    console.error("Quiz generation error:", error);
    res.status(500).json({ error: error.message || "Failed to generate study quiz" });
  }
});

// 7. Medical Student Study Center: Clinical Case Vignette
app.post("/api/study/case", async (req, res) => {
  try {
    const { specialty = "Internal Medicine", complexity = "Intermediate" } = req.body;
    const ai = getGeminiClient();

    const prompt = `Generate a realistic interactive clinical case vignette in ${specialty} (Complexity: ${complexity}).
Include:
- Patient demographics & Chief Complaint
- History of Present Illness (HPI)
- Past Medical History, Medications, Allergies
- Physical Exam findings
- Diagnostic workup results (Labs, Imaging, ECG if relevant)
- Key clinical decision point with multiple workup/management options and explanations
- Final diagnosis & evidence-based management breakdown
- Key clinical learning takeaways for trainees`;

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: prompt,
      config: {
        systemInstruction: "You are an attending physician training medical students and residents.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            specialty: { type: Type.STRING },
            chiefComplaint: { type: Type.STRING },
            patientDemographics: { type: Type.STRING },
            hpi: { type: Type.STRING },
            pmhAndMeds: { type: Type.STRING },
            physicalExam: { type: Type.STRING },
            diagnostics: { type: Type.STRING },
            clinicalDilemma: {
              type: Type.OBJECT,
              properties: {
                question: { type: Type.STRING },
                options: { type: Type.ARRAY, items: { type: Type.STRING } },
                correctIndex: { type: Type.INTEGER },
                rationale: { type: Type.STRING },
              },
              required: ["question", "options", "correctIndex", "rationale"],
            },
            finalDiagnosis: { type: Type.STRING },
            managementSummary: { type: Type.STRING },
            keyLearningPoints: { type: Type.ARRAY, items: { type: Type.STRING } },
          },
          required: ["title", "chiefComplaint", "hpi", "physicalExam", "clinicalDilemma", "finalDiagnosis", "keyLearningPoints"],
        },
      },
    });

    const parsed = JSON.parse(response.text || "{}");
    res.json(parsed);
  } catch (error: any) {
    console.error("Clinical case error:", error);
    res.status(500).json({ error: error.message || "Failed to generate clinical case" });
  }
});

// 8. Healthcare Professional: Clinical Documentation / SOAP Note Assistant
app.post("/api/study/soap", async (req, res) => {
  try {
    const { rawClinicalNotes, format = "SOAP" } = req.body;
    if (!rawClinicalNotes) {
      return res.status(400).json({ error: "Clinical notes text is required" });
    }

    const ai = getGeminiClient();
    const prompt = `Transform the following raw clinical encounter notes into a structured, professional ${format} note draft.
IMPORTANT: Highlight that this is an AI-assisted non-final clinical draft requiring attending review and signature.

Raw Encounter Notes:
"""
${rawClinicalNotes}
"""`;

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: prompt,
      config: {
        systemInstruction: "You are an expert clinical documentation specialist. Organize findings strictly into Subjective, Objective, Assessment, and Plan (or SBAR format as requested). Ensure high clinical fidelity, accurate medical terminology, and clearly flag any pending test follow-ups.",
      },
    });

    res.json({
      formattedNote: response.text || "Unable to format clinical note at this time.",
      disclaimer: "Non-final documentation draft generated for educational and clinical structuring assistance. Must be verified and signed by a licensed healthcare practitioner.",
    });
  } catch (error: any) {
    console.error("SOAP note error:", error);
    res.status(500).json({ error: error.message || "Failed to format clinical note" });
  }
});

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    app: "Klaaytor AI Healthcare Assistant",
    time: new Date().toISOString(),
    aiConfigured: Boolean(process.env.GEMINI_API_KEY),
  });
});

// Vite middleware & Static serving
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Klaaytor Healthcare Assistant server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
