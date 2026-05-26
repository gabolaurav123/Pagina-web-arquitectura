import { Role } from "@prisma/client";
import { z } from "zod";

export const loginSchema = z.object({
  identifier: z.string().min(3, "Ingresa tu usuario o email."),
  password: z.string().min(6, "La contraseña debe tener al menos 6 caracteres."),
});

export const registerSchema = z.object({
  companyName: z.string().min(3),
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(8),
});

export const companySchema = z.object({
  name: z.string().min(3),
  nit: z.string().optional(),
  email: z.string().email().optional().or(z.literal("")),
  phone: z.string().optional(),
  city: z.string().optional(),
  department: z.string().optional(),
  address: z.string().optional(),
});

export const userSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(8),
  role: z.nativeEnum(Role),
  companyId: z.string().optional(),
});

export const planSchema = z.object({
  name: z.string().min(3),
  description: z.string().optional(),
  priceMonthly: z.coerce.number().min(0),
  maxUsers: z.coerce.number().int().min(0).optional(),
  maxBudgets: z.coerce.number().int().min(0).optional(),
  maxTenders: z.coerce.number().int().min(0).optional(),
});

export const tenderSchema = z.object({
  name: z.string().min(3),
  code: z.string().optional(),
  entity: z.string().optional(),
  city: z.string().optional(),
  department: z.string().optional(),
  referenceAmount: z.coerce.number().min(0).optional(),
  submissionDeadline: z.string().optional(),
});

export const budgetSchema = z.object({
  name: z.string().min(3),
  code: z.string().optional(),
  client: z.string().optional(),
  city: z.string().optional(),
  department: z.string().optional(),
  overheadPct: z.coerce.number().min(0).default(10),
  profitPct: z.coerce.number().min(0).default(12),
  taxPct: z.coerce.number().min(0).default(13),
});

export const materialSchema = z.object({
  name: z.string().min(2),
  category: z.string().min(2),
  unit: z.string().min(1),
  city: z.string().optional(),
  department: z.string().optional(),
  referencePrice: z.coerce.number().min(0).optional(),
  companyPrice: z.coerce.number().min(0).optional(),
  source: z.string().optional(),
});
