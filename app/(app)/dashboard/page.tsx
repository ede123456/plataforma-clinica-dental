import { Activity, CalendarDays, CreditCard, Users } from "lucide-react";
import { SectionHeader } from "@/components/section-header";
import { StatCard } from "@/components/stat-card";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { dateTime, money } from "@/lib/format";

export default async function DashboardPage() {
  const user = await requireUser();
  const now = new Date();
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const endOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  const [patients, todayAppointments, monthPayments, activeTreatments, pendingBudgets, upcomingAppointments] = await Promise.all([
    prisma.patient.count({ where: { clinicId: user.clinicId } }),
    prisma.appointment.count({ where: { clinicId: user.clinicId, startsAt: { gte: startOfDay, lt: endOfDay } } }),
    prisma.payment.aggregate({ where: { clinicId: user.clinicId, paidAt: { gte: startOfMonth } }, _sum: { amount: true } }),
    prisma.treatment.count({ where: { clinicId: user.clinicId, status: { in: ["PENDING", "IN_PROGRESS"] } } }),
    prisma.budget.count({ where: { clinicId: user.clinicId, status: { in: ["DRAFT", "SENT"] } } }),
    prisma.appointment.findMany({
      where: { clinicId: user.clinicId, startsAt: { gte: now } },
      include: { patient: { select: { fullName: true } }, doctor: { select: { name: true } } },
      orderBy: { startsAt: "asc" },
      take: 6
    })
  ]);

  return (
    <>
      <SectionHeader title="Dashboard" description="Vista ejecutiva de la operación diaria, ingresos y actividad clínica." />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        <StatCard label="Pacientes" value={patients.toString()} detail="Total registrados" icon={Users} />
        <StatCard label="Citas de hoy" value={todayAppointments.toString()} detail="Agenda del día" icon={CalendarDays} />
        <StatCard label="Ingresos del mes" value={money(monthPayments._sum.amount ?? 0)} detail="Pagos registrados" icon={CreditCard} />
        <StatCard label="Tratamientos activos" value={activeTreatments.toString()} detail="Pendientes o en progreso" icon={Activity} />
        <StatCard label="Pagos pendientes" value={pendingBudgets.toString()} detail="Presupuestos por cerrar" icon={CreditCard} />
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <section className="panel overflow-hidden">
          <div className="border-b border-slate-100 px-5 py-4">
            <h2 className="font-bold text-slate-950">Próximas citas</h2>
          </div>
          <div className="divide-y divide-slate-100">
            {upcomingAppointments.map((appointment) => (
              <div key={appointment.id} className="flex flex-col gap-2 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-semibold text-slate-900">{appointment.patient.fullName}</p>
                  <p className="text-sm text-slate-500">{appointment.reason} · {appointment.doctor.name}</p>
                </div>
                <span className="text-sm font-semibold text-teal-700">{dateTime(appointment.startsAt)}</span>
              </div>
            ))}
          </div>
        </section>
        <section className="panel p-5">
          <h2 className="font-bold text-slate-950">Prioridades</h2>
          <div className="mt-4 space-y-3 text-sm text-slate-600">
            <p className="rounded-md bg-teal-50 p-3">Confirmar citas programadas para mañana.</p>
            <p className="rounded-md bg-amber-50 p-3">Revisar presupuestos enviados sin respuesta.</p>
            <p className="rounded-md bg-slate-50 p-3">Actualizar evolución clínica después de cada consulta.</p>
          </div>
        </section>
      </div>
    </>
  );
}
