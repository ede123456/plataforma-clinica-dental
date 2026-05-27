"use client";

import Link from "next/link";
import { signOut } from "next-auth/react";
import { CalendarDays, CreditCard, FileText, LayoutDashboard, LogOut, Menu, Settings, Stethoscope, Users } from "lucide-react";

const items = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/pacientes", label: "Pacientes", icon: Users },
  { href: "/historial", label: "Historial", icon: Stethoscope },
  { href: "/odontograma", label: "Odontograma", icon: FileText },
  { href: "/presupuestos", label: "Presupuestos", icon: FileText },
  { href: "/agenda", label: "Agenda", icon: CalendarDays },
  { href: "/pagos", label: "Pagos", icon: CreditCard },
  { href: "/configuracion", label: "Configuración", icon: Settings }
];

export function AppShell({ children, clinicName, userName }: { children: React.ReactNode; clinicName: string; userName: string }) {
  return (
    <div className="min-h-screen bg-slate-50 lg:grid lg:grid-cols-[280px_1fr]">
      <aside className="hidden border-r border-slate-200 bg-white lg:block">
        <div className="flex h-20 items-center gap-3 border-b border-slate-100 px-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-md bg-teal-600 font-bold text-white">DF</div>
          <div>
            <p className="text-base font-bold text-slate-950">DentalFlow</p>
            <p className="text-xs text-slate-500">{clinicName}</p>
          </div>
        </div>
        <nav className="space-y-1 px-3 py-5">
          {items.map((item) => {
            const Icon = item.icon;
            return (
              <Link key={item.href} href={item.href} className="flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-teal-50 hover:text-teal-700">
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </aside>
      <div className="min-w-0">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur lg:px-8">
          <div className="flex items-center gap-3">
            <button className="rounded-md border border-slate-200 p-2 lg:hidden" aria-label="Abrir navegación">
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <p className="text-sm font-semibold text-slate-950">{clinicName}</p>
              <p className="text-xs text-slate-500">Sesión de {userName}</p>
            </div>
          </div>
          <SignOutButton />
        </header>
        <main className="px-4 py-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}

function SignOutButton() {
  return (
    <button
      type="button"
      onClick={() => signOut({ callbackUrl: "/login" })}
      className="hidden items-center gap-2 rounded-md border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-600 transition hover:text-rose-600 sm:inline-flex"
    >
      <LogOut className="h-4 w-4" />
      Salir
    </button>
  );
}
