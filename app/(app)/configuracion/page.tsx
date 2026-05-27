import { SectionHeader } from "@/components/section-header";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";

export default async function SettingsPage() {
  const user = await requireUser();
  const [clinic, users] = await Promise.all([
    prisma.clinic.findUnique({ where: { id: user.clinicId } }),
    prisma.user.findMany({ where: { clinicId: user.clinicId }, select: { id: true, name: true, email: true, role: true, specialty: true }, orderBy: { name: "asc" } })
  ]);

  return (
    <>
      <SectionHeader title="Configuración" description="Datos de clínica, usuarios, roles, horarios, servicios y métodos de pago." />
      <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        <section className="panel p-5">
          <h2 className="font-bold text-slate-950">Clínica</h2>
          <dl className="mt-4 space-y-3 text-sm">
            <Row label="Nombre" value={clinic?.name} />
            <Row label="Email" value={clinic?.email} />
            <Row label="Teléfono" value={clinic?.phone} />
            <Row label="Dirección" value={clinic?.address} />
            <Row label="Métodos" value={clinic?.paymentMethods.join(", ")} />
          </dl>
        </section>
        <section className="panel overflow-hidden">
          <div className="border-b border-slate-100 px-5 py-4">
            <h2 className="font-bold text-slate-950">Usuarios y roles</h2>
          </div>
          <div className="divide-y divide-slate-100">
            {users.map((item) => (
              <div key={item.id} className="flex flex-col justify-between gap-2 px-5 py-4 sm:flex-row sm:items-center">
                <div>
                  <p className="font-semibold text-slate-900">{item.name}</p>
                  <p className="text-sm text-slate-500">{item.email}</p>
                </div>
                <span className="rounded-md bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-600">{item.role}</span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}

function Row({ label, value }: { label: string; value?: string | null }) {
  return (
    <div className="flex justify-between gap-4 border-b border-slate-100 pb-3">
      <dt className="text-slate-500">{label}</dt>
      <dd className="text-right font-semibold text-slate-800">{value || "No definido"}</dd>
    </div>
  );
}
