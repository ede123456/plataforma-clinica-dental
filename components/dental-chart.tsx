"use client";

import { useMemo, useState } from "react";

type PatientOption = { id: string; fullName: string };
type ToothStatus = "HEALTHY" | "CARIES" | "RESTORATION" | "CROWN" | "IMPLANT" | "EXTRACTION" | "ROOT_CANAL" | "MISSING" | "PENDING";

const teeth = [18, 17, 16, 15, 14, 13, 12, 11, 21, 22, 23, 24, 25, 26, 27, 28, 48, 47, 46, 45, 44, 43, 42, 41, 31, 32, 33, 34, 35, 36, 37, 38];
const statuses: { value: ToothStatus; label: string; className: string }[] = [
  { value: "HEALTHY", label: "Sano", className: "bg-emerald-50 border-emerald-200 text-emerald-700" },
  { value: "CARIES", label: "Caries", className: "bg-rose-50 border-rose-200 text-rose-700" },
  { value: "RESTORATION", label: "Restauración", className: "bg-sky-50 border-sky-200 text-sky-700" },
  { value: "CROWN", label: "Corona", className: "bg-violet-50 border-violet-200 text-violet-700" },
  { value: "IMPLANT", label: "Implante", className: "bg-indigo-50 border-indigo-200 text-indigo-700" },
  { value: "EXTRACTION", label: "Extracción", className: "bg-orange-50 border-orange-200 text-orange-700" },
  { value: "ROOT_CANAL", label: "Endodoncia", className: "bg-amber-50 border-amber-200 text-amber-700" },
  { value: "MISSING", label: "Ausente", className: "bg-slate-100 border-slate-300 text-slate-500" },
  { value: "PENDING", label: "Pendiente", className: "bg-teal-50 border-teal-200 text-teal-700" }
];

export function DentalChart({ patients, initialPatientId, initialTeeth }: { patients: PatientOption[]; initialPatientId?: string; initialTeeth?: Record<string, ToothStatus> }) {
  const [patientId, setPatientId] = useState(initialPatientId ?? patients[0]?.id ?? "");
  const [selectedStatus, setSelectedStatus] = useState<ToothStatus>("CARIES");
  const [chart, setChart] = useState<Record<string, ToothStatus>>(initialTeeth ?? Object.fromEntries(teeth.map((tooth) => [tooth, "HEALTHY"])));
  const selectedPatient = useMemo(() => patients.find((patient) => patient.id === patientId), [patients, patientId]);

  async function loadChart(nextPatientId: string) {
    setPatientId(nextPatientId);
    const response = await fetch(`/api/dental-chart?patientId=${nextPatientId}`);
    const payload = await response.json();
    setChart(payload?.teeth ?? Object.fromEntries(teeth.map((tooth) => [tooth, "HEALTHY"])));
  }

  async function save() {
    const response = await fetch("/api/dental-chart", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ patientId, teeth: chart, notes: "" })
    });
    if (!response.ok) alert("No se pudo guardar el odontograma");
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[260px_1fr]">
      <aside className="panel p-4">
        <label>
          <span className="label">Paciente</span>
          <select className="field mt-1" value={patientId} onChange={(event) => loadChart(event.target.value)}>
            {patients.map((patient) => <option key={patient.id} value={patient.id}>{patient.fullName}</option>)}
          </select>
        </label>
        <div className="mt-5">
          <p className="label">Estado</p>
          <div className="mt-2 grid gap-2">
            {statuses.map((status) => (
              <button key={status.value} type="button" onClick={() => setSelectedStatus(status.value)} className={`rounded-md border px-3 py-2 text-left text-sm font-semibold ${status.className} ${selectedStatus === status.value ? "ring-2 ring-offset-1 ring-teal-500" : ""}`}>
                {status.label}
              </button>
            ))}
          </div>
        </div>
        <button className="btn-primary mt-5 w-full" type="button" onClick={save}>Guardar</button>
      </aside>
      <section className="panel p-5">
        <div className="mb-5">
          <h2 className="font-bold text-slate-950">{selectedPatient?.fullName ?? "Odontograma"}</h2>
          <p className="text-sm text-slate-500">Selecciona un estado y marca piezas dentales.</p>
        </div>
        <div className="grid grid-cols-8 gap-3">
          {teeth.map((tooth) => {
            const status = statuses.find((item) => item.value === chart[tooth]) ?? statuses[0];
            return (
              <button key={tooth} type="button" onClick={() => setChart((current) => ({ ...current, [tooth]: selectedStatus }))} className={`aspect-square rounded-md border text-center text-sm font-bold transition hover:scale-[1.02] ${status.className}`}>
                <span className="block">{tooth}</span>
                <span className="mt-1 block text-[10px] font-medium">{status.label}</span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
