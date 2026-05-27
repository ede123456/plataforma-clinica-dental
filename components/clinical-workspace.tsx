"use client";

import { useMemo, useState } from "react";
import { dateTime, money } from "@/lib/format";

type PatientOption = { id: string; fullName: string };
type UserOption = { id: string; name: string };
type History = { id: string; diagnosis: string; evolution: string; procedures: string | null; observations: string | null; createdAt: string; patient: PatientOption; doctor: UserOption };

export function ClinicalWorkspace({ patients, doctors, histories }: { patients: PatientOption[]; doctors: UserOption[]; histories: History[] }) {
  const [items, setItems] = useState(histories);
  const [form, setForm] = useState({ patientId: patients[0]?.id ?? "", doctorId: doctors[0]?.id ?? "", diagnosis: "", evolution: "", procedures: "", observations: "" });

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const response = await fetch("/api/medical-history", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
    const payload = await response.json();
    if (!response.ok) return alert(payload.error ?? "No se pudo guardar");
    const patient = patients.find((item) => item.id === form.patientId)!;
    const doctor = doctors.find((item) => item.id === form.doctorId)!;
    setItems([{ ...payload, patient, doctor }, ...items]);
    setForm((current) => ({ ...current, diagnosis: "", evolution: "", procedures: "", observations: "" }));
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
      <form onSubmit={save} className="panel p-5">
        <h2 className="font-bold text-slate-950">Nuevo registro clínico</h2>
        <div className="mt-4 grid gap-4">
          <Select label="Paciente" name="patientId" value={form.patientId} options={patients.map((p) => ({ value: p.id, label: p.fullName }))} setForm={setForm} />
          <Select label="Doctor responsable" name="doctorId" value={form.doctorId} options={doctors.map((d) => ({ value: d.id, label: d.name }))} setForm={setForm} />
          <Input label="Diagnóstico" name="diagnosis" value={form.diagnosis} setForm={setForm} />
          <Textarea label="Evolución clínica" name="evolution" value={form.evolution} setForm={setForm} />
          <Textarea label="Tratamientos realizados" name="procedures" value={form.procedures} setForm={setForm} />
          <Textarea label="Observaciones" name="observations" value={form.observations} setForm={setForm} />
        </div>
        <button className="btn-primary mt-5" type="submit">Guardar historial</button>
      </form>
      <section className="space-y-4">
        {items.map((history) => (
          <article key={history.id} className="panel p-5">
            <div className="flex flex-col justify-between gap-2 sm:flex-row">
              <div>
                <p className="font-bold text-slate-950">{history.patient.fullName}</p>
                <p className="text-sm text-slate-500">{history.doctor.name} · {dateTime(history.createdAt)}</p>
              </div>
              <span className="rounded-md bg-teal-50 px-2 py-1 text-xs font-semibold text-teal-700">Historial</span>
            </div>
            <p className="mt-4 font-semibold text-slate-800">{history.diagnosis}</p>
            <p className="mt-2 text-sm text-slate-600">{history.evolution}</p>
            {history.procedures ? <p className="mt-2 text-sm text-slate-500">Tratamiento: {history.procedures}</p> : null}
            {history.observations ? <p className="mt-2 text-sm text-slate-500">Observación: {history.observations}</p> : null}
          </article>
        ))}
      </section>
    </div>
  );
}

type Budget = { id: string; code: string; status: string; total: string; createdAt: string; patient: PatientOption; items: { id: string; description: string; quantity: number; unitPrice: string; total: string }[] };

export function BudgetWorkspace({ patients, budgets }: { patients: PatientOption[]; budgets: Budget[] }) {
  const [items, setItems] = useState(budgets);
  const [form, setForm] = useState({ patientId: patients[0]?.id ?? "", status: "DRAFT", discount: "0", tax: "0", notes: "", description: "Profilaxis dental", unitPrice: "2500", quantity: "1" });
  const total = useMemo(() => Number(form.unitPrice) * Number(form.quantity) - Number(form.discount) + Number(form.tax), [form]);

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const response = await fetch("/api/budgets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ patientId: form.patientId, status: form.status, discount: Number(form.discount), tax: Number(form.tax), notes: form.notes, items: [{ description: form.description, unitPrice: Number(form.unitPrice), quantity: Number(form.quantity), discount: 0, tax: 0 }] })
    });
    const payload = await response.json();
    if (!response.ok) return alert(payload.error ?? "No se pudo guardar");
    setItems([payload, ...items]);
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[0.85fr_1.15fr]">
      <form onSubmit={save} className="panel p-5">
        <h2 className="font-bold text-slate-950">Crear presupuesto</h2>
        <div className="mt-4 grid gap-4">
          <Select label="Paciente" name="patientId" value={form.patientId} options={patients.map((p) => ({ value: p.id, label: p.fullName }))} setForm={setForm} />
          <Select label="Estado" name="status" value={form.status} options={[["DRAFT", "Borrador"], ["SENT", "Enviado"], ["APPROVED", "Aprobado"], ["REJECTED", "Rechazado"]].map(([value, label]) => ({ value, label }))} setForm={setForm} />
          <Input label="Tratamiento" name="description" value={form.description} setForm={setForm} />
          <div className="grid grid-cols-3 gap-3">
            <Input label="Precio" name="unitPrice" type="number" value={form.unitPrice} setForm={setForm} />
            <Input label="Cant." name="quantity" type="number" value={form.quantity} setForm={setForm} />
            <Input label="Imp." name="tax" type="number" value={form.tax} setForm={setForm} />
          </div>
          <Input label="Descuento global" name="discount" type="number" value={form.discount} setForm={setForm} />
          <div className="rounded-md bg-slate-50 p-4">
            <p className="text-sm text-slate-500">Total automático</p>
            <p className="text-2xl font-bold text-slate-950">{money(total)}</p>
          </div>
        </div>
        <button className="btn-primary mt-5" type="submit">Guardar presupuesto</button>
      </form>
      <Table title="Presupuestos" rows={items.map((budget) => [budget.code, budget.patient.fullName, budget.status, money(budget.total)])} />
    </div>
  );
}

type Appointment = { id: string; startsAt: string; durationMin: number; reason: string; status: string; patient: PatientOption; doctor: UserOption };

export function AppointmentWorkspace({ patients, doctors, appointments }: { patients: PatientOption[]; doctors: UserOption[]; appointments: Appointment[] }) {
  const [items, setItems] = useState(appointments);
  const [form, setForm] = useState({ patientId: patients[0]?.id ?? "", doctorId: doctors[0]?.id ?? "", startsAt: new Date().toISOString().slice(0, 16), durationMin: "45", reason: "Evaluación dental", status: "SCHEDULED", notes: "" });

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const response = await fetch("/api/appointments", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
    const payload = await response.json();
    if (!response.ok) return alert(payload.error ?? "No se pudo guardar");
    setItems([...items, { ...payload, patient: patients.find((p) => p.id === form.patientId)!, doctor: doctors.find((d) => d.id === form.doctorId)! }].sort((a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime()));
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[0.85fr_1.15fr]">
      <form onSubmit={save} className="panel p-5">
        <h2 className="font-bold text-slate-950">Programar cita</h2>
        <div className="mt-4 grid gap-4">
          <Select label="Paciente" name="patientId" value={form.patientId} options={patients.map((p) => ({ value: p.id, label: p.fullName }))} setForm={setForm} />
          <Select label="Doctor" name="doctorId" value={form.doctorId} options={doctors.map((d) => ({ value: d.id, label: d.name }))} setForm={setForm} />
          <Input label="Fecha y hora" name="startsAt" type="datetime-local" value={form.startsAt} setForm={setForm} />
          <Input label="Duración minutos" name="durationMin" type="number" value={form.durationMin} setForm={setForm} />
          <Input label="Motivo" name="reason" value={form.reason} setForm={setForm} />
          <Select label="Estado" name="status" value={form.status} options={[["SCHEDULED", "Programada"], ["CONFIRMED", "Confirmada"], ["CANCELLED", "Cancelada"], ["COMPLETED", "Completada"], ["NO_SHOW", "No asistió"]].map(([value, label]) => ({ value, label }))} setForm={setForm} />
        </div>
        <button className="btn-primary mt-5" type="submit">Guardar cita</button>
      </form>
      <div className="grid gap-3 md:grid-cols-2">
        {items.map((appointment) => (
          <article key={appointment.id} className="panel p-4">
            <p className="text-sm font-semibold text-teal-700">{dateTime(appointment.startsAt)}</p>
            <p className="mt-2 font-bold text-slate-950">{appointment.patient.fullName}</p>
            <p className="text-sm text-slate-500">{appointment.reason} · {appointment.doctor.name}</p>
            <p className="mt-3 text-xs font-semibold uppercase text-slate-400">{appointment.status} · {appointment.durationMin} min</p>
          </article>
        ))}
      </div>
    </div>
  );
}

type Payment = { id: string; amount: string; method: string; paidAt: string; reference: string | null; patient: PatientOption };

export function PaymentWorkspace({ patients, payments }: { patients: PatientOption[]; payments: Payment[] }) {
  const [items, setItems] = useState(payments);
  const [form, setForm] = useState({ patientId: patients[0]?.id ?? "", amount: "1500", method: "CASH", reference: "", notes: "" });

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const response = await fetch("/api/payments", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
    const payload = await response.json();
    if (!response.ok) return alert(payload.error ?? "No se pudo guardar");
    setItems([{ ...payload, patient: patients.find((p) => p.id === form.patientId)! }, ...items]);
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[0.85fr_1.15fr]">
      <form onSubmit={save} className="panel p-5">
        <h2 className="font-bold text-slate-950">Registrar pago</h2>
        <div className="mt-4 grid gap-4">
          <Select label="Paciente" name="patientId" value={form.patientId} options={patients.map((p) => ({ value: p.id, label: p.fullName }))} setForm={setForm} />
          <Input label="Monto" name="amount" type="number" value={form.amount} setForm={setForm} />
          <Select label="Método" name="method" value={form.method} options={[["CASH", "Efectivo"], ["CARD", "Tarjeta"], ["TRANSFER", "Transferencia"], ["INSURANCE", "Seguro"]].map(([value, label]) => ({ value, label }))} setForm={setForm} />
          <Input label="Referencia" name="reference" value={form.reference} setForm={setForm} />
        </div>
        <button className="btn-primary mt-5" type="submit">Guardar pago</button>
      </form>
      <Table title="Historial de pagos" rows={items.map((payment) => [dateTime(payment.paidAt), payment.patient.fullName, payment.method, money(payment.amount)])} />
    </div>
  );
}

function Input<T extends Record<string, string>>({ label, name, value, setForm, type = "text" }: { label: string; name: keyof T & string; value: string; setForm: React.Dispatch<React.SetStateAction<T>>; type?: string }) {
  return (
    <label>
      <span className="label">{label}</span>
      <input className="field mt-1" type={type} value={value} required onChange={(event) => setForm((current) => ({ ...current, [name]: event.target.value }))} />
    </label>
  );
}

function Textarea<T extends Record<string, string>>({ label, name, value, setForm }: { label: string; name: keyof T & string; value: string; setForm: React.Dispatch<React.SetStateAction<T>> }) {
  return (
    <label>
      <span className="label">{label}</span>
      <textarea className="field mt-1 min-h-24" value={value} onChange={(event) => setForm((current) => ({ ...current, [name]: event.target.value }))} />
    </label>
  );
}

function Select<T extends Record<string, string>>({ label, name, value, setForm, options }: { label: string; name: keyof T & string; value: string; setForm: React.Dispatch<React.SetStateAction<T>>; options: { value: string; label: string }[] }) {
  return (
    <label>
      <span className="label">{label}</span>
      <select className="field mt-1" value={value} onChange={(event) => setForm((current) => ({ ...current, [name]: event.target.value }))}>
        {options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
      </select>
    </label>
  );
}

function Table({ title, rows }: { title: string; rows: string[][] }) {
  return (
    <section className="panel overflow-hidden">
      <div className="border-b border-slate-100 px-5 py-4">
        <h2 className="font-bold text-slate-950">{title}</h2>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-sm">
          <tbody className="divide-y divide-slate-100">
            {rows.map((row, index) => (
              <tr key={index}>
                {row.map((cell) => <td key={cell} className="px-5 py-4 text-slate-600">{cell}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
