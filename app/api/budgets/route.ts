import { prisma } from "@/lib/prisma";
import { apiUser, fail, ok, unauthorized } from "@/lib/api";
import { budgetSchema } from "@/lib/validations";

export async function GET() {
  const user = await apiUser();
  if (!user) return unauthorized();

  const budgets = await prisma.budget.findMany({
    where: { clinicId: user.clinicId },
    include: { patient: { select: { fullName: true } }, items: true },
    orderBy: { createdAt: "desc" }
  });
  return ok(budgets);
}

export async function POST(request: Request) {
  try {
    const user = await apiUser();
    if (!user) return unauthorized();

    const data = budgetSchema.parse(await request.json());
    const itemTotals = data.items.map((item) => {
      const gross = item.unitPrice * item.quantity;
      return gross - item.discount + item.tax;
    });
    const subtotal = itemTotals.reduce((sum, total) => sum + total, 0);
    const total = subtotal - data.discount + data.tax;

    const budget = await prisma.budget.create({
      data: {
        clinicId: user.clinicId,
        patientId: data.patientId,
        code: `P-${Date.now().toString().slice(-6)}`,
        status: data.status,
        discount: data.discount,
        tax: data.tax,
        subtotal,
        total,
        notes: data.notes,
        items: {
          create: data.items.map((item, index) => ({
            ...item,
            total: itemTotals[index]
          }))
        }
      },
      include: { items: true, patient: { select: { fullName: true } } }
    });
    return ok(budget, 201);
  } catch (error) {
    return fail(error);
  }
}
