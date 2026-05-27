# DentalFlow

MVP SaaS para gestión de clínica dental con Next.js, TypeScript, Tailwind CSS, Prisma, PostgreSQL y NextAuth.

## Módulos incluidos

- Login con credenciales y roles base.
- Dashboard con pacientes, citas, ingresos, tratamientos y pendientes.
- CRUD de pacientes.
- Historial clínico por paciente.
- Odontograma simple interactivo.
- Presupuestos con totales automáticos.
- Agenda de citas.
- Pagos básicos.
- Reportes y configuración inicial.

## Ejecutar localmente

1. Configura PostgreSQL y crea la base `dentalflow`.
2. Revisa `.env`:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/dentalflow?schema=public"
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="dentalflow-local-development-secret-change-in-production"
```

3. Instala dependencias si hace falta:

```bash
npm install
```

4. Genera Prisma, aplica migración y carga datos demo:

```bash
npm run prisma:generate
npm run prisma:migrate
npm run prisma:seed
```

5. Inicia la app:

```bash
npm run dev
```

Demo: `admin@dentalflow.local` / `DentalFlow123`.
