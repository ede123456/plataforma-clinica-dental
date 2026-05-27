import { ClinicalWorkspace } from "@/components/clinical-workspace";
import { SectionHeader } from "@/components/section-header";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";

export default async function HistoryPage() {
  const user = await requireUser();
  const [patients, doctors, histories] = await Promise.all([
    prisma.patient.findMany({ where: { clinicId: user.clinicId }, select: { id: true, fullName: true }, orderBy: { fullName: "asc" } }),
    prisma.user.findMany({ where: { clinicId: user.clinicId, active: true }, select: { id: true, name: true }, orderBy: { name: "asc" } }),
    prisma.medicalHistory.findMany({
      where: { clinicId: user.clinicId },
      include: { patient: { select: { id: true, fullName: true } }, doctor: { select: { id: true, name: true } } },
      orderBy: { createdAt: "desc" }
    })
  ]);

  return (
    <>
      <SectionHeader title="Historial clínico" description="Diagnósticos, evolución, tratamientos realizados, observaciones y doctor responsable por fecha." />
      <ClinicalWorkspace patients={patients} doctors={doctors} histories={JSON.parse(JSON.stringify(histories))} />
    </>
  );
}
