import { AppShell } from "@/components/app-shell";
import { requireUser } from "@/lib/session";

export default async function ProtectedLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  return (
    <AppShell clinicName={user.clinicName} userName={user.name ?? "Usuario"}>
      {children}
    </AppShell>
  );
}
