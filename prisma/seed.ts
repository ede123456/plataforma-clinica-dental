import { PrismaClient, PaymentMethod, Role } from "@prisma/client";
import { hash } from "bcryptjs";

const prisma = new PrismaClient();

const defaultTeeth = Object.fromEntries(
  [18, 17, 16, 15, 14, 13, 12, 11, 21, 22, 23, 24, 25, 26, 27, 28, 48, 47, 46, 45, 44, 43, 42, 41, 31, 32, 33, 34, 35, 36, 37, 38].map((tooth) => [tooth, "HEALTHY"])
);

async function main() {
  const passwordHash = await hash("DentalFlow123", 10);

  const clinic = await prisma.clinic.upsert({
    where: { email: "contacto@dentalflow.local" },
    update: {},
    create: {
      name: "DentalFlow Clínica Dental",
      email: "contacto@dentalflow.local",
      phone: "(809) 555-0144",
      address: "Av. Sarasota 42, Santo Domingo",
      taxId: "RNC-000000001",
      paymentMethods: [PaymentMethod.CASH, PaymentMethod.CARD, PaymentMethod.TRANSFER, PaymentMethod.INSURANCE],
      openingHours: { mondayToFriday: "08:00-18:00", saturday: "09:00-13:00" }
    }
  });

  const admin = await prisma.user.upsert({
    where: { email: "admin@dentalflow.local" },
    update: { passwordHash },
    create: { clinicId: clinic.id, name: "Dra. Laura Méndez", email: "admin@dentalflow.local", passwordHash, role: Role.ADMIN, specialty: "Rehabilitación oral" }
  });

  const dentist = await prisma.user.upsert({
    where: { email: "odontologo@dentalflow.local" },
    update: { passwordHash },
    create: { clinicId: clinic.id, name: "Dr. Marcos Peña", email: "odontologo@dentalflow.local", passwordHash, role: Role.DENTIST, specialty: "Endodoncia" }
  });

  await prisma.user.upsert({
    where: { email: "recepcion@dentalflow.local" },
    update: { passwordHash },
    create: { clinicId: clinic.id, name: "Camila Torres", email: "recepcion@dentalflow.local", passwordHash, role: Role.RECEPTION }
  });

  const ana = await prisma.patient.create({
    data: {
      clinicId: clinic.id,
      fullName: "Ana Rodríguez",
      birthDate: new Date("1992-04-18"),
      phone: "(809) 555-0110",
      email: "ana.rodriguez@example.com",
      address: "Ensanche Naco",
      emergencyContact: "Luis Rodríguez - (809) 555-0111",
      allergies: "Penicilina",
      diseases: "Ninguna reportada",
      currentMeds: "No",
      medicalBackground: "Extracción de tercer molar en 2021",
      notes: "Prefiere citas matutinas"
    }
  });

  const carlos = await prisma.patient.create({
    data: {
      clinicId: clinic.id,
      fullName: "Carlos Jiménez",
      birthDate: new Date("1985-10-02"),
      phone: "(829) 555-0188",
      email: "carlos.jimenez@example.com",
      address: "Bella Vista",
      emergencyContact: "Marta Jiménez - (829) 555-0189",
      allergies: "No conocidas",
      diseases: "Hipertensión controlada",
      currentMeds: "Losartán",
      medicalBackground: "Profilaxis regular",
      notes: "Enviar recordatorios por WhatsApp"
    }
  });

  await prisma.dentalChart.create({
    data: {
      clinicId: clinic.id,
      patientId: ana.id,
      teeth: { ...defaultTeeth, 16: "CARIES", 36: "RESTORATION", 46: "PENDING" }
    }
  });

  await prisma.medicalHistory.create({
    data: {
      clinicId: clinic.id,
      patientId: ana.id,
      doctorId: admin.id,
      diagnosis: "Caries oclusal en pieza 16",
      evolution: "Paciente refiere sensibilidad moderada al frío. Se indica restauración.",
      procedures: "Evaluación clínica y radiografía periapical",
      observations: "Sin signos de infección activa"
    }
  });

  await prisma.appointment.createMany({
    data: [
      { clinicId: clinic.id, patientId: ana.id, doctorId: admin.id, startsAt: new Date(Date.now() + 1000 * 60 * 60 * 3), durationMin: 45, reason: "Restauración pieza 16", status: "CONFIRMED" },
      { clinicId: clinic.id, patientId: carlos.id, doctorId: dentist.id, startsAt: new Date(Date.now() + 1000 * 60 * 60 * 24), durationMin: 30, reason: "Consulta de control", status: "SCHEDULED" }
    ]
  });

  await prisma.treatment.create({
    data: { clinicId: clinic.id, patientId: ana.id, doctorId: admin.id, name: "Restauración resina", description: "Pieza 16", status: "IN_PROGRESS", estimatedDate: new Date(Date.now() + 1000 * 60 * 60 * 48), price: 4500, progress: 35 }
  });

  const budget = await prisma.budget.create({
    data: { clinicId: clinic.id, patientId: ana.id, code: "P-000001", status: "SENT", subtotal: 4500, total: 4500, items: { create: [{ description: "Restauración en resina", unitPrice: 4500, quantity: 1, total: 4500 }] } }
  });

  await prisma.payment.create({
    data: { clinicId: clinic.id, patientId: ana.id, amount: 1500, method: PaymentMethod.CARD, reference: "POS-1042", notes: `Abono presupuesto ${budget.code}` }
  });
}

main()
  .then(async () => prisma.$disconnect())
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
