import { AppointmentWorkspace } from "@/components/clinical-workspace";
import { SectionHeader } from "@/components/section-header";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";

export default async function AppointmentsPage() {
  const user = await requireUser();
  const [patients, doctors, appointments] = await Promise.all([
    prisma.patient.findMany({ where: { clinicId: user.clinicId }, select: { id: true, fullName: true }, orderBy: { fullName: "asc" } }),
    prisma.user.findMany({ where: { clinicId: user.clinicId, active: true }, select: { id: true, name: true }, orderBy: { name: "asc" } }),
    prisma.appointment.findMany({
      where: { clinicId: user.clinicId },
      include: { patient: { select: { id: true, fullName: true } }, doctor: { select: { id: true, name: true } } },
      orderBy: { startsAt: "asc" }
    })
  ]);

  return (
    <>
      <SectionHeader title="Agenda de citas" description="Vista operativa para programar, confirmar y revisar citas por doctor, estado, duración y motivo." />
      <AppointmentWorkspace patients={patients} doctors={doctors} appointments={JSON.parse(JSON.stringify(appointments))} />
    </>
  );
}
