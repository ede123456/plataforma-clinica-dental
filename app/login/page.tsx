import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/login-form";
import { authOptions } from "@/lib/auth";

export default async function LoginPage() {
  const session = await getServerSession(authOptions);
  if (session) redirect("/dashboard");

  return (
    <main className="grid min-h-screen bg-white lg:grid-cols-[1.05fr_0.95fr]">
      <section className="flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">
          <div className="mb-8 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-md bg-teal-600 font-bold text-white">DF</div>
            <div>
              <h1 className="text-xl font-bold text-slate-950">DentalFlow</h1>
              <p className="text-sm text-slate-500">Gestión clínica dental</p>
            </div>
          </div>
          <LoginForm />
          <p className="mt-6 text-xs text-slate-500">Demo: admin@dentalflow.local / DentalFlow123</p>
        </div>
      </section>
      <section className="hidden bg-mist p-10 lg:flex lg:items-center">
        <div className="max-w-xl">
          <p className="text-sm font-semibold uppercase text-teal-700">SaaS clínico</p>
          <h2 className="mt-4 text-5xl font-bold leading-tight text-slate-950">Pacientes, agenda, pagos e historia clínica en un solo flujo.</h2>
          <div className="mt-10 grid grid-cols-2 gap-4">
            {["Odontograma interactivo", "Presupuestos automáticos", "Roles por equipo", "Reportes operativos"].map((item) => (
              <div key={item} className="rounded-lg border border-teal-100 bg-white p-4 text-sm font-semibold text-slate-700 shadow-sm">
                {item}
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
