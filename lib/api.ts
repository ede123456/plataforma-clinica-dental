import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { authOptions } from "@/lib/auth";

export async function apiUser() {
  const session = await getServerSession(authOptions);
  return session?.user ?? null;
}

export function ok<T>(data: T, status = 200) {
  return NextResponse.json(data, { status });
}

export function fail(error: unknown, status = 400) {
  if (error instanceof ZodError) {
    return NextResponse.json({ error: "Datos inválidos", details: error.flatten() }, { status: 422 });
  }

  const message = error instanceof Error ? error.message : "No se pudo completar la operación";
  return NextResponse.json({ error: message }, { status });
}

export function unauthorized() {
  return NextResponse.json({ error: "Autenticación requerida" }, { status: 401 });
}
