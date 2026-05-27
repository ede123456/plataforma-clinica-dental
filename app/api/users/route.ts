import { Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { apiUser, ok, unauthorized } from "@/lib/api";

export async function GET() {
  const user = await apiUser();
  if (!user) return unauthorized();

  const users = await prisma.user.findMany({
    where: { clinicId: user.clinicId, active: true, role: { in: [Role.ADMIN, Role.DENTIST, Role.RECEPTION, Role.ASSISTANT] } },
    select: { id: true, name: true, email: true, role: true, specialty: true },
    orderBy: { name: "asc" }
  });

  return ok(users);
}
