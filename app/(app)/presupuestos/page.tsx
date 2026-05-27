import { BudgetWorkspace } from "@/components/clinical-workspace";
import { SectionHeader } from "@/components/section-header";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";

export default async function BudgetsPage() {
  const user = await requireUser();
  const [patients, budgets] = await Promise.all([
    prisma.patient.findMany({ where: { clinicId: user.clinicId }, select: { id: true, fullName: true }, orderBy: { fullName: "asc" } }),
    prisma.budget.findMany({
      where: { clinicId: user.clinicId },
      include: { patient: { select: { id: true, fullName: true } }, items: true },
      orderBy: { createdAt: "desc" }
    })
  ]);

  return (
    <>
      <SectionHeader title="Presupuestos" description="Crea presupuestos por paciente con totales automáticos, impuestos, descuentos y estado comercial." />
      <BudgetWorkspace patients={patients} budgets={JSON.parse(JSON.stringify(budgets))} />
    </>
  );
}
