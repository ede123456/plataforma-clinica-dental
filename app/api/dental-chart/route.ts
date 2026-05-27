import { prisma } from "@/lib/prisma";
import { apiUser, fail, ok, unauthorized } from "@/lib/api";
import { dentalChartSchema } from "@/lib/validations";

export async function GET(request: Request) {
  const user = await apiUser();
  if (!user) return unauthorized();

  const patientId = new URL(request.url).searchParams.get("patientId");
  if (!patientId) return fail(new Error("patientId es requerido"));

  const chart = await prisma.dentalChart.findFirst({
    where: { patientId, clinicId: user.clinicId }
  });
  return ok(chart);
}

export async function PUT(request: Request) {
  try {
    const user = await apiUser();
    if (!user) return unauthorized();

    const data = dentalChartSchema.parse(await request.json());
    const chart = await prisma.dentalChart.upsert({
      where: { patientId: data.patientId },
      create: { clinicId: user.clinicId, patientId: data.patientId, teeth: data.teeth, notes: data.notes },
      update: { teeth: data.teeth, notes: data.notes }
    });
    return ok(chart);
  } catch (error) {
    return fail(error);
  }
}
