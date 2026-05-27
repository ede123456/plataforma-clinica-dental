import { z } from "zod";

const optionalText = z.string().trim().optional().nullable().transform((value) => value || null);

export const patientSchema = z.object({
  fullName: z.string().trim().min(3),
  birthDate: z.coerce.date(),
  phone: z.string().trim().min(7),
  email: z.string().email().optional().or(z.literal("")).transform((value) => value || null),
  address: optionalText,
  emergencyContact: optionalText,
  allergies: optionalText,
  diseases: optionalText,
  currentMeds: optionalText,
  medicalBackground: optionalText,
  notes: optionalText
});

export const medicalHistorySchema = z.object({
  patientId: z.string().min(1),
  doctorId: z.string().min(1),
  diagnosis: z.string().trim().min(3),
  evolution: z.string().trim().min(3),
  procedures: optionalText,
  observations: optionalText
});

export const appointmentSchema = z.object({
  patientId: z.string().min(1),
  doctorId: z.string().min(1),
  startsAt: z.coerce.date(),
  durationMin: z.coerce.number().int().min(15).max(240),
  reason: z.string().trim().min(3),
  status: z.enum(["SCHEDULED", "CONFIRMED", "CANCELLED", "COMPLETED", "NO_SHOW"]).default("SCHEDULED"),
  notes: optionalText
});

export const paymentSchema = z.object({
  patientId: z.string().min(1),
  amount: z.coerce.number().positive(),
  method: z.enum(["CASH", "CARD", "TRANSFER", "INSURANCE"]),
  reference: optionalText,
  notes: optionalText
});

export const budgetSchema = z.object({
  patientId: z.string().min(1),
  status: z.enum(["DRAFT", "SENT", "APPROVED", "REJECTED"]).default("DRAFT"),
  discount: z.coerce.number().min(0).default(0),
  tax: z.coerce.number().min(0).default(0),
  notes: optionalText,
  items: z.array(
    z.object({
      description: z.string().trim().min(2),
      unitPrice: z.coerce.number().min(0),
      quantity: z.coerce.number().int().min(1),
      discount: z.coerce.number().min(0).default(0),
      tax: z.coerce.number().min(0).default(0)
    })
  ).min(1)
});

export const dentalChartSchema = z.object({
  patientId: z.string().min(1),
  teeth: z.record(z.enum(["HEALTHY", "CARIES", "RESTORATION", "CROWN", "IMPLANT", "EXTRACTION", "ROOT_CANAL", "MISSING", "PENDING"])),
  notes: optionalText
});
