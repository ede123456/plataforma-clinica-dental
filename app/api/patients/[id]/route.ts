import { prisma } from "@/lib/prisma";
import { apiUser, fail, ok, unauthorized } from "@/lib/api";
import { patientSchema } from "@/lib/validations";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await apiUser();
  if (!user) return unauthorized();

  const { id } = await params;
  const patient = await prisma.patient.findFirst({
    where: { id, clinicId: user.clinicId },
    include: {
      histories: { include: { doctor: { select: { name: true } } }, orderBy: { createdAt: "desc" } },
      dentalChart: true,
      appointments: { orderBy: { startsAt: "desc" }, take: 8 },
      budgets: { include: { items: true }, orderBy: { createdAt: "desc" }, take: 8 },
      payments: { orderBy: { paidAt: "desc" }, take: 8 },
      files: { orderBy: { uploadedAt: "desc" } }
    }
  });
  if (!patient) return fail(new Error("Paciente no encontrado"), 404);
  return ok(patient);
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await apiUser();
    if (!user) return unauthorized();

    const { id } = await params;
    const data = patientSchema.parse(await request.json());
    const existing = await prisma.patient.findFirst({ where: { id, clinicId: user.clinicId } });
    if (!existing) return fail(new Error("Paciente no encontrado"), 404);
    const patient = await prisma.patient.update({ where: { id }, data });
    return ok(patient);
  } catch (error) {
    return fail(error);
  }
}

export async function DELETE(_: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await apiUser();
    if (!user) return unauthorized();

    const { id } = await params;
    await prisma.patient.deleteMany({ where: { id, clinicId: user.clinicId } });
    return ok({ deleted: true });
  } catch (error) {
    return fail(error);
  }
}
