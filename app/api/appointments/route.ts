import { prisma } from "@/lib/prisma";
import { apiUser, fail, ok, unauthorized } from "@/lib/api";
import { appointmentSchema } from "@/lib/validations";

export async function GET(request: Request) {
  const user = await apiUser();
  if (!user) return unauthorized();

  const { searchParams } = new URL(request.url);
  const doctorId = searchParams.get("doctorId") ?? undefined;
  const appointments = await prisma.appointment.findMany({
    where: { clinicId: user.clinicId, doctorId },
    include: { patient: { select: { fullName: true, phone: true } }, doctor: { select: { name: true } } },
    orderBy: { startsAt: "asc" }
  });
  return ok(appointments);
}

export async function POST(request: Request) {
  try {
    const user = await apiUser();
    if (!user) return unauthorized();

    const data = appointmentSchema.parse(await request.json());
    const appointment = await prisma.appointment.create({
      data: { ...data, clinicId: user.clinicId }
    });
    return ok(appointment, 201);
  } catch (error) {
    return fail(error);
  }
}
