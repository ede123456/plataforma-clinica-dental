"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";

export function LoginForm() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    const formData = new FormData(event.currentTarget);
    const result = await signIn("credentials", {
      email: formData.get("email"),
      password: formData.get("password"),
      redirect: false
    });
    setLoading(false);
    if (result?.error) {
      setError("Credenciales inválidas o usuario inactivo.");
      return;
    }
    router.push("/dashboard");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="panel p-6">
      <div className="space-y-4">
        <div>
          <label className="label" htmlFor="email">Email</label>
          <input className="field mt-1" id="email" name="email" type="email" defaultValue="admin@dentalflow.local" required />
        </div>
        <div>
          <label className="label" htmlFor="password">Contraseña</label>
          <input className="field mt-1" id="password" name="password" type="password" defaultValue="DentalFlow123" required />
        </div>
        {error ? <p className="rounded-md bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p> : null}
        <button className="btn-primary w-full" disabled={loading} type="submit">
          {loading ? "Entrando..." : "Entrar"}
        </button>
      </div>
    </form>
  );
}
