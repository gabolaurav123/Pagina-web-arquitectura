import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatMoney(value: number | string | null | undefined, currency = "BOB") {
  const numeric = Number(value ?? 0);
  return new Intl.NumberFormat("es-BO", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(Number.isFinite(numeric) ? numeric : 0);
}

export function formatDate(value: Date | string | null | undefined) {
  if (!value) return "Sin fecha";
  return new Intl.DateTimeFormat("es-BO", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

export function slugify(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export function formNumber(value: FormDataEntryValue | null, fallback = 0) {
  const numeric = Number(String(value ?? "").replace(",", "."));
  return Number.isFinite(numeric) ? numeric : fallback;
}

export function formString(value: FormDataEntryValue | null, fallback = "") {
  const text = String(value ?? "").trim();
  return text.length ? text : fallback;
}

export function initials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

export const tenderStatusLabels: Record<string, string> = {
  DETECTADA: "Detectada",
  EN_ANALISIS: "En análisis",
  EN_PREPARACION: "En preparación",
  LISTA_PARA_PRESENTAR: "Lista para presentar",
  PRESENTADA: "Presentada",
  GANADA: "Ganada",
  PERDIDA: "Perdida",
  DESCARTADA: "Descartada",
  ARCHIVADA: "Archivada",
};

export const budgetStatusLabels: Record<string, string> = {
  BORRADOR: "Borrador",
  EN_REVISION: "En revisión",
  APROBADO: "Aprobado",
  ENVIADO: "Enviado",
  GANADO: "Ganado",
  PERDIDO: "Perdido",
  ARCHIVADO: "Archivado",
};
