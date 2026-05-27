import { BarChart3 } from "lucide-react";
import { SectionHeader } from "@/components/section-header";
import { prisma } from "@/lib/prisma";
import { money } from "@/lib/format";
import { requireUser } from "@/lib/session";

export default async function ReportsPage() {
  const user = await requireUser();
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const [income, newPatients, cancelledAppointments, pendingBudgets, completedTreatments] = await Promise.all([
    prisma.payment.aggregate({ where: { clinicId: user.clinicId, paidAt: { gte: startOfMonth } }, _sum: { amount: true } }),
    prisma.patient.count({ where: { clinicId: user.clinicId, createdAt: { gte: startOfMonth } } }),
    prisma.appointment.count({ where: { clinicId: user.clinicId, status: "CANCELLED" } }),
    prisma.budget.count({ where: { clinicId: user.clinicId, status: { in: ["DRAFT", "SENT"] } } }),
    prisma.treatment.count({ where: { clinicId: user.clinicId, status: "COMPLETED" } })
  ]);

  const cards = [
    ["Ingresos mensuales", money(income._sum.amount ?? 0)],
    ["Pacientes nuevos", newPatients.toString()],
    ["Citas canceladas", cancelledAppointments.toString()],
    ["Pagos pendientes", pendingBudgets.toString()],
    ["Tratamientos realizados", completedTreatments.toString()]
  ];

  return (
    <>
      <SectionHeader title="Reportes" description="Indicadores base para ingresos, pacientes, citas, tratamientos y pendientes." />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        {cards.map(([label, value]) => (
          <div key={label} className="panel p-5">
            <BarChart3 className="h-5 w-5 text-teal-700" />
            <p className="mt-4 text-sm text-slate-500">{label}</p>
            <p className="mt-1 text-2xl font-bold text-slate-950">{value}</p>
          </div>
        ))}
      </div>
    </>
  );
}
