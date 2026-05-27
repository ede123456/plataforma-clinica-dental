import { prisma } from "@/lib/prisma";
import { apiUser, fail, ok, unauthorized } from "@/lib/api";
import { paymentSchema } from "@/lib/validations";

export async function GET() {
  const user = await apiUser();
  if (!user) return unauthorized();

  const payments = await prisma.payment.findMany({
    where: { clinicId: user.clinicId },
    include: { patient: { select: { fullName: true } } },
    orderBy: { paidAt: "desc" }
  });
  return ok(payments);
}

export async function POST(request: Request) {
  try {
    const user = await apiUser();
    if (!user) return unauthorized();

    const data = paymentSchema.parse(await request.json());
    const payment = await prisma.payment.create({
      data: { ...data, amount: data.amount, clinicId: user.clinicId }
    });
    return ok(payment, 201);
  } catch (error) {
    return fail(error);
  }
}
