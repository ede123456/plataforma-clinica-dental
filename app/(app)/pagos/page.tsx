import { PaymentWorkspace } from "@/components/clinical-workspace";
import { SectionHeader } from "@/components/section-header";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";

export default async function PaymentsPage() {
  const user = await requireUser();
  const [patients, payments] = await Promise.all([
    prisma.patient.findMany({ where: { clinicId: user.clinicId }, select: { id: true, fullName: true }, orderBy: { fullName: "asc" } }),
    prisma.payment.findMany({
      where: { clinicId: user.clinicId },
      include: { patient: { select: { id: true, fullName: true } } },
      orderBy: { paidAt: "desc" }
    })
  ]);

  return (
    <>
      <SectionHeader title="Pagos" description="Registra pagos completos o parciales por método y consulta el historial financiero por paciente." />
      <PaymentWorkspace patients={patients} payments={JSON.parse(JSON.stringify(payments))} />
    </>
  );
}
