"use client";

import { useActionState } from "react";
import { signIn, type AuthState } from "@/app/auth/actions";
import { buttonClass, FormMessage, FieldError, fieldClass } from "@/components/ui";
import { conservarDatos } from "@/lib/conservar-datos";

export function LoginForm() {
  const [state, formAction, pending] = useActionState<AuthState, FormData>(signIn, {});
  const e = state.fieldErrors ?? {}; // errores por campo

  return (
    <form noValidate action={formAction} onSubmit={conservarDatos(formAction)} className="flex flex-col gap-4">
      <label className="flex flex-col gap-1">
        <span className="text-sm font-medium">Correo</span>
        <input name="email" type="email" autoComplete="email" required className={fieldClass(e.email)}
        aria-invalid={!!e.email} />
        <FieldError message={e.email} />
      </label>
      <label className="flex flex-col gap-1">
        <span className="text-sm font-medium">Contraseña</span>
        <input
          name="password"
          type="password"
          autoComplete="current-password"
          required
          minLength={8}
          className={fieldClass(e.password)}
          aria-invalid={!!e.password}
        />
        <FieldError message={e.password} />
      </label>
      <FormMessage error={state.error} message={state.message} />
      <button type="submit" disabled={pending} className={buttonClass}>
        {pending ? "Entrando…" : "Entrar"}
      </button>
    </form>
  );
}
