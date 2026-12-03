"use client";

import { useActionState } from "react";
import type { GuestFormState } from "./actions";
import { FormMessage, inputClass } from "@/components/ui";
import { conservarDatos } from "@/lib/conservar-datos";
import { botonInv } from "./estilos";

// Pantalla para escribir el código de acceso.
export function CodeForm({
  action,
}: {
  action: (prev: GuestFormState, formData: FormData) => Promise<GuestFormState>;
}) {
  const [state, formAction, pending] = useActionState(action, {});

  return (
    <form action={formAction} onSubmit={conservarDatos(formAction)} className="flex flex-col gap-4">
      <label className="flex flex-col gap-1 text-left">
        <span className="text-sm font-medium">Código de acceso</span>
        <input
          name="code"
          required
          maxLength={10}
          autoComplete="off"
          autoCapitalize="characters"
          autoCorrect="off"
          spellCheck={false}
          placeholder="K7P-2XZ"
          className={`${inputClass} text-center font-mono text-2xl tracking-widest uppercase`}
        />
      </label>
      <FormMessage error={state.error} message={state.message} />
      <button type="submit" disabled={pending} className={`${botonInv} py-3 text-lg`}>
        {pending ? "Revisando…" : "Entrar"}
      </button>
    </form>
  );
}

// Cuando el evento no pide código (migración 0014): solo un botón.
// Sigue siendo un formulario porque entrar guarda la cookie del invitado,
// y eso solo se puede hacer desde una Server Action.
export function EnterForm({
  action,
}: {
  action: (prev: GuestFormState, formData: FormData) => Promise<GuestFormState>;
}) {
  const [state, formAction, pending] = useActionState(action, {});

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <FormMessage error={state.error} />
      <button type="submit" disabled={pending} className={`${botonInv} py-3 text-lg`}>
        {pending ? "Abriendo…" : "Ver invitación"}
      </button>
    </form>
  );
}
