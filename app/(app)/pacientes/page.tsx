import { PatientManager } from "@/components/patient-manager";
import { SectionHeader } from "@/components/section-header";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";

export default async function PatientsPage() {
  const user = await requireUser();
  const patients = await prisma.patient.findMany({
    where: { clinicId: user.clinicId },
    orderBy: { createdAt: "desc" }
  });

  return (
    <>
      <SectionHeader title="Pacientes" description="CRUD completo de pacientes con antecedentes médicos y datos de contacto." />
      <PatientManager initialPatients={JSON.parse(JSON.stringify(patients))} />
    </>
  );
}
