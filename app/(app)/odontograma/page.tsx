import { DentalChart } from "@/components/dental-chart";
import { SectionHeader } from "@/components/section-header";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";

export default async function DentalChartPage() {
  const user = await requireUser();
  const patients = await prisma.patient.findMany({ where: { clinicId: user.clinicId }, select: { id: true, fullName: true }, orderBy: { fullName: "asc" } });
  const firstPatient = patients[0];
  const chart = firstPatient ? await prisma.dentalChart.findFirst({ where: { clinicId: user.clinicId, patientId: firstPatient.id } }) : null;

  return (
    <>
      <SectionHeader title="Odontograma" description="Mapa dental simple e interactivo con estados por pieza y guardado por paciente." />
      <DentalChart patients={patients} initialPatientId={firstPatient?.id} initialTeeth={(chart?.teeth as Record<string, never>) ?? undefined} />
    </>
  );
}
