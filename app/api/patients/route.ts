import { prisma } from "@/lib/prisma";
import { apiUser, fail, ok, unauthorized } from "@/lib/api";
import { patientSchema } from "@/lib/validations";

export async function GET(request: Request) {
  const user = await apiUser();
  if (!user) return unauthorized();

  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q") ?? "";
  const patients = await prisma.patient.findMany({
    where: {
      clinicId: user.clinicId,
      OR: q ? [{ fullName: { contains: q, mode: "insensitive" } }, { phone: { contains: q } }, { email: { contains: q, mode: "insensitive" } }] : undefined
    },
    include: { _count: { select: { histories: true, appointments: true, payments: true } } },
    orderBy: { createdAt: "desc" }
  });

  return ok(patients);
}

export async function POST(request: Request) {
  try {
    const user = await apiUser();
    if (!user) return unauthorized();

    const data = patientSchema.parse(await request.json());
    const patient = await prisma.patient.create({
      data: { ...data, clinicId: user.clinicId }
    });
    return ok(patient, 201);
  } catch (error) {
    return fail(error);
  }
}
