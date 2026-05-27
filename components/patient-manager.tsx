"use client";

import { useMemo, useState } from "react";
import { Plus, Search, Trash2 } from "lucide-react";
import { ageFromBirthDate, date } from "@/lib/format";

type Patient = {
  id: string;
  fullName: string;
  birthDate: string | Date;
  phone: string;
  email: string | null;
  address: string | null;
  emergencyContact: string | null;
  allergies: string | null;
  diseases: string | null;
  currentMeds: string | null;
  medicalBackground: string | null;
  notes: string | null;
};

const emptyPatient = {
  fullName: "",
  birthDate: "1990-01-01",
  phone: "",
  email: "",
  address: "",
  emergencyContact: "",
  allergies: "",
  diseases: "",
  currentMeds: "",
  medicalBackground: "",
  notes: ""
};

export function PatientManager({ initialPatients }: { initialPatients: Patient[] }) {
  const [patients, setPatients] = useState(initialPatients);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Patient | null>(initialPatients[0] ?? null);
  const [form, setForm] = useState<Record<string, string>>(emptyPatient);
  const [saving, setSaving] = useState(false);

  const filtered = useMemo(() => {
    return patients.filter((patient) => `${patient.fullName} ${patient.phone} ${patient.email ?? ""}`.toLowerCase().includes(query.toLowerCase()));
  }, [patients, query]);

  function edit(patient: Patient) {
    setSelected(patient);
    setForm({
      fullName: patient.fullName,
      birthDate: new Date(patient.birthDate).toISOString().slice(0, 10),
      phone: patient.phone,
      email: patient.email ?? "",
      address: patient.address ?? "",
      emergencyContact: patient.emergencyContact ?? "",
      allergies: patient.allergies ?? "",
      diseases: patient.diseases ?? "",
      currentMeds: patient.currentMeds ?? "",
      medicalBackground: patient.medicalBackground ?? "",
      notes: patient.notes ?? ""
    });
  }

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    const endpoint = selected ? `/api/patients/${selected.id}` : "/api/patients";
    const method = selected ? "PUT" : "POST";
    const response = await fetch(endpoint, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form)
    });
    const payload = await response.json();
    setSaving(false);
    if (!response.ok) return alert(payload.error ?? "No se pudo guardar");
    setPatients((current) => selected ? current.map((item) => (item.id === payload.id ? payload : item)) : [payload, ...current]);
    setSelected(payload);
  }

  async function remove(patient: Patient) {
    if (!confirm(`Eliminar a ${patient.fullName}?`)) return;
    const response = await fetch(`/api/patients/${patient.id}`, { method: "DELETE" });
    if (!response.ok) return alert("No se pudo eliminar");
    setPatients((current) => current.filter((item) => item.id !== patient.id));
    setSelected(null);
    setForm(emptyPatient);
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
      <section className="panel overflow-hidden">
        <div className="flex items-center gap-2 border-b border-slate-100 p-4">
          <Search className="h-4 w-4 text-slate-400" />
          <input className="w-full bg-transparent text-sm outline-none" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar por nombre, teléfono o email" />
          <button className="btn-secondary px-3" onClick={() => { setSelected(null); setForm(emptyPatient); }} type="button">
            <Plus className="h-4 w-4" />
          </button>
        </div>
        <div className="max-h-[680px] divide-y divide-slate-100 overflow-auto">
          {filtered.map((patient) => (
            <button key={patient.id} type="button" onClick={() => edit(patient)} className="block w-full px-4 py-4 text-left transition hover:bg-teal-50">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="font-semibold text-slate-900">{patient.fullName}</p>
                  <p className="text-sm text-slate-500">{patient.phone} · {ageFromBirthDate(patient.birthDate)} años</p>
                </div>
                <span className="text-xs text-slate-400">{date(patient.birthDate)}</span>
              </div>
            </button>
          ))}
        </div>
      </section>
      <form onSubmit={save} className="panel p-5">
        <div className="mb-5 flex items-center justify-between gap-4">
          <div>
            <h2 className="font-bold text-slate-950">{selected ? "Editar paciente" : "Nuevo paciente"}</h2>
            <p className="text-sm text-slate-500">Ficha demográfica, contacto y antecedentes clínicos.</p>
          </div>
          {selected ? (
            <button className="btn-secondary px-3 text-rose-600" type="button" onClick={() => remove(selected)}>
              <Trash2 className="h-4 w-4" />
            </button>
          ) : null}
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Nombre completo" name="fullName" value={form.fullName} setForm={setForm} required />
          <Field label="Fecha de nacimiento" name="birthDate" type="date" value={form.birthDate} setForm={setForm} required />
          <Field label="Teléfono" name="phone" value={form.phone} setForm={setForm} required />
          <Field label="Email" name="email" type="email" value={form.email} setForm={setForm} />
          <Field label="Dirección" name="address" value={form.address} setForm={setForm} />
          <Field label="Contacto emergencia" name="emergencyContact" value={form.emergencyContact} setForm={setForm} />
          <TextField label="Alergias" name="allergies" value={form.allergies} setForm={setForm} />
          <TextField label="Enfermedades" name="diseases" value={form.diseases} setForm={setForm} />
          <TextField label="Medicamentos actuales" name="currentMeds" value={form.currentMeds} setForm={setForm} />
          <TextField label="Antecedentes médicos" name="medicalBackground" value={form.medicalBackground} setForm={setForm} />
          <div className="md:col-span-2">
            <TextField label="Notas generales" name="notes" value={form.notes} setForm={setForm} />
          </div>
        </div>
        <button className="btn-primary mt-5" disabled={saving} type="submit">{saving ? "Guardando..." : "Guardar paciente"}</button>
      </form>
    </div>
  );
}

function Field({ label, name, value, setForm, type = "text", required = false }: { label: string; name: string; value: string; setForm: React.Dispatch<React.SetStateAction<Record<string, string>>>; type?: string; required?: boolean }) {
  return (
    <label>
      <span className="label">{label}</span>
      <input className="field mt-1" name={name} type={type} value={value} required={required} onChange={(event) => setForm((current) => ({ ...current, [name]: event.target.value }))} />
    </label>
  );
}

function TextField({ label, name, value, setForm }: { label: string; name: string; value: string; setForm: React.Dispatch<React.SetStateAction<Record<string, string>>> }) {
  return (
    <label>
      <span className="label">{label}</span>
      <textarea className="field mt-1 min-h-20" name={name} value={value} onChange={(event) => setForm((current) => ({ ...current, [name]: event.target.value }))} />
    </label>
  );
}
