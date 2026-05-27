import { prisma } from "@/lib/prisma";
import { apiUser, fail, ok, unauthorized } from "@/lib/api";
import { medicalHistorySchema } from "@/lib/validations";

export async function GET(request: Request) {
  const user = await apiUser();
  if (!user) return unauthorized();

  const patientId = new URL(request.url).searchParams.get("patientId") ?? undefined;
  const histories = await prisma.medicalHistory.findMany({
    where: { clinicId: user.clinicId, patientId },
    include: { patient: { select: { fullName: true } }, doctor: { select: { name: true } } },
    orderBy: { createdAt: "desc" }
  });
  return ok(histories);
}

export async function POST(request: Request) {
  try {
    const user = await apiUser();
    if (!user) return unauthorized();

    const data = medicalHistorySchema.parse(await request.json());
    const patient = await prisma.patient.findFirst({ where: { id: data.patientId, clinicId: user.clinicId } });
    if (!patient) return fail(new Error("Paciente no encontrado"), 404);

    const history = await prisma.medicalHistory.create({
      data: { ...data, clinicId: user.clinicId }
    });
    return ok(history, 201);
  } catch (error) {
    return fail(error);
  }
}
