import fs from "node:fs/promises";
import OpenAI from "openai";
import { AiStatus, ComplianceRisk } from "@prisma/client";

export type TenderAnalysisResult = {
  status: AiStatus;
  provider: string;
  summary: string;
  object?: string;
  entity?: string;
  keyDates: Array<{ label: string; date?: string; note?: string }>;
  legalRequirements: string[];
  administrativeRequirements: string[];
  technicalRequirements: string[];
  economicRequirements: string[];
  evaluationCriteria: string[];
  risks: string[];
  recommendations: string[];
  requirements: Array<{
    requirement: string;
    type: string;
    requiredDocument?: string;
    risk: ComplianceRisk;
    observation?: string;
  }>;
  checklist: Array<{
    category: string;
    title: string;
    description?: string;
  }>;
  rawJson: Record<string, unknown>;
  error?: string;
};

const fallbackRequirements: TenderAnalysisResult["requirements"] = [
  {
    requirement: "Matrícula de comercio vigente",
    type: "legal",
    requiredDocument: "Matrícula de comercio actualizada",
    risk: ComplianceRisk.ALTO,
    observation: "Verificar fecha de vigencia y datos de representante legal.",
  },
  {
    requirement: "Garantía de seriedad de propuesta",
    type: "administrativo",
    requiredDocument: "Boleta bancaria o póliza de caución",
    risk: ComplianceRisk.CRITICO,
    observation: "Confirmar monto, vigencia y beneficiario exacto.",
  },
  {
    requirement: "Experiencia específica en obras similares",
    type: "técnico",
    requiredDocument: "Certificados de recepción definitiva",
    risk: ComplianceRisk.ALTO,
    observation: "No afirmar cumplimiento sin certificados cargados.",
  },
  {
    requirement: "Presupuesto detallado con APUs",
    type: "económico",
    requiredDocument: "Planilla de presupuesto y análisis de precios unitarios",
    risk: ComplianceRisk.MEDIO,
    observation: "Validar precios con proveedores antes de presentar.",
  },
];

const fallbackChecklist: TenderAnalysisResult["checklist"] = [
  { category: "Documentos legales", title: "NIT y matrícula de comercio", description: "Validar vigencia y datos del proponente." },
  { category: "Garantías", title: "Garantía de seriedad", description: "Preparar boleta o póliza según pliego." },
  { category: "Experiencia", title: "Certificados de obras similares", description: "Vincular certificados a la matriz de cumplimiento." },
  { category: "Personal", title: "CVs de personal clave", description: "Revisar cargos, experiencia y respaldos." },
  { category: "Equipos", title: "Equipo mínimo", description: "Verificar propiedad, alquiler o disponibilidad." },
  { category: "Formularios", title: "Formularios administrativos y económicos", description: "Completar sin omisiones." },
];

export async function extractFileText(path: string, mimeType: string) {
  const buffer = await fs.readFile(path);
  const lower = path.toLowerCase();

  if (mimeType.includes("text") || lower.endsWith(".txt")) {
    return buffer.toString("utf8");
  }

  if (lower.endsWith(".docx")) {
    const mammoth = await import("mammoth");
    const result = await mammoth.extractRawText({ buffer });
    return result.value;
  }

  if (lower.endsWith(".pdf")) {
    try {
      const { PDFParse } = await import("pdf-parse");
      const parser = new PDFParse({ data: new Uint8Array(buffer) });
      const result = await parser.getText();
      await parser.destroy();
      return result.text;
    } catch {
      return "";
    }
  }

  return "";
}

export function demoTenderAnalysis(input: { tenderName: string; entity?: string | null; text?: string; error?: string }): TenderAnalysisResult {
  const insufficient = !input.text || input.text.trim().length < 300;
  return {
    status: AiStatus.FALLBACK,
    provider: "demo",
    summary: insufficient
      ? "Análisis demo: el archivo no contiene texto suficiente o puede ser escaneado. Se generó una matriz base para probar el flujo; se recomienda revisión manual u OCR futuro."
      : "Análisis demo: se identifican requisitos legales, administrativos, técnicos y económicos frecuentes para licitaciones de obra en Bolivia.",
    object: input.tenderName,
    entity: input.entity ?? "Entidad convocante no identificada",
    keyDates: [
      { label: "Presentación de propuesta", note: "Confirmar fecha exacta en el pliego." },
      { label: "Apertura", note: "Verificar hora y modalidad de apertura." },
      { label: "Validez de propuesta", note: "Revisar días de validez requeridos." },
    ],
    legalRequirements: ["NIT", "Matrícula de comercio", "Poder del representante legal"],
    administrativeRequirements: ["Formulario de presentación", "Declaración jurada", "Garantía de seriedad"],
    technicalRequirements: ["Experiencia específica", "Personal clave", "Equipo mínimo", "Metodología de ejecución"],
    economicRequirements: ["Presupuesto por ítems", "APUs", "Cronograma físico-financiero"],
    evaluationCriteria: ["Cumplimiento documental", "Experiencia", "Capacidad técnica", "Oferta económica"],
    risks: [
      "No validar garantías con la entidad convocante.",
      "Presentar certificados sin relación clara con el objeto.",
      "Usar precios referenciales sin cotización vigente.",
    ],
    recommendations: [
      "Asignar responsable por categoría documental.",
      "Vincular documentos cargados a cada requisito.",
      "Cerrar matriz de cumplimiento al menos 72 horas antes del plazo.",
    ],
    requirements: fallbackRequirements,
    checklist: fallbackChecklist,
    rawJson: { mode: "fallback", reason: input.error ?? (insufficient ? "texto_insuficiente_o_pdf_escaneado" : "sin_openai_api_key") },
    error: input.error,
  };
}

export async function analyzeTenderWithAi(input: {
  tenderName: string;
  entity?: string | null;
  text: string;
  basePrompt?: string;
}) {
  if (!process.env.OPENAI_API_KEY) {
    return demoTenderAnalysis(input);
  }

  try {
    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const response = await client.responses.create({
      model: process.env.OPENAI_MODEL ?? "gpt-4.1-mini",
      input: [
        {
          role: "system",
          content:
            input.basePrompt ??
            "Analiza pliegos de licitación de obras en Bolivia y devuelve solo JSON válido. Nunca afirmes que la empresa cumple si no hay documentos cargados.",
        },
        {
          role: "user",
          content: `Licitación: ${input.tenderName}\nEntidad: ${input.entity ?? "No indicada"}\nTexto extraído:\n${input.text.slice(0, 45000)}\n\nDevuelve JSON con summary, object, entity, keyDates, legalRequirements, administrativeRequirements, technicalRequirements, economicRequirements, evaluationCriteria, risks, recommendations, requirements[{requirement,type,requiredDocument,risk,observation}], checklist[{category,title,description}].`,
        },
      ],
    });

    const parsed = JSON.parse(response.output_text) as Partial<TenderAnalysisResult>;
    return normalizeAiResult(parsed);
  } catch (error) {
    return demoTenderAnalysis({
      ...input,
      error: error instanceof Error ? error.message : "Error de API o respuesta inválida.",
    });
  }
}

function normalizeAiResult(parsed: Partial<TenderAnalysisResult>): TenderAnalysisResult {
  return {
    status: AiStatus.SUCCESS,
    provider: "openai",
    summary: parsed.summary ?? "Análisis generado por IA.",
    object: parsed.object,
    entity: parsed.entity,
    keyDates: Array.isArray(parsed.keyDates) ? parsed.keyDates : [],
    legalRequirements: asStringArray(parsed.legalRequirements),
    administrativeRequirements: asStringArray(parsed.administrativeRequirements),
    technicalRequirements: asStringArray(parsed.technicalRequirements),
    economicRequirements: asStringArray(parsed.economicRequirements),
    evaluationCriteria: asStringArray(parsed.evaluationCriteria),
    risks: asStringArray(parsed.risks),
    recommendations: asStringArray(parsed.recommendations),
    requirements: Array.isArray(parsed.requirements) && parsed.requirements.length ? parsed.requirements : fallbackRequirements,
    checklist: Array.isArray(parsed.checklist) && parsed.checklist.length ? parsed.checklist : fallbackChecklist,
    rawJson: parsed.rawJson ?? (parsed as Record<string, unknown>),
  };
}

function asStringArray(value: unknown) {
  return Array.isArray(value) ? value.map((item) => String(item)) : [];
}
